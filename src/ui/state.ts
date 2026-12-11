import type { AddressRecord, CountryCode } from '../core/types';
import type { Lang } from './i18n';
import { DEFAULT_THEME, THEMES, type ThemeId } from './themes';

interface Selection {
  region: string;
  subRegion: string;
  variant: string;
}

export interface Settings {
  lang: Lang;
  theme: ThemeId;
  country: CountryCode;
  identity: boolean;
  card: boolean;
  selections: Partial<Record<CountryCode, Selection>>;
  /** 默认值版本：默认值改动时递增，把旧存档迁到新默认（见下方迁移） */
  defaultsRev: number;
}

const DEFAULTS_REV = 2;

const SETTINGS_KEY = 'mock-atlas:settings:v1';
const HISTORY_KEY = 'mock-atlas:history:v1';
const CURRENT_KEY = 'mock-atlas:current:v1';
const HISTORY_LIMIT = 300;

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
};

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 隐私模式或配额已满：设置不持久化，不影响使用 */
  }
};

export const settings: Settings = read<Settings>(SETTINGS_KEY, {
  lang: navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en',
  theme: DEFAULT_THEME,
  country: 'US',
  identity: true,
  card: true,
  selections: {},
  defaultsRev: 0, // 故意不写当前版本：read() 会把旧存档合并到这里，旧存档缺这个字段时要能认出来
});

// rev 2：身份信息、银行卡改为默认开启。旧存档里的 false 绝大多数是当时的默认值而非主动关闭，
// 统一迁到新默认；之后用户再关掉会随 defaultsRev 一起保存，不会被再次改回。
if (settings.defaultsRev < 2) {
  settings.identity = true;
  settings.card = true;
}
settings.defaultsRev = DEFAULTS_REV;

// 之前版本存下来的风格如果已被移除，回落到默认
if (!THEMES.some((t) => t.id === settings.theme)) settings.theme = DEFAULT_THEME;

export const saveSettings = () => write(SETTINGS_KEY, settings);

export function selectionOf(code: CountryCode): Selection {
  return (settings.selections[code] ??= { region: 'RANDOM', subRegion: '', variant: 'zh' });
}

/* ---------- 当前结果缓存 ---------- */

// 每个国家记住最近一次展示的结果：刷新页面、切走再切回都原样恢复，只有用户手动操作才换新。
// key 是生成参数（区域 / 子区域 / 变体 / 身份 / 卡）的指纹：参数变了说明旧结果已不符合当前筛选，需要重新生成。
interface CurrentEntry {
  key: string;
  record: AddressRecord;
}

let currents: Partial<Record<CountryCode, CurrentEntry>> = read(CURRENT_KEY, {});

export function getCurrent(code: CountryCode, key: string): AddressRecord | null {
  const entry = currents[code];
  return entry && entry.key === key ? entry.record : null;
}

export function setCurrent(code: CountryCode, key: string, record: AddressRecord) {
  currents = { ...currents, [code]: { key, record } };
  write(CURRENT_KEY, currents);
}

/* ---------- 历史 ---------- */

let history: AddressRecord[] = (() => {
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
})();

const listeners = new Set<() => void>();
const commit = () => {
  write(HISTORY_KEY, history);
  listeners.forEach((fn) => fn());
};

export const onHistoryChange = (fn: () => void) => listeners.add(fn);
export const getHistory = (): readonly AddressRecord[] => history;
export const isSaved = (id: string) => history.some((r) => r.id === id);

export function toggleSaved(record: AddressRecord): boolean {
  if (isSaved(record.id)) {
    history = history.filter((r) => r.id !== record.id);
    commit();
    return false;
  }
  history = [record, ...history].slice(0, HISTORY_LIMIT);
  commit();
  return true;
}

export function removeSaved(id: string) {
  history = history.filter((r) => r.id !== id);
  commit();
}

export function clearHistory() {
  history = [];
  commit();
}
