#!/usr/bin/env python3
"""Render the README artwork in docs/assets/ from the real site.

Usage:  pnpm build && python3 docs/assets/src/render.py
Needs:  pip install playwright pillow && python3 -m playwright install chromium

Screenshots come from the built site in dist/, served locally, so they always
show the current UI and never count as visits in the site analytics (those only
load on the production host). Frames, layout and copy are drawn in HTML/CSS and
screenshotted at 2x, so a copy change is a text edit here plus one re-run.

Outputs:
  hero.webp / hero-zh.webp   desktop + phone product shot for the READMEs
  social-preview.png         1280x640 image for GitHub Settings > Social preview
"""

import base64
import functools
import http.server
import io
import pathlib
import socketserver
import threading

from PIL import Image
from playwright.sync_api import sync_playwright

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent
ROOT = OUT.parents[1]
DIST = ROOT / "dist"
INTER = ROOT / "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"

COUNTRY_COUNT = 15

# 截图用的页面：桌面端看美国（能看到免税州分组），手机端换一个国家，展示多国格式
SHOTS = {
    "en": {"desktop": "/en/", "phone": "/en/jp/", "url": "atlas.are.ink/en/"},
    "zh": {"desktop": "/", "phone": "/jp/", "url": "atlas.are.ink"},
}

BASE_CSS = """
@font-face { font-family: 'Inter'; src: url('data:font/woff2;base64,{inter}') format('woff2'); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: {w}px; height: {h}px; overflow: hidden; }
body {
  font-family: 'Inter', 'PingFang SC', -apple-system, sans-serif; color: #26251e;
  background: #efeee8; -webkit-font-smoothing: antialiased; font-feature-settings: 'cv11', 'ss01';
}
.brand { font-weight: 600; letter-spacing: -0.035em; }
.brand b { font-weight: 600; color: #f54e00; }
img { display: block; }
"""


def serve_dist():
    """Serve dist/ on a free port; returns (base_url, server)."""
    if not (DIST / "index.html").exists():
        raise SystemExit("dist/ is missing: run `pnpm build` first")
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    handler = functools.partial(Quiet, directory=str(DIST))
    server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_address[1]}", server


def data_uri(png: bytes) -> str:
    return "data:image/png;base64," + base64.b64encode(png).decode()


def capture(browser, base: str, path: str, width: int, height: int, scale: int) -> bytes:
    page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=scale)
    page.goto(base + path, wait_until="networkidle")
    # 等首条结果渲染完、入场动画结束
    page.wait_for_selector(".sheet, .label-card, main", state="visible")
    page.wait_for_timeout(1200)
    png = page.screenshot()
    page.close()
    return png


def render(browser, html: str, width: int, height: int) -> Image.Image:
    page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=2)
    page.set_content(html, wait_until="load")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(300)
    png = page.screenshot()
    page.close()
    return Image.open(io.BytesIO(png))


def css(w: int, h: int, inter: str) -> str:
    return BASE_CSS.replace("{inter}", inter).replace("{w}", str(w)).replace("{h}", str(h))


