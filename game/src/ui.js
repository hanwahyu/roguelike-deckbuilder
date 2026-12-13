// BALLAST rendering: poster title, branching room map, card combat with enemy
// intents, draft rewards, rest / shop / chart-room events, win and lose.
// Pure render from engine state; main.js owns input and re-renders after actions.
// All art is inline SVG drawn here — no image files, no network.

import {
  G, cardDef, cardCost, cardName, describeCard, describeFx, needsTarget,
  availableNodes, nodeById, intentText, livingEnemies, score, runSummary,
  restHealAmount, hasRelic, actName,
} from './engine.js';
import { CARDS } from './data-cards.js';
import { ENEMIES } from './data-enemies.js';
import { RELICS, RELIC_BY_ID, POTIONS, POTION_BY_ID, FEATS, DIFFICULTIES } from './data-relics.js';

export const uiState = {
  showDeck: false,
  showHelp: false,
  seedInput: '',
  difficulty: 'standard',
};

const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[ch]));

// ---------- icon art (simple geometric SVG per icon name) ----------

const ICON_PATHS = {
  harpoon: 'M50 8 L58 34 L50 28 L42 34 Z M50 28 L50 92 M38 78 L50 68 L62 78',
  shield: 'M50 10 L82 22 L82 52 Q82 80 50 94 Q18 80 18 52 L18 22 Z M50 24 L50 80',
  net: 'M18 18 L82 82 M82 18 L18 82 M50 12 L50 88 M12 50 L88 50 M28 14 Q50 50 28 86 M72 14 Q50 50 72 86',
  bubble: 'M50 50 m-30 0 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0 M38 38 a10 10 0 0 1 10 -8 M72 74 a8 8 0 0 0 8 8',
  blade: 'M24 78 Q60 70 84 18 Q70 62 34 86 Z M24 78 L16 90 M30 72 L40 82',
  hook: 'M62 12 L62 58 Q62 84 40 84 Q20 84 20 64 Q20 48 36 46 M62 12 L48 26 M62 12 L76 26',
  anchor: 'M50 14 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M50 23 L50 86 M24 44 L76 44 M18 62 Q22 88 50 88 Q78 88 82 62 M18 62 L12 76 M18 62 L32 68 M82 62 L88 76 M82 62 L68 68',
  eel: 'M14 66 Q34 30 52 58 Q68 82 86 40 M86 40 L74 42 M86 40 L82 54 M30 52 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0',
  jet: 'M14 50 L62 50 M44 30 L68 50 L44 70 M20 32 L44 32 M20 68 L44 68',
  coral: 'M50 90 L50 46 M50 62 Q34 58 30 38 M50 54 Q66 50 70 30 M30 38 Q24 28 30 18 M70 30 Q76 20 70 12 M50 46 Q44 32 50 20',
  steam: 'M34 88 Q26 66 38 52 Q50 38 40 18 M58 88 Q50 66 62 52 Q74 38 64 18 M20 90 L84 90',
  bar: 'M22 84 L70 22 Q82 10 88 20 Q92 30 80 36 L38 74 M22 84 L14 88 L18 76',
  weight: 'M50 12 L50 34 M34 34 L66 34 L76 84 Q50 94 24 84 Z M40 58 L60 58',
  wave: 'M10 62 Q26 38 42 62 Q58 86 74 62 Q84 48 92 56 M10 38 Q26 16 42 38 Q58 60 74 38',
  suit: 'M38 14 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0 M28 34 L72 34 L78 88 L22 88 Z M28 52 L72 52 M50 34 L50 88',
  patch: 'M22 22 L78 22 L78 78 L22 78 Z M22 38 L78 38 M38 22 L38 78 M30 30 l6 6 M64 64 l6 6',
  kelp: 'M36 92 Q26 64 38 44 Q48 28 36 12 M58 92 Q68 64 56 44 Q46 28 60 14 M46 92 Q46 60 50 34',
  compass: 'M50 50 m-38 0 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0 M64 36 L54 54 L36 64 L46 46 Z M50 16 L50 24 M50 76 L50 84 M16 50 L24 50 M76 50 L84 50',
  drop: 'M50 10 Q74 44 74 62 a24 24 0 1 1 -48 0 Q26 44 50 10 M40 64 a10 10 0 0 0 8 10',
  bucket: 'M26 34 L74 34 L68 88 L32 88 Z M26 34 Q50 12 74 34 M32 56 L68 56',
  vial: 'M42 12 L58 12 L58 34 Q74 48 74 66 a24 24 0 1 1 -48 0 Q26 48 42 34 Z M34 62 Q50 54 66 62',
  flare: 'M50 92 L50 44 M50 44 Q34 30 40 12 Q50 26 58 10 Q68 30 50 44 M28 66 L20 58 M72 66 L80 58 M50 60 L50 52',
  needle: 'M18 82 Q52 60 78 22 Q84 12 76 14 Q44 34 24 74 Z M70 24 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M18 82 Q10 90 16 92',
  sonar: 'M22 50 a28 28 0 0 1 28 -28 M22 50 a28 28 0 0 0 28 28 M36 50 a14 14 0 0 1 14 -14 M36 50 a14 14 0 0 0 14 14 M50 50 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M64 30 Q84 50 64 70',
  rope: 'M20 84 Q20 44 50 44 Q80 44 80 24 M80 24 l-10 2 M80 24 l-2 10 M20 84 l-6 6 M20 84 l8 2',
  rivet: 'M28 78 L64 30 M64 30 L84 18 L88 34 L72 44 M28 78 L16 88 L22 68 M44 62 l10 8 M56 48 l10 8',
  bomb: 'M50 38 m-28 0 a28 28 0 1 0 56 0 a28 28 0 1 0 -56 0 M62 16 Q72 6 84 12 M84 12 l-4 -6 M84 12 l7 -2 M38 52 a12 12 0 0 1 8 -8',
  dock: 'M14 66 L86 66 M24 66 L24 88 M76 66 L76 88 M30 66 L38 40 L66 40 L74 66 M46 40 L46 24 L62 24',
  wind: 'M14 38 Q52 30 70 40 Q84 48 76 60 Q68 70 58 62 M14 62 Q44 56 58 62 M14 50 L44 50',
  tank: 'M38 22 Q38 12 50 12 Q62 12 62 22 L62 78 Q62 90 50 90 Q38 90 38 78 Z M38 38 L62 38 M44 12 L44 6 L56 6 L56 12',
  chart: 'M16 84 L16 16 M16 84 L88 84 M26 66 Q42 40 56 52 Q70 64 82 30 M82 30 l-12 0 M82 30 l0 12',
  axe: 'M30 88 L66 30 M66 30 Q88 22 90 44 Q76 58 58 48 M66 30 Q54 16 40 22 Q48 38 58 48',
  gauge: 'M20 76 a36 36 0 1 1 60 0 M50 64 L68 40 M50 64 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M28 52 l6 3 M72 52 l-6 3 M50 30 L50 38',
  barnacle: 'M30 78 Q24 52 42 46 Q48 30 62 40 Q82 44 76 78 Z M42 64 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M62 62 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0',
  heart: 'M50 86 Q16 60 20 36 Q24 16 42 22 Q50 26 50 36 Q50 26 58 22 Q76 16 80 36 Q84 60 50 86 Z',
  vortex: 'M50 50 m-36 0 a36 36 0 1 1 36 36 M50 50 m-24 0 a24 24 0 1 0 24 -24 M50 50 m-12 0 a12 12 0 1 1 12 12',
  hull: 'M14 40 L86 40 L74 76 Q50 88 26 76 Z M30 40 L38 22 L62 22 L70 40 M50 22 L50 76',
  orders: 'M30 12 L70 12 L70 88 L30 88 Z M40 30 L60 30 M40 44 L60 44 M40 58 L54 58 M58 72 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0',
  lung: 'M46 16 L46 44 Q30 40 26 62 Q24 86 40 86 Q48 86 48 66 L48 44 M54 16 L54 44 Q70 40 74 62 Q76 86 60 86 Q52 86 52 66 L52 44',
  winch: 'M50 50 m-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0 M50 50 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M50 24 L50 10 M76 50 L90 50 M50 76 L50 90 M24 50 L10 50',
  gold: 'M50 50 m-30 0 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0 M50 34 L50 66 M40 42 Q50 34 60 42 Q60 52 50 52 Q40 52 40 60 Q50 68 60 60',
  coat: 'M38 14 L62 14 L76 34 L68 44 L68 88 L32 88 L32 44 L24 34 Z M50 14 L50 88 M40 58 l4 0 M56 58 l4 0',
  ledger: 'M28 12 L72 12 L72 88 L28 88 Z M28 12 L28 88 M40 30 L62 30 M40 44 L62 44 M40 58 L54 58',
  key: 'M36 36 m-18 0 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0 M48 48 L84 84 M70 70 L82 58 M58 58 L70 46',
  glove: 'M36 88 L36 44 Q36 30 44 32 Q50 34 50 44 L50 26 Q50 14 58 16 Q64 18 64 30 L64 52 Q76 44 80 54 Q82 66 68 78 L64 88 Z',
  bone: 'M30 70 Q16 62 22 48 Q28 36 40 42 L62 62 Q76 56 80 68 Q82 82 68 82 Q58 82 56 72 L38 54 Q34 66 30 70 Z',
};

