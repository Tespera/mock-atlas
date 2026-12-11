"""
从 OpenStreetMap（Overpass API）抽样英国、加拿大的真实地址点，生成 data/{uk,ca}OsmAddressData.json（构建时再按区域拆分，见 src/site/shards.ts）。

为什么：原来英国只有邮编是真的、街道城镇随机拼；加拿大缺城市时随机补。两者都会出现
「城镇与邮编对不上」。改为整条取自同一个 OSM 地址点（门牌 + 街道 + 城镇 + 邮编同源），与澳洲、挪威等一致。

做法：每个一级区域取若干城镇（按人口优先，再随机补足），在城镇中心附近抽地址点。
城镇名优先用地址点自己的 addr:city，没有时用所在城镇名。

运行：python3 -I scripts/osm/fetch_uk_ca.py [uk|ca]   （默认两个都跑；公共镜像较慢，可能要一小时以上。
每个查询结果缓存在系统临时目录，中断后重跑会接着抓）
数据 © OpenStreetMap contributors，ODbL。
"""

import json
from concurrent.futures import ThreadPoolExecutor
import random
import re
import hashlib
import subprocess
import tempfile
import sys
import time
from pathlib import Path

# overpass-api.de 对部分出口 IP 永久封禁，这里用 mail.ru 的全量镜像
ENDPOINT = 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
OUT_DIR = Path(__file__).resolve().parents[2] / 'data'
SEED = 20261211
WORKERS = 3  # 公共镜像，并发别开太大

UK_REGIONS = {
    # code: (英文名, ISO 3166-2, 城镇数, 每城镇地址数)
    'ENG': ('England', 'GB-ENG', 70, 30),
    'SCT': ('Scotland', 'GB-SCT', 30, 30),
    'WLS': ('Wales', 'GB-WLS', 25, 30),
    'NIR': ('Northern Ireland', 'GB-NIR', 18, 30),
}

CA_REGIONS = {
    'AB': ('Alberta', 'CA-AB', 22, 30),
    'BC': ('British Columbia', 'CA-BC', 28, 30),
    'MB': ('Manitoba', 'CA-MB', 14, 30),
    'NB': ('New Brunswick', 'CA-NB', 14, 30),
    'NL': ('Newfoundland and Labrador', 'CA-NL', 12, 30),
    'NS': ('Nova Scotia', 'CA-NS', 14, 30),
    'NT': ('Northwest Territories', 'CA-NT', 6, 40),
    'NU': ('Nunavut', 'CA-NU', 6, 40),
    'ON': ('Ontario', 'CA-ON', 40, 30),
    'PE': ('Prince Edward Island', 'CA-PE', 8, 30),
    'QC': ('Quebec', 'CA-QC', 35, 30),
    'SK': ('Saskatchewan', 'CA-SK', 14, 30),
    'YT': ('Yukon', 'CA-YT', 6, 40),
}

UK_POSTCODE = re.compile(r'^([A-Z]{1,2}\d[A-Z\d]?) ?(\d[A-Z]{2})$')
CA_POSTCODE = re.compile(r'^([ABCEGHJ-NPRSTVXY]\d[A-Z]) ?(\d[A-Z]\d)$')
# 加拿大邮编首字母与省份的对应（Canada Post 分配规则），用来剔除标错省的数据
CA_FIRST_LETTER = {
    'NL': 'A', 'NS': 'B', 'PE': 'C', 'NB': 'E', 'QC': 'GHJ', 'ON': 'KLMNP', 'MB': 'R', 'SK': 'S', 'AB': 'T',
    'BC': 'V', 'NT': 'X', 'NU': 'X', 'YT': 'Y',
}


# 每个查询的结果按内容哈希缓存到临时目录：镜像经常超时，中断后重跑会跳过已抓到的部分
CACHE_DIR = Path(tempfile.gettempdir()) / 'mock-atlas-osm-cache'


def overpass(query: str, retries: int = 8) -> list | None:
    """返回元素列表；多次重试仍失败返回 None，由调用方跳过该城镇而不是中断整个抓取"""
    CACHE_DIR.mkdir(exist_ok=True)
    cached = CACHE_DIR / (hashlib.sha1(query.encode()).hexdigest() + '.json')
    if cached.exists():
        return json.loads(cached.read_text())
    for attempt in range(retries):
        # 用系统 curl 发请求：它走系统证书库，在有代理 / 自签根证书的环境里也能通过校验
        res = subprocess.run(
            ['curl', '-sS', '--fail', '-m', '300', '-A', 'mock-atlas-data-builder/1.0', '-X', 'POST', ENDPOINT,
             '--data-urlencode', f'data={query}'],
            capture_output=True,
        )
        if res.returncode == 0:
            try:
                els = json.loads(res.stdout)['elements']
                cached.write_text(json.dumps(els))
                time.sleep(2)
                return els
            except ValueError:
                pass
        wait = min(20 * (attempt + 1), 90)  # 镜像偶尔超时或限流，退避重试
        print(f'    overpass failed ({res.stderr.decode(errors="ignore").strip()[:80]}); retry in {wait}s', flush=True)
        time.sleep(wait)
    return None