def hero_html(desktop: bytes, phone: bytes, url: str, inter: str) -> str:
    w, h = 1200, 700
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{css(w, h, inter)}
body {{
  background:
    radial-gradient(900px 500px at 85% 110%, rgba(245, 78, 0, 0.10), transparent 70%),
    linear-gradient(#e6e5e0 1px, transparent 1px) 0 0 / 100% 40px,
    linear-gradient(90deg, #e6e5e0 1px, transparent 1px) 0 0 / 40px 100%,
    #efeee8;
}}
.window {{
  position: absolute; left: 48px; top: 44px; width: 960px; border-radius: 14px; overflow: hidden;
  background: #fff; border: 1px solid #d9d7cf;
  box-shadow: 0 30px 60px -20px rgba(38, 37, 30, 0.28), 0 8px 18px -8px rgba(38, 37, 30, 0.16);
}}
.bar {{ height: 38px; display: flex; align-items: center; gap: 8px; padding: 0 16px; background: #f7f7f4; border-bottom: 1px solid #e6e5e0; }}
.dot {{ width: 11px; height: 11px; border-radius: 50%; background: #dcdad2; }}
.addr {{
  margin: 0 auto; width: 360px; height: 24px; border-radius: 6px; background: #efeee8;
  font-size: 12.5px; color: #5a5852; display: flex; align-items: center; justify-content: center; gap: 6px;
}}
.addr svg {{ width: 11px; height: 11px; }}
.window img {{ width: 100%; }}
.phone {{
  position: absolute; right: 52px; bottom: -150px; width: 262px; padding: 9px; border-radius: 44px;
  background: #26251e; box-shadow: 0 30px 60px -18px rgba(38, 37, 30, 0.45);
}}
.phone img {{ width: 100%; border-radius: 36px; }}
</style></head><body>
<div class="window">
  <div class="bar"><i class="dot"></i><i class="dot"></i><i class="dot"></i>
    <div class="addr"><svg viewBox="0 0 12 12"><path d="M3 5V4a3 3 0 0 1 6 0v1h.5a.5.5 0 0 1 .5.5v5a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5v-5a.5.5 0 0 1 .5-.5H3zm1.5 0h3V4a1.5 1.5 0 0 0-3 0v1z" fill="#8b887f"/></svg>{url}</div>
  </div>
  <img src="{data_uri(desktop)}">
</div>
<div class="phone"><img src="{data_uri(phone)}"></div>
</body></html>"""


def social_html(card: bytes, inter: str) -> str:
    w, h = 1280, 640
    codes = ["US", "UK", "CA", "DE", "JP", "KR", "AU", "IN"]
    chips = "".join(f"<span>{c}</span>" for c in codes) + f"<span>+{COUNTRY_COUNT - len(codes)}</span>"
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{css(w, h, inter)}
body {{
  background:
    radial-gradient(700px 420px at 100% 100%, rgba(245, 78, 0, 0.12), transparent 70%),
    #f7f7f4;
}}
.left {{ position: absolute; left: 80px; top: 72px; bottom: 72px; width: 580px; display: flex; flex-direction: column; }}
.brand {{ font-size: 40px; }}
h1 {{ margin-top: auto; font-size: 54px; line-height: 1.05; font-weight: 600; letter-spacing: -0.035em; }}
p {{ margin-top: 18px; font-size: 22px; line-height: 1.4; color: #5a5852; }}
.chips {{ margin-top: 32px; display: flex; gap: 9px; }}
.chips span {{
  height: 38px; padding: 0 13px; display: flex; align-items: center; border-radius: 999px;
  border: 1px solid #d9d7cf; background: #fff; font-size: 16px; font-weight: 500; color: #3d3b35;
  font-family: ui-monospace, 'SF Mono', Menlo, monospace;
}}
.card {{
  position: absolute; right: 72px; top: 50%; transform: translateY(-50%); width: 480px; border-radius: 18px; overflow: hidden;
  border: 1px solid #d9d7cf; box-shadow: 0 30px 60px -20px rgba(38, 37, 30, 0.30);
}}
.card img {{ width: 100%; }}
</style></head><body>
<div class="left">
  <div class="brand">Mock<b>Atlas</b></div>
  <h1>Random address generator for {COUNTRY_COUNT} countries</h1>
  <p>Realistic test addresses with names, phones, emails, ID numbers and test cards. Free, in your browser.</p>
  <div class="chips">{chips}</div>
</div>
<div class="card"><img src="{data_uri(card)}"></div>
</body></html>"""


def capture_card(browser, base: str) -> bytes:
    """Crop the generated record (name, address and the first field rows) from the US page."""
    page = browser.new_page(viewport={"width": 1440, "height": 1100}, device_scale_factor=2)
    page.goto(base + "/en/us/", wait_until="networkidle")
    page.wait_for_timeout(1200)
    box = page.evaluate(
        """() => {
          const card = document.querySelector('article.panel');
          const r = card.getBoundingClientRect();
          return { x: r.x, y: r.y, width: r.width, height: Math.min(r.height, r.width * 0.98) };
        }"""
    )
    png = page.screenshot(clip=box)
    page.close()
    return png


def save_webp(img: Image.Image, name: str, width: int) -> None:
    img = img.convert("RGB")
    img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    img.save(OUT / name, "WEBP", quality=86, method=6)
    print(f"{name}: {img.width}x{img.height}, {(OUT / name).stat().st_size // 1024} KB")


def main() -> None:
    inter = base64.b64encode(INTER.read_bytes()).decode()
    base, server = serve_dist()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for lang, shot in SHOTS.items():
                desktop = capture(browser, base, shot["desktop"], 1440, 900, 2)
                phone = capture(browser, base, shot["phone"], 390, 844, 3)
                img = render(browser, hero_html(desktop, phone, shot["url"], inter), 1200, 700)
                save_webp(img, "hero.webp" if lang == "en" else f"hero-{lang}.webp", 2000)

            card = capture_card(browser, base)
            img = render(browser, social_html(card, inter), 1280, 640).convert("RGB")
            img = img.resize((1280, 640), Image.LANCZOS)
            img.save(OUT / "social-preview.png", optimize=True)
            print(f"social-preview.png: 1280x640, {(OUT / 'social-preview.png').stat().st_size // 1024} KB")
            browser.close()
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