export function iconSvg(icon, hue, size = 54) {
  const path = ICON_PATHS[icon] || ICON_PATHS.compass;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="46" fill="hsl(${hue} 55% 22%)" stroke="hsl(${hue} 80% 62%)" stroke-width="2"/>
    <path d="${path}" fill="none" stroke="hsl(${hue} 90% 78%)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

// ---------- enemy silhouettes ----------

export function enemyArt(shape, hue, size = 150) {
  const body = `hsl(${hue} 45% 34%)`;
  const dark = `hsl(${hue} 55% 20%)`;
  const glow = `hsl(${hue} 95% 72%)`;
  const eye = `<circle cx="42" cy="46" r="4.5" fill="${glow}"/><circle cx="58" cy="46" r="4.5" fill="${glow}"/>`;
  const shapes = {
    crab: `<ellipse cx="50" cy="58" rx="30" ry="20" fill="${body}"/><circle cx="18" cy="42" r="13" fill="${dark}"/><circle cx="82" cy="42" r="13" fill="${dark}"/><path d="M26 74 L12 88 M38 78 L30 92 M74 74 L88 88 M62 78 L70 92" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>${eye}`,
    rat: `<ellipse cx="50" cy="62" rx="32" ry="19" fill="${body}"/><path d="M78 58 Q96 50 92 34" stroke="${glow}" stroke-width="4" fill="none"/><circle cx="26" cy="46" r="9" fill="${dark}"/><circle cx="40" cy="42" r="8" fill="${dark}"/><path d="M18 64 L6 70 M18 70 L8 78" stroke="${glow}" stroke-width="2.5"/>${eye}`,
    eel: `<path d="M12 72 Q34 26 54 58 Q70 84 88 34" stroke="${body}" stroke-width="17" fill="none" stroke-linecap="round"/><circle cx="86" cy="34" r="11" fill="${dark}"/><path d="M92 40 L84 44 L92 48" fill="${glow}"/><circle cx="84" cy="30" r="3.5" fill="${glow}"/>`,
    wraith: `<path d="M50 12 Q76 22 74 52 L78 88 L64 76 L54 90 L44 76 L32 90 L26 54 Q24 22 50 12Z" fill="${body}" opacity="0.92"/><path d="M74 52 L92 40 M26 54 L10 66" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>${eye}`,
    squid: `<path d="M50 10 Q76 26 72 54 L28 54 Q24 26 50 10Z" fill="${body}"/><path d="M32 54 Q26 76 18 86 M44 56 Q42 78 36 90 M56 56 Q58 78 64 90 M68 54 Q74 76 82 86" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>${eye}`,
    imp: `<circle cx="50" cy="52" r="27" fill="${body}"/><path d="M32 34 L22 14 L42 26 M68 34 L78 14 L58 26" fill="${dark}"/><path d="M38 64 Q50 74 62 64" stroke="${glow}" stroke-width="4" fill="none"/><path d="M50 24 Q42 12 50 4 Q58 12 50 24" fill="${glow}"/>${eye}`,
    mariner: `<circle cx="50" cy="30" r="15" fill="${body}"/><path d="M28 26 Q50 10 72 26 L66 32 Q50 24 34 32Z" fill="${dark}"/><path d="M34 48 L66 48 L72 90 L28 90Z" fill="${dark}"/><path d="M66 54 L90 34 M90 34 L84 48" stroke="${glow}" stroke-width="5" stroke-linecap="round"/>${eye}`,
    golem: `<rect x="28" y="34" width="44" height="48" rx="12" fill="${body}"/><circle cx="50" cy="24" r="14" fill="${dark}"/><path d="M28 48 L10 70 M72 48 L90 70" stroke="${dark}" stroke-width="11" stroke-linecap="round"/><path d="M38 82 L36 94 M62 82 L64 94" stroke="${dark}" stroke-width="9" stroke-linecap="round"/><circle cx="34" cy="58" r="6" fill="${glow}" opacity="0.7"/><circle cx="64" cy="68" r="5" fill="${glow}" opacity="0.7"/>${eye}`,
    widow: `<path d="M50 8 Q72 20 68 48 L84 90 L64 74 L52 92 L40 74 L20 90 L34 48 Q30 20 50 8Z" fill="${body}"/><path d="M34 44 L12 30 M66 44 L88 30 M36 60 L14 62 M64 60 L86 62" stroke="${dark}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="30" r="4" fill="${glow}"/>${eye}`,
    tortoise: `<path d="M14 72 Q16 34 50 32 Q84 34 86 72Z" fill="${body}"/><path d="M30 44 L50 36 L70 44 L64 66 L36 66Z" fill="none" stroke="${dark}" stroke-width="4"/><circle cx="90" cy="62" r="10" fill="${dark}"/><path d="M26 78 L22 90 M74 78 L78 90" stroke="${dark}" stroke-width="8" stroke-linecap="round"/><circle cx="92" cy="58" r="3" fill="${glow}"/>`,
    captain: `<circle cx="50" cy="28" r="16" fill="${body}"/><path d="M24 24 Q50 4 76 24 L68 30 Q50 20 32 30Z" fill="${dark}"/><circle cx="50" cy="14" r="5" fill="${glow}"/><path d="M30 48 L70 48 L78 92 L22 92Z" fill="${dark}"/><path d="M30 54 L8 74 M70 54 L92 34" stroke="${body}" stroke-width="8" stroke-linecap="round"/><path d="M92 34 L86 50" stroke="${glow}" stroke-width="5" stroke-linecap="round"/><path d="M42 60 L58 60 M42 72 L58 72" stroke="${glow}" stroke-width="3"/>${eye}`,
    jelly: `<path d="M24 52 Q24 20 50 18 Q76 20 76 52 Q64 44 50 52 Q36 44 24 52Z" fill="${body}" opacity="0.92"/><path d="M34 52 Q30 72 36 88 M50 54 Q46 74 52 90 M66 52 Q70 72 64 88" stroke="${glow}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="50" cy="36" r="7" fill="${glow}" opacity="0.85"/>${eye}`,
    angler: `<ellipse cx="48" cy="58" rx="32" ry="24" fill="${body}"/><path d="M50 36 Q58 16 76 14" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="79" cy="14" r="7" fill="${glow}"/><path d="M72 62 L82 68 L72 74 L80 80" stroke="${glow}" stroke-width="3" fill="none"/><path d="M18 58 L6 46 M18 66 L6 76" stroke="${dark}" stroke-width="6" stroke-linecap="round"/><circle cx="64" cy="50" r="4.5" fill="${glow}"/>`,
    moray: `<path d="M14 84 Q14 44 40 40 Q66 36 64 58 Q62 76 80 72" stroke="${body}" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="82" cy="70" r="11" fill="${dark}"/><path d="M88 76 L80 80 L88 84" fill="${glow}"/><circle cx="80" cy="66" r="3.5" fill="${glow}"/><path d="M30 52 Q44 44 56 50" stroke="${glow}" stroke-width="3" fill="none" opacity="0.7"/>`,
    whale: `<path d="M8 56 Q20 30 54 30 Q84 30 92 48 L84 58 Q88 70 76 74 Q44 86 20 72 Q8 66 8 56Z" fill="${body}"/><path d="M14 52 L2 38 M16 62 L4 74" stroke="${dark}" stroke-width="7" stroke-linecap="round"/><path d="M40 74 Q52 84 66 74" stroke="${glow}" stroke-width="3" fill="none" opacity="0.8"/><circle cx="74" cy="48" r="4.5" fill="${glow}"/><path d="M58 32 Q62 20 72 18" stroke="${glow}" stroke-width="3" fill="none"/>`,
  };
  return `<svg class="enemy-art" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="50" cy="92" rx="34" ry="6" fill="rgba(0,0,0,0.35)"/>
    ${shapes[shape] || shapes.wraith}
  </svg>`;
}

export function diverArt(size = 150) {
  return `<svg class="enemy-art" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="50" cy="92" rx="30" ry="6" fill="rgba(0,0,0,0.35)"/>
    <circle cx="50" cy="26" r="17" fill="#b8863b"/>
    <circle cx="50" cy="26" r="11" fill="#12303e"/>
    <circle cx="45" cy="22" r="3.5" fill="#9fe8ff" opacity="0.85"/>
    <path d="M34 44 L66 44 L70 78 L30 78Z" fill="#7a5a28"/>
    <path d="M34 52 L16 68 M66 52 L84 40" stroke="#8a6830" stroke-width="8" stroke-linecap="round"/>
    <path d="M84 40 L94 22 M94 22 L88 34" stroke="#d9e6ec" stroke-width="4" stroke-linecap="round"/>
    <rect x="42" y="52" width="16" height="18" rx="3" fill="#12303e" stroke="#e8b64c" stroke-width="2"/>
    <path d="M38 78 L34 92 M62 78 L66 92" stroke="#5d451f" stroke-width="8" stroke-linecap="round"/>
    <circle cx="72" cy="18" r="4" fill="none" stroke="#9fe8ff" stroke-width="2"/>
    <circle cx="80" cy="10" r="3" fill="none" stroke="#9fe8ff" stroke-width="2"/>
  </svg>`;
}

// ---------- shared pieces ----------

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div>
    <span>${hp} / ${maxHp} HP</span></div>`;
}

function statusChips(statuses) {
  const chips = statuses.filter((s) => s.value > 0).map((s) =>
    `<span class="chip chip-${s.cls}" title="${esc(s.help)}">${s.label} ${s.value}</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const cost = cardCost(inst);
  const lines = describeCard(inst).map((l) => `<div>${esc(l)}</div>`).join('');
  const affordable = opts.energy === undefined || cost <= opts.energy;
  const classes = [
    'card', `rarity-${def.rarity}`, `type-${def.type}`,
    opts.selected ? 'selected' : '',
    affordable ? '' : 'unaffordable',
    opts.small ? 'card-small' : '',
  ].join(' ');
  const keyBadge = opts.key ? `<span class="card-key">${opts.key}</span>` : '';
  const action = opts.action ? `data-action="${opts.action}" data-arg="${opts.arg ?? ''}"` : '';
  const rot = opts.rotate ? `style="--rot:${opts.rotate}deg;--lift:${opts.lift || 0}px"` : '';
  return `<button type="button" class="${classes}" ${action} ${rot}
      title="${esc(def.name)} — ${esc(describeCard(inst).join(' '))}">
    <span class="card-cost" title="Energy cost">${cost}</span>${keyBadge}
    <span class="card-name">${esc(cardName(inst))}</span>
    <span class="card-art">${iconSvg(def.icon, def.hue, opts.small ? 40 : 52)}</span>
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${lines}</span>
    <span class="card-flavour">${esc(def.flavour)}</span>
  </button>`;
}

