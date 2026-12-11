import { countryOf } from '../core/registry';
import type { AddressRecord } from '../core/types';
import { trackingCode } from './art';
import { esc } from './dom';
import { flag } from './flags';
import { fullName, identityFields, mapUrl, type Field } from './format';
import { icons } from './icons';
import { loc, t } from './i18n';

/**
 * 编辑部式结果面板（暖白风格）：
 * 顶部大字给最常复制的姓名和完整地址，其余字段按分组两列排开。
 * 整个字段格就是复制按钮（data-copy + role=button），右侧图标只是提示；
 * .cell 承接「已复制」反馈，与清单式共用 main.ts 的复制逻辑。
 */

/** 可点击复制的区域属性；aria-label 读出「字段：值」，再提示可复制 */
const copyAttrs = (value: string, label: string) =>
  `data-copy="${esc(value)}" role="button" tabindex="0" aria-label="${esc(label)}：${esc(value)}（${esc(t('copy'))}）"`;

const copyHint = `<span class="cp-icon" aria-hidden="true"><span class="idle">${icons.copy}</span><span class="done">${icons.check}${esc(t('copiedShort'))}</span></span>`;

const cell = (f: Field) => `
  <div class="cell${f.wide ? ' wide' : ''}" ${copyAttrs(f.value, f.label)}>
    <dt>${esc(f.label)}</dt>
    <dd class="${f.mono ? 'mono' : ''}">${esc(f.value)}</dd>
    ${copyHint}
  </div>`;

const block = (cls: string, title: string, fields: Field[], note = '') =>
  fields.length
    ? `<section class="blk ${cls}"><h3>${esc(title)}</h3><div><dl class="cells">${fields.map(cell).join('')}</dl>${note ? `<p class="note">${esc(note)}</p>` : ''}</div></section>`
    : '';

export function renderPanel(r: AddressRecord): string {
  const def = countryOf(r.country);
  const f = (key: string, label: string, value: string, opts: { mono?: boolean; wide?: boolean } = {}): Field => ({ key, label, value, ...opts });
  const name = fullName(r);

  // 年龄紧跟性别放在姓名组；身份信息组里就不再重复
  const person = [
    f('firstName', t('firstName'), r.firstName),
    f('lastName', t('lastName'), r.lastName),
    f('gender', t('gender'), r.gender === 'male' ? t('male') : t('female')),
    ...(r.identity ? [f('age', t('age'), String(r.identity.age), { mono: true })] : []),
  ];
  const identity = identityFields(r).filter((x) => x.key !== 'age');
  const address = [
    f('street', t('street'), r.street, { wide: true }),
    f('city', t('city'), r.city),
    f('district', t('district'), r.district),
    f('region', loc(def.regionTitle), r.region),
    f('postcode', t('postcode'), r.postcode, { mono: true }),
  ].filter((x) => x.value);
  const contact = [f('phone', t('phone'), r.phone, { mono: true }), f('email', t('email'), r.email, { mono: true, wide: true })];
  const card = r.card
    ? [
        f('cardNumber', `${r.card.brand} · ${t('cardNumber')}`, r.card.number, { mono: true, wide: true }),
        f('expiry', t('expiry'), r.card.expiry, { mono: true }),
        f('cvv', t('cvv'), r.card.cvv, { mono: true }),
        f('holder', t('holder'), r.card.holder, { wide: true }),
      ]
    : [];

  return `
  <article class="panel" data-country="${r.country}" data-taxfree="${!!r.taxFree}" aria-label="${esc(r.fullAddress)}">
    <header class="panel-hero">
      <div class="panel-meta">
        <span class="where">${flag(def.code)}<span>${esc(loc(def.name))}</span>${r.region ? `<i>/</i><span>${esc(r.region)}</span>` : ''}</span>
        ${r.taxFree ? `<span class="badge-tf">${esc(t('taxFreeLong'))}</span>` : ''}
        <span class="no"><small>${esc(t('recordNo'))}</small><span class="mono">${esc(trackingCode(r.id))}</span></span>
      </div>
      <div class="cell hero-name" ${copyAttrs(name, t('fullName'))}><h2 class="panel-name">${esc(name)}</h2>${copyHint}</div>
      <div class="hero-addr">
        <div class="cell" ${copyAttrs(r.fullAddress, t('fullAddress'))}><p class="panel-addr">${esc(r.fullAddress)}</p>${copyHint}</div>
        ${def.realAddresses ? `<a class="map-link" href="${esc(mapUrl(r))}" target="_blank" rel="noopener noreferrer">${icons.map}${esc(t('map'))}</a>` : ''}
      </div>
    </header>
    <div class="panel-body">
      ${block('blk-person', t('secName'), person)}
      ${block('blk-address', t('secAddress'), address)}
      ${block('blk-contact', t('secContact'), contact)}
      ${block('blk-identity', t('identity'), identity, t('idNote'))}
      ${block('blk-card', t('card'), card, t('cardNote'))}
    </div>
  </article>`;
}