def towns_of(iso: str, count: int, rng: random.Random) -> list[dict]:
    els = overpass(f'[out:json][timeout:180];area["ISO3166-2"="{iso}"]->.r;node(area.r)["place"~"^(city|town)$"]["name"];out;')
    if els is None:
        raise RuntimeError(f'cannot list towns for {iso}')
    towns = [
        {'name': e['tags']['name'], 'lat': e['lat'], 'lon': e['lon'], 'city': e['tags']['place'] == 'city',
         'pop': int(re.sub(r'\D', '', e['tags'].get('population', '0')) or 0)}
        for e in els
    ]
    towns.sort(key=lambda t: -t['pop'])
    # 一半按人口取大城市，一半随机取中小城镇，兼顾代表性与覆盖面
    big = towns[: count // 2]
    rest = towns[count // 2:]
    rng.shuffle(rest)
    return big + rest[: count - len(big)]


def addresses_near(town: dict) -> list[dict]:
    radius = 2000 if town['city'] else 1200
    els = overpass(
        f'[out:json][timeout:120];nwr["addr:housenumber"]["addr:street"]["addr:postcode"]'
        f'(around:{radius},{town["lat"]},{town["lon"]});out center tags 300;'
    )
    return els or []


# 加拿大原住民音节文字（如因纽特语）：OSM 的城镇名常写成「音节文字 + 英文名」，地址里只保留英文名
SYLLABICS = re.compile('[\u1400-\u167f]')
# 「Jasper, Municipality of」「Township of Centre Wellington」这类行政区写法，邮寄地址里只写地名本身
ADMIN = r'(?:Municipality|Township|Town|City|Village|District|County)'
ADMIN_SUFFIX = re.compile(rf'^(.+), {ADMIN} of$')
ADMIN_PREFIX = re.compile(rf'^{ADMIN} of (.+)$')


def clean_city(name: str) -> str:
    name = ' '.join(t for t in name.split() if not SYLLABICS.search(t))
    m = ADMIN_SUFFIX.match(name) or ADMIN_PREFIX.match(name)
    return (m.group(1) if m else name).strip()


def residential(tags: dict) -> bool:
    # 商铺、机构等带名称的地址点不像个人住址，尽量排除
    return not any(k in tags for k in ('shop', 'amenity', 'office', 'tourism', 'craft', 'name', 'healthcare', 'leisure'))


def build(country: str) -> list[dict]:
    regions = UK_REGIONS if country == 'uk' else CA_REGIONS
    pattern = UK_POSTCODE if country == 'uk' else CA_POSTCODE
    rng = random.Random(SEED)
    rows: list[dict] = []
    # 相邻城镇的抽样范围会重叠：已被前面城镇选中的地址不再入选（只排除选中的，没选中的仍可给后面的城镇用）
    taken: set[tuple[str, str, str]] = set()
    for code, (name, iso, town_count, per_town) in regions.items():
        towns = towns_of(iso, town_count, rng)
        print(f'{country.upper()} {code}: {len(towns)} towns', flush=True)
        kept_region = 0
        # 同一地区的城镇并行抓取（结果与逐个抓完全相同：随机数只在下面按原顺序使用）
        with ThreadPoolExecutor(WORKERS) as pool:
            results = list(pool.map(addresses_near, towns))
        for n, (town, found) in enumerate(zip(towns, results), 1):
            print(f'    {n}/{len(towns)} {town["name"]}: {len(found)}', flush=True)
            seen = set()
            candidates = []
            for e in found:
                tags = e.get('tags', {})
                m = pattern.match(tags['addr:postcode'].strip().upper())
                if not m:
                    continue
                postcode = f'{m.group(1)} {m.group(2)}'
                if country == 'ca' and postcode[0] not in CA_FIRST_LETTER[code]:
                    continue
                number = tags['addr:housenumber'].strip()
                street = tags['addr:street'].strip()
                if not re.match(r'^\d+[A-Za-z]?$', number) or len(street) < 3:
                    continue
                key = (number, street, postcode)
                if key in seen:
                    continue
                seen.add(key)
                lat = e.get('lat') or e.get('center', {}).get('lat')
                lon = e.get('lon') or e.get('center', {}).get('lon')
                candidates.append((residential(tags), key, {
                    'houseNumber': number,
                    'streetName': street,
                    'streetAddress': f'{number} {street}',
                    'city': clean_city(tags.get('addr:city') or town['name']),
                    'state': name,
                    'stateCode': code,
                    'postalCode': postcode,
                    'lat': round(lat, 6) if lat else None,
                    'lon': round(lon, 6) if lon else None,
                    'source': 'OpenStreetMap',
                    'osmType': e['type'],
                    'osmId': e['id'],
                }))
            # 住宅优先；不足时再用其余地址补足。
            # 先洗牌再排除已被选走的：洗牌消耗的随机数只取决于本城镇的候选数，
            # 这样整理规则的改动不会让后面地区抽到别的城镇（否则缓存全部失效、要重新联网抓）
            rng.shuffle(candidates)
            candidates.sort(key=lambda c: not c[0])
            chosen = [c for c in candidates if c[1] not in taken][:per_town]
            picked = [c[2] for c in chosen]
            taken.update(c[1] for c in chosen)
            rows.extend(picked)
            kept_region += len(picked)
        print(f'  -> {kept_region} addresses', flush=True)
    return rows


def main() -> None:
    targets = sys.argv[1:] or ['uk', 'ca']
    for country in targets:
        rows = build(country)
        path = OUT_DIR / f'{country}OsmAddressData.json'
        path.write_text(json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
        print(f'wrote {len(rows)} rows to {path}', flush=True)


if __name__ == '__main__':
    main()