function relicRow() {
  const r = G.run;
  if (!r || !r.relics.length) return '<span class="dim">No relics yet — elites carry them.</span>';
  return r.relics.map((id) => {
    const def = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(def.name)}: ${esc(def.text)}">${iconSvg(def.icon, def.hue, 30)}<span>${esc(def.name)}</span></span>`;
  }).join('');
}

function potionRow(inCombat) {
  const r = G.run;
  if (!r) return '';
  const slots = [0, 1, 2].map((i) => {
    const id = r.potions[i];
    if (!id) return '<span class="potion empty" title="Empty potion slot">·</span>';
    const def = POTION_BY_ID[id];
    const action = inCombat ? `data-action="potion" data-arg="${i}"` : '';
    return `<button type="button" class="potion" ${action} title="${esc(def.name)}: ${esc(def.text)}${inCombat ? ' (click to drink)' : ''}">${iconSvg(def.icon, def.hue, 30)}</button>`;
  }).join('');
  return `<span class="potions" title="Potions (max 3)">${slots}</span>`;
}

function topBar() {
  const r = G.run;
  if (!r) return '';
  return `<header class="topbar">
    <span class="brand">BALLAST</span>
    <span class="stat" title="Health — carries between rooms">HP <b>${r.hp}/${r.maxHp}</b></span>
    <span class="stat gold" title="Gold">Gold <b>${r.gold}</b></span>
    <button type="button" class="stat btn" data-action="deck" title="View your deck (D)">Deck <b>${r.deck.length}</b></button>
    <span class="stat" title="Act and rooms visited">Act ${r.act} · Room ${r.roomsVisited}</span>
    <span class="stat" title="Score">Score <b>${score()}</b></span>
    <span class="relics">${relicRow()}</span>
    ${potionRow(G.screen === 'combat')}
    <button type="button" class="stat btn" data-action="help" title="Help (H)">?</button>
    <button type="button" class="stat btn" data-action="mute" title="Sound (M)">Sound</button>
  </header>`;
}

function deckOverlay() {
  if (!uiState.showDeck || !G.run) return '';
  const sorted = [...G.run.deck].sort((a, b) => cardName(a).localeCompare(cardName(b)));
  const typeCounts = {};
  let upgraded = 0;
  for (const c of sorted) {
    typeCounts[cardDef(c).type] = (typeCounts[cardDef(c).type] || 0) + 1;
    if (c.up) upgraded += 1;
  }
  const cells = sorted.map((c) => {
    const preview = c.up ? '<div class="upgrade-note">★ forged</div>'
      : `<div class="upgrade-note" title="What the rest-site forge makes of this card">Forge → ${esc(describeFx({ ...cardDef(c).fx, ...cardDef(c).up }).join(' '))}</div>`;
    return `<div class="deck-cell">${cardHtml(c, { small: true })}${preview}</div>`;
  }).join('');
  return `<div class="overlay" data-action="close-deck">
    <div class="overlay-panel" data-stop="1">
      <h2>Your Deck — ${sorted.length} cards</h2>
      <p class="dim">${Object.entries(typeCounts).map(([k, v]) => `${v} ${k}`).join(' · ')}
        · ${upgraded} forged · drafted ${G.run.cardsDrafted} this run.
        Forge previews show the upgraded card. Click outside to close (D).</p>
      <div class="deck-grid">${cells}</div>
    </div>
  </div>`;
}

function helpOverlay() {
  if (!uiState.showHelp) return '';
  return `<div class="overlay" data-action="close-help">
    <div class="overlay-panel help-panel" data-stop="1">
      <h2>How to play BALLAST</h2>
      <ul>
        <li><b>Goal:</b> climb the branching room map of the sunken sky-ship and defeat
          <b>The Drowned Captain</b> on the top deck. Lose at 0 HP. Win, then choose
          endless ascent for deeper, harder acts.</li>
        <li><b>Map:</b> click a glowing room (or Tab + Enter). Swords = combat, skull = elite
          (relic reward), crescent = rest (heal or upgrade a card), coin = shop,
          ? = chart-room event, crown = boss.</li>
        <li><b>Combat:</b> each turn draw a hand from your deck and spend
          <b>Energy</b> on cards. Enemies telegraph their next move as an
          <b>intent</b> banner — block the big hits, race the buffs.</li>
        <li><b>Cards:</b> click a card; if it needs a target, click an enemy.
          Keys <b>1–9</b> select, <b>←/→</b> choose target, <b>Enter</b> play,
          <b>Space/E</b> end turn, <b>D</b> deck, <b>M</b> mute, <b>H</b> help.</li>
        <li><b>Status:</b> Poison and Burn tick each turn; Weak cuts damage dealt by 25%;
          Vulnerable raises damage taken by 50%; Block absorbs hits and fades each turn;
          Strength adds to every attack; Thorns reflects hits.</li>
        <li><b>Build:</b> after every victory draft 1 of 3 cards (or skip). Elites and the
          boss grant relics. Rest to upgrade, shop to buy and scuttle weak cards.</li>
      </ul>
      <button type="button" class="big-btn" data-action="close-help">Back to the deep</button>
    </div>
  </div>`;
}

function toasts() {
  return `<div class="toasts">${G.toasts.map((t) => `<div class="toast">${esc(t)}</div>`).join('')}</div>`;
}

// ---------- title ----------

function titleScreen() {
  const meta = G.meta;
  const counts = `${CARDS.length} cards · ${RELICS.length} relics · ${POTIONS.length} potions · `
    + `${ENEMIES.filter((e) => e.kind === 'foe').length} foes + ${ENEMIES.filter((e) => e.kind === 'elite').length} elites + 1 boss · `
    + `${FEATS.length} feats · endless ascent`;
  const diffButtons = DIFFICULTIES.map((d) => `
    <button type="button" class="diff ${uiState.difficulty === d.id ? 'chosen' : ''}"
      data-action="difficulty" data-arg="${d.id}" title="${esc(d.text)}">
      <b>${esc(d.name)}</b><span>${esc(d.text)}</span>
    </button>`).join('');
  const gallery = ENEMIES.map((e) => `
    <span class="gallery-item" title="${esc(e.name)} (${e.kind}): ${esc(e.blurb)}">
      ${enemyArt(e.shape, e.hue, 54)}<span>${esc(e.name)}</span>
    </span>`).join('');
  const feats = FEATS.map((f) => `
    <span class="feat ${meta.feats.includes(f.id) ? 'earned' : ''}" title="${esc(f.text)}">
      ${meta.feats.includes(f.id) ? '★' : '☆'} ${esc(f.name)}
    </span>`).join('');
  const archetypes = [
    ['Pressure', 'hull', 218, 'Block that hits back: Bulkhead Slam, Ballast Eternal'],
    ['Venom', 'vial', 118, 'Stack Poison and Burn, then Venom Bloom doubles it'],
    ['Winch', 'winch', 32, 'Draw and Energy engines: Chart the Current, Brass Lung'],
    ['Ledger', 'gold', 48, 'Gold-fuelled greed: Captain\'s Vault, Deep Ledger'],
  ].map(([name, icon, hue, text]) => `
    <span class="archetype" title="${esc(text)}">${iconSvg(icon, hue, 38)}
      <span><b>${name}</b><small>${esc(text)}</small></span></span>`).join('');
  const history = (meta.history || []).map((h) => `
    <div class="ledger-row">
      <span class="${h.result === 'Captain felled' ? 'ledger-win' : 'ledger-lose'}">${esc(h.result)}</span>
      <span>Act ${h.act} · ${h.rooms} rooms · ${h.kills} foes · deck ${h.deck} · ${h.relics} relics</span>
      <span>${esc(h.difficulty)} · seed ${esc(h.seed)}</span>
      <b>${h.score}</b>
    </div>`).join('');
  const ledger = history ? `
      <section class="panel ledger-panel">
        <h3>Salvage ledger — recent runs</h3>
        ${history}
        <p class="dim">Lifetime: ${meta.totalKills || 0} foes down · ${meta.totalElites || 0} elites ·
           ${meta.totalRooms || 0} rooms climbed.</p>
      </section>` : '';
  return `<main class="screen title-screen">
    <div class="poster">
      <div class="poster-kicker">A roguelike deckbuilder salvage dive</div>
      <h1>BALLAST</h1>
      <p class="poster-sub">The sky-ship <i>Meridian</i> drowned with its vaults full.
        You are the last salvor with a brass lung and a deck of tools.
        Climb her flooded decks room by room, read every intent, draft a stronger
        deck after every fight — and face The Drowned Captain on the top deck.</p>
      <div class="counts-banner">${counts}</div>
      <div class="title-cols">
        <section class="panel">
          <h3>Goal · Win · Lose</h3>
          <p><b>Win:</b> defeat The Drowned Captain at the top of the room map.</p>
          <p><b>Lose:</b> your HP reaches 0 — it carries between every room.</p>
          <p><b>Then:</b> endless ascent — deeper acts, scaled foes, same deck.</p>
          <h3>How to play</h3>
          <p>Pick a glowing room on the branching map. In combat, draw a hand,
             spend <b>Energy</b>, and answer the <b>intents</b> enemies telegraph.
             Draft 1 of 3 cards after each victory; elites drop relics.</p>
          <p class="dim">Mouse: click cards, enemies, rooms. Keys: 1–9 select card,
             ←/→ target, Enter play, Space end turn, D deck, H help, M mute.</p>
        </section>
        <section class="panel">
          <h3>Choose your descent</h3>
          <div class="diffs">${diffButtons}</div>
          <label class="seed-label">Seed (blank = random)
            <input id="seed-input" type="text" value="${esc(uiState.seedInput)}"
              placeholder="e.g. meridian-7" autocomplete="off">
          </label>
          <div class="title-actions">
            <button type="button" class="big-btn primary" data-action="start">Begin the descent</button>
            <button type="button" class="big-btn" data-action="daily">Daily seed</button>
          </div>
          <p class="meta-line">Best score <b>${meta.bestScore}</b> · Wins <b>${meta.wins}</b> ·
             Runs <b>${meta.runs}</b> · Deepest act <b>${meta.deepestAct || '—'}</b> ·
             Feats <b>${meta.feats.length}/${FEATS.length}</b></p>
        </section>
      </div>
      <section class="panel gallery-panel">
        <h3>Four ways to build a deck</h3>
        <div class="archetypes">${archetypes}</div>
      </section>
      <section class="panel gallery-panel">
        <h3>The crew that stayed — ${ENEMIES.filter((e) => e.kind === 'foe').length} foes, ${ENEMIES.filter((e) => e.kind === 'elite').length} elites, 1 boss</h3>
        <div class="gallery">${gallery}</div>
      </section>
      ${ledger}
      <section class="panel feats-panel">
        <h3>Feats</h3>
        <div class="feats">${feats}</div>
      </section>
    </div>
    ${helpOverlay()}${toasts()}
  </main>`;
}

// ---------- map ----------

const NODE_META = {
  combat: { glyph: '⚔', label: 'Combat', cls: 'node-combat' },
  elite: { glyph: '☠', label: 'Elite — relic reward', cls: 'node-elite' },
  rest: { glyph: '☾', label: 'Rest — heal or upgrade', cls: 'node-rest' },
  shop: { glyph: '◉', label: 'Shop — cards, relics, potions', cls: 'node-shop' },
  event: { glyph: '?', label: 'Chart room — an event', cls: 'node-event' },
  boss: { glyph: '♛', label: 'THE DROWNED CAPTAIN', cls: 'node-boss' },
};

function mapScreen() {
  const r = G.run;
  const available = new Set(availableNodes());
  const W = 640;
  const H = 648;
  const pos = (n) => ({ x: 40 + n.x * (W - 80), y: H - 34 - n.y * (H - 78) });
  const lines = [];
  for (const n of r.map.nodes) {
    for (const edgeId of n.edges) {
      const t = nodeById(edgeId);
      const a = pos(n);
      const b = pos(t);
      const onPath = n.visited && t.visited;
      const open = available.has(t.id) && (r.pos === n.id || r.pos === null);
      lines.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        class="map-edge ${onPath ? 'edge-path' : ''} ${open ? 'edge-open' : ''}"/>`);
    }
  }
  const nodes = r.map.nodes.map((n) => {
    const p = pos(n);
    const meta = NODE_META[n.type];
    const isAvail = available.has(n.id);
    const isHere = r.pos === n.id;
    const cls = ['map-node', meta.cls, isAvail ? 'available' : '', n.visited ? 'visited' : '', isHere ? 'here' : ''].join(' ');
    return `<button type="button" class="${cls}" style="left:${p.x}px;top:${p.y}px"
      ${isAvail ? `data-action="node" data-arg="${n.id}"` : 'disabled'}
      title="Deck ${n.row + 1}: ${meta.label}${isAvail ? ' — click to enter' : ''}">
      <span class="node-glyph">${meta.glyph}</span>
      ${n.type === 'boss' ? '<span class="node-label">BOSS</span>' : ''}
    </button>`;
  }).join('');
  const legend = Object.entries(NODE_META).map(([, m]) =>
    `<div class="legend-row"><span class="legend-glyph ${m.cls}">${m.glyph}</span> ${m.label}</div>`).join('');
  const deckCounts = {};
  for (const c of r.deck) deckCounts[cardDef(c).type] = (deckCounts[cardDef(c).type] || 0) + 1;
  return `<main class="screen">
    ${topBar()}
    <div class="map-layout">
      <aside class="panel side-panel">
        <h3>Act ${r.act} — ${esc(actName(r.act))}</h3>
        ${hpBar(r.hp, r.maxHp)}
        <p>Gold <b>${r.gold}</b> · Score <b>${score()}</b></p>
        <p>Deck <b>${r.deck.length}</b> cards
          (${Object.entries(deckCounts).map(([k, v]) => `${v} ${k}`).join(' · ')})</p>
        <p>Relics <b>${r.relics.length}</b> · Potions <b>${r.potions.length}/3</b></p>
        <div class="relic-list">${relicRow()}</div>
        <button type="button" class="big-btn" data-action="deck">View deck (D)</button>
        <button type="button" class="big-btn danger" data-action="abandon">Abandon run</button>
        <p class="dim">Seed ${esc(r.seed)} · ${esc(r.diff.name)}</p>
      </aside>
      <section class="map-board" style="width:${W}px;height:${H}px">
        <div class="map-title">ROOM MAP — pick a glowing room; the crown ends the run</div>
        <svg class="map-edges" width="${W}" height="${H}">${lines.join('')}</svg>
        ${nodes}
        <div class="map-start">${r.pos === null
          ? '▲ you enter at the keel — pick a glowing room'
          : `▲ gold-ringed rooms are climbed · you stand on deck ${nodeById(r.pos).row + 1} of 15`}</div>
      </section>
      <aside class="panel side-panel">
        <h3>Legend</h3>
        ${legend}
        <h3>The climb</h3>
        <p>15 decks to the Captain. HP carries between rooms; rest before the crown.</p>
        <p>Elites are optional and dangerous — and they carry relics.</p>
        <p class="dim">Branching routes: every choice closes the other doors on that deck.</p>
      </aside>
    </div>
    ${deckOverlay()}${helpOverlay()}${toasts()}
  </main>`;
}

// ---------- combat ----------

function enemyPanel(enemy, index, targetable) {
  const chips = statusChips([
    { label: 'Block', value: enemy.block, cls: 'block', help: 'Absorbs damage' },
    { label: 'STR', value: enemy.str, cls: 'str', help: 'Strength: +damage on attacks' },
    { label: 'Poison', value: enemy.poison, cls: 'poison', help: 'Ticks at the start of its turn' },
    { label: 'Burn', value: enemy.burn, cls: 'burn', help: 'Ticks, then fades by 2' },
    { label: 'Weak', value: enemy.weak, cls: 'weak', help: 'Deals 25% less damage' },
    { label: 'Vuln', value: enemy.vuln, cls: 'vuln', help: 'Takes 50% more damage' },
  ]);
  const intentCls = enemy.intent && enemy.intent.kind === 'attack' ? 'intent-attack'
    : enemy.intent && enemy.intent.kind === 'charge' ? 'intent-charge' : 'intent-other';
  const intentIcon = { attack: '⚔', charge: '⚠', block: '🛡', buff: '⬆', debuff: '▼', poison: '☠', heal: '✚' }[enemy.intent ? enemy.intent.kind : ''] || '·';
  const justHit = enemy.flash && Date.now() - enemy.flash < 650 && !enemy.dead;
  const lowHp = !enemy.dead && enemy.hp <= enemy.maxHp * 0.3;
  const cursored = targetable && G.targetCursor === index;
  return `<button type="button"
      class="enemy ${enemy.kind} ${enemy.dead ? 'dead' : ''} ${justHit ? 'hit' : ''} ${lowHp ? 'lowhp' : ''} ${targetable && !enemy.dead ? 'targetable' : ''} ${cursored ? 'cursored' : ''}"
      data-action="enemy" data-arg="${index}"
      title="${esc(enemy.name)} (${enemy.kind}) — ${esc(enemy.blurb)}">
    <span class="intent ${intentCls}" title="Intent: what it will do after your turn">
      ${enemy.dead ? 'DOWN' : `${intentIcon} INTENT: ${esc(intentText(enemy))}`}
    </span>
    <span class="intent-label">${enemy.dead ? '' : esc(enemy.intent ? enemy.intent.label : '')}</span>
    ${enemyArt(enemy.shape, enemy.hue, enemy.kind === 'boss' ? 168 : 138)}
    <span class="enemy-name">${esc(enemy.name)}${enemy.kind !== 'foe' ? ` <em>${enemy.kind.toUpperCase()}</em>` : ''}</span>
    ${hpBar(enemy.hp, enemy.maxHp, 'enemy-hp')}
    ${chips}
  </button>`;
}

function combatScreen() {
  const r = G.run;
  const c = G.combat;
  const selected = c.hand[G.selectedCard];
  const targetable = Boolean(selected && needsTarget(selected));
  const alive = livingEnemies();
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? 'full' : 'spent'}"></span>`).join('');
  const hand = c.hand.map((inst, i) => {
    const mid = (c.hand.length - 1) / 2;
    return cardHtml(inst, {
      key: i + 1,
      energy: c.energy,
      selected: i === G.selectedCard,
      action: 'card',
      arg: i,
      rotate: (i - mid) * 3.2,
      lift: Math.abs(i - mid) * 7,
    });
  }).join('');
  const playerChips = statusChips([
    { label: 'Block', value: c.playerBlock, cls: 'block', help: 'Absorbs damage; fades each turn' },
    { label: 'STR', value: c.str, cls: 'str', help: 'Strength: +damage on attacks' },
    { label: 'DEX', value: c.dex, cls: 'str', help: 'Dexterity: +Block from cards' },
    { label: 'Thorns', value: c.thorns, cls: 'thorns', help: 'Reflects damage to attackers' },
    { label: 'Regen', value: c.regen, cls: 'heal', help: 'Heals each turn' },
    { label: 'Poison', value: c.poison, cls: 'poison', help: 'Ticks at the start of your turn' },
    { label: 'Burn', value: c.burn, cls: 'burn', help: 'Ticks, then fades by 2' },
    { label: 'Weak', value: c.weak, cls: 'weak', help: 'You deal 25% less damage' },
    { label: 'Vuln', value: c.vuln, cls: 'vuln', help: 'You take 50% more damage' },
  ]);
  const powers = c.powersPlayed.length
    ? `<div class="powers">Powers: ${c.powersPlayed.map(esc).join(' · ')}</div>` : '';
  const prompt = targetable
    ? `<div class="target-prompt">Choose a target for ${esc(cardName(selected))} — click an enemy, or ←/→ + Enter. Esc cancels.</div>`
    : '';
  return `<main class="screen combat-screen">
    ${topBar()}
    <div class="combat-layout">
      <section class="player-panel panel">
        <div class="combat-kind">${c.nodeType === 'boss' ? 'BOSS FIGHT' : c.nodeType === 'elite' ? 'ELITE FIGHT' : 'COMBAT'} · Deck ${c.row + 1} · Turn ${c.turn}</div>
        ${diverArt(132)}
        <div class="player-name">You — the Salvor</div>
        ${hpBar(r.hp, r.maxHp)}
        ${playerChips}
        ${powers}
        <div class="energy-box" title="Energy: spend it on cards; refills each turn">
          <div class="energy-label">ENERGY</div>
          <div class="energy-num">${c.energy}<span>/${c.maxEnergy}</span></div>
          <div class="orbs">${orbs}</div>
        </div>
        <div class="piles">
          <span title="Draw pile">Deck <b>${c.drawPile.length}</b></span>
          <span title="Discard pile">Discard <b>${c.discard.length}</b></span>
          <span title="Exhausted cards">Exhaust <b>${c.exhaustPile.length}</b></span>
        </div>
        <div class="piles"><span title="Cards played this fight">Cards played <b>${c.cardsPlayed}</b></span>
          <span title="Foes defeated this run">Foes down <b>${r.kills}</b></span></div>
        <button type="button" class="big-btn primary end-turn" data-action="end-turn"
          title="End turn (Space) — enemies act on their intents">
          End Turn ▸<span class="dim-light">${alive.length} foe${alive.length === 1 ? '' : 's'} will act</span>
        </button>
      </section>
      <section class="arena">
        ${prompt}
        <div class="enemies">${c.enemies.map((e, i) => enemyPanel(e, livingEnemies().indexOf(e), targetable)).join('')}</div>
        <div class="hand" title="Your hand — click a card or press its number">${hand || '<div class="dim">No cards in hand. End the turn.</div>'}</div>
      </section>
      <aside class="panel log-panel">
        <h3>Ship's log</h3>
        <div class="log">${c.log.slice(-16).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
        <h3>Relics</h3>
        <div class="relic-list">${relicRow()}</div>
      </aside>
    </div>
    ${deckOverlay()}${helpOverlay()}${toasts()}
  </main>`;
}

// ---------- reward / rest / shop / event ----------

function rewardScreen() {
  const rw = G.reward;
  const r = G.run;
  const title = rw.nodeType === 'boss' ? 'THE CAPTAIN FALLS'
    : rw.nodeType === 'elite' ? 'ELITE DOWN — claim a relic' : 'VICTORY — draft a card';
  const cards = rw.cards.map((id) => {
    const inst = { uid: 0, id, up: false };
    return cardHtml(inst, rw.cardTaken ? {} : { action: 'reward-card', arg: id });
  }).join('');
  const relics = rw.relics.length ? `<h3>Choose a relic</h3><div class="choice-row">${
    rw.relics.map((id) => {
      const def = RELIC_BY_ID[id];
      return `<button type="button" class="choice-card" ${rw.relicTaken ? 'disabled' : `data-action="reward-relic" data-arg="${id}"`}>
        ${iconSvg(def.icon, def.hue, 56)}<b>${esc(def.name)}</b><span>${esc(def.text)}</span></button>`;
    }).join('')}</div>` : '';
  const potion = rw.potionId ? `<button type="button" class="big-btn" ${rw.potionTaken ? 'disabled' : 'data-action="reward-potion"'}
      title="${esc(POTION_BY_ID[rw.potionId].text)}">
      ${rw.potionTaken ? 'Potion taken' : `Take potion: ${esc(POTION_BY_ID[rw.potionId].name)}`}</button>` : '';
  return `<main class="screen">
    ${topBar()}
    <section class="panel center-panel">
      <h2>${title}</h2>
      <p>Salvaged <b class="gold-text">${rw.gold} gold</b> (now ${r.gold}).
         HP ${r.hp}/${r.maxHp} · Deck ${r.deck.length} cards.</p>
      ${relics}
      <h3>Draft 1 of ${rw.cards.length} cards into your deck${rw.cardTaken ? ' — drafted' : ''}</h3>
      <div class="choice-row cards-row">${cards}</div>
      <div class="action-row">
        ${potion}
        <button type="button" class="big-btn" data-action="reward-skip">
          ${rw.cardTaken ? 'Continue to the map' : 'Skip draft — keep the deck lean'}</button>
      </div>
    </section>
    ${deckOverlay()}${helpOverlay()}${toasts()}
  </main>`;
}

function restScreen() {
  const r = G.run;
  const upgradeables = r.deck.filter((c) => !c.up);
  const body = G.restMode === 'upgrade'
    ? `<h3>Choose a card to upgrade (permanent)</h3>
       <div class="deck-grid">${upgradeables.map((c) =>
         cardHtml(c, { small: true, action: 'rest-upgrade', arg: c.uid })).join('')
         || '<p class="dim">Every card is already upgraded.</p>'}</div>
       <button type="button" class="big-btn" data-action="rest-back">Back</button>`
    : `<div class="choice-row">
        <button type="button" class="choice-card" data-action="rest-heal">
          ${iconSvg('heart', 350, 56)}<b>Rest</b>
          <span>Heal ${restHealAmount()} HP (30% of max${hasRelic('tide-chart') ? ', Tide Chart bonus' : ''}).</span>
          <span>HP ${r.hp}/${r.maxHp}</span>
        </button>
        <button type="button" class="choice-card" data-action="rest-forge">
          ${iconSvg('bar', 44, 56)}<b>Forge</b>
          <span>Upgrade one card in your deck, permanently.</span>
          <span>${upgradeables.length} cards can be upgraded.</span>
        </button>
      </div>`;
  return `<main class="screen">
    ${topBar()}
    <section class="panel center-panel">
      <h2>☾ A dry pocket in the wreck</h2>
      <p class="dim">Air, quiet, and time enough for one thing before the climb.</p>
      ${body}
    </section>
    ${deckOverlay()}${helpOverlay()}${toasts()}
  </main>`;
}

function shopScreen() {
  const r = G.run;
  const shop = G.shop;
  const cardItems = shop.cards.map((item, i) => `
    <div class="shop-item">
      ${cardHtml({ uid: 0, id: item.id, up: false }, { small: true })}
      <button type="button" class="big-btn buy" ${item.sold ? 'disabled' : `data-action="buy-card" data-arg="${i}"`}>
        ${item.sold ? 'Sold' : `Buy — ${item.price} gold`}</button>
    </div>`).join('');
  const relicItems = shop.relics.map((item, i) => {
    const def = RELIC_BY_ID[item.id];
    return `<div class="shop-item">
      <div class="choice-card static">${iconSvg(def.icon, def.hue, 52)}<b>${esc(def.name)}</b><span>${esc(def.text)}</span></div>
      <button type="button" class="big-btn buy" ${item.sold ? 'disabled' : `data-action="buy-relic" data-arg="${i}"`}>
        ${item.sold ? 'Sold' : `Buy — ${item.price} gold`}</button>
    </div>`;
  }).join('');
  const potionItems = shop.potions.map((item, i) => {
    const def = POTION_BY_ID[item.id];
    return `<div class="shop-item">
      <div class="choice-card static">${iconSvg(def.icon, def.hue, 52)}<b>${esc(def.name)}</b><span>${esc(def.text)}</span></div>
      <button type="button" class="big-btn buy" ${item.sold ? 'disabled' : `data-action="buy-potion" data-arg="${i}"`}>
        ${item.sold ? 'Sold' : `Buy — ${item.price} gold`}</button>
    </div>`;
  }).join('');
  const removeBody = shop.removeMode
    ? `<h3>Choose a card to scuttle (${shop.removePrice} gold)</h3>
       <div class="deck-grid">${r.deck.map((c) =>
         cardHtml(c, { small: true, action: 'remove-card', arg: c.uid })).join('')}</div>
       <button type="button" class="big-btn" data-action="shop-back">Back to stock</button>`
    : `<div class="shop-cols">
        <div><h3>Cards</h3><div class="shop-row">${cardItems}</div></div>
        <div><h3>Relics</h3><div class="shop-row">${relicItems || '<p class="dim">Sold out.</p>'}</div>
             <h3>Potions</h3><div class="shop-row">${potionItems}</div></div>
      </div>
      <div class="action-row">
        <button type="button" class="big-btn" ${shop.removed ? 'disabled' : 'data-action="shop-remove"'}>
          ${shop.removed ? 'Card scuttled' : `Scuttle a card from your deck — ${shop.removePrice} gold`}</button>
        <button type="button" class="big-btn primary" data-action="leave">Leave the shop</button>
      </div>`;
  return `<main class="screen">
    ${topBar()}
    <section class="panel center-panel wide">
      <h2>◉ The Quartermaster's Stall</h2>
      <p>"Everything's salvage, friend. Everything's priced like it isn't."
         You hold <b class="gold-text">${r.gold} gold</b> · Deck ${r.deck.length} cards.</p>
      ${removeBody}
    </section>
    ${deckOverlay()}${helpOverlay()}${toasts()}
  </main>`;
}

function eventScreen() {
  const ev = G.event;
  const choices = ev.def.choices.map((choice, i) => `
    <button type="button" class="choice-card wide-choice" data-action="event-choice" data-arg="${i}">
      <b>${esc(choice.label)}</b>
    </button>`).join('');
  const body = ev.resolved
    ? `<p class="event-result">${esc(ev.resolved)}</p>
       <p>HP ${G.run.hp}/${G.run.maxHp} · Gold ${G.run.gold} · Deck ${G.run.deck.length} cards</p>
       <button type="button" class="big-btn primary" data-action="event-leave">
         ${ev.pendingFight ? 'Face what you woke' : 'Climb on'}</button>`
    : `<div class="choice-col">${choices}</div>`;
  return `<main class="screen">
    ${topBar()}
    <section class="panel center-panel">
      <h2>? ${esc(ev.def.title)}</h2>
      <p class="event-body">${esc(ev.def.body)}</p>
      ${body}
    </section>
    ${deckOverlay()}${helpOverlay()}${toasts()}
  </main>`;
}

function endScreen(won) {
  const s = runSummary();
  const meta = G.meta;
  const summary = s ? `<div class="summary-grid">
      <div><b>${s.score}</b><span>score</span></div>
      <div><b>${s.act}</b><span>act reached</span></div>
      <div><b>${s.rooms}</b><span>rooms</span></div>
      <div><b>${s.kills}</b><span>foes down</span></div>
      <div><b>${s.elites}</b><span>elites</span></div>
      <div><b>${s.deckSize}</b><span>deck cards</span></div>
      <div><b>${s.relics}</b><span>relics</span></div>
      <div><b>${s.gold}</b><span>gold</span></div>
    </div>
    <p class="dim">${esc(s.difficulty)} · seed ${esc(s.seed)} · ${s.minutes} min ·
       best score ${meta.bestScore} · feats ${meta.feats.length}/${FEATS.length}</p>` : '';
  const actions = won
    ? `<button type="button" class="big-btn primary" data-action="endless">
         Endless ascent — Act ${(G.run ? G.run.act : 1) + 1} (heal 35%, foes scale)</button>
       <button type="button" class="big-btn" data-action="abandon">Surface with the salvage</button>`
    : `<button type="button" class="big-btn primary" data-action="abandon">Return to the surface</button>`;
  return `<main class="screen">
    <section class="panel center-panel end-panel">
      ${won ? enemyArt('captain', 222, 120) : diverArt(120)}
      <h2>${won ? 'THE VAULTS ARE YOURS' : 'THE DEEP KEEPS YOU'}</h2>
      <p>${won
        ? 'The Drowned Captain salutes once, and comes apart like wet paper. '
          + 'Above you, through fifteen flooded decks, the surface is waiting — '
          + 'or you can turn and dive for the richer dark below.'
        : 'Your lamp gutters. The deck you drafted drifts down like a hand of '
          + 'pale fish. Somewhere above, another salvor is checking their air.'}</p>
      ${summary}
      <div class="action-row">${actions}</div>
    </section>
    ${helpOverlay()}${toasts()}
  </main>`;
}

// ---------- root ----------

export function render() {
  const app = document.getElementById('app');
  let html;
  switch (G.screen) {
    case 'map': html = mapScreen(); break;
    case 'combat': html = combatScreen(); break;
    case 'reward': html = rewardScreen(); break;
    case 'rest': html = restScreen(); break;
    case 'shop': html = shopScreen(); break;
    case 'event': html = eventScreen(); break;
    case 'win': html = endScreen(true); break;
    case 'lose': html = endScreen(false); break;
    default: html = titleScreen();
  }
  app.innerHTML = html;
  const log = app.querySelector('.log');
  if (log) log.scrollTop = log.scrollHeight;
  const status = document.getElementById('status');
  if (status) {
    status.textContent = G.screen === 'combat' && G.combat
      ? `Combat turn ${G.combat.turn}. Energy ${G.combat.energy}. `
        + livingEnemies().map((e) => `${e.name} ${e.hp} HP, intent ${intentText(e)}`).join('. ')
      : `BALLAST — ${G.screen} screen.`;
  }
  G.toasts = [];
}

export { POTIONS, RELICS };
