// BALLAST engine: run state, branching room map, turn-based card combat with
// enemy intents, status effects, relics, potions, shop / rest / events, draft
// rewards, feats and endless ascent. Pure logic — ui.js renders whatever this
// module holds, and drains `sfxQueue` / `toasts` after every action.

import { CARDS, CARD_BY_ID, STARTER_DECK, RARITY_WEIGHT, RARITY_PRICE } from './data-cards.js';
import { ENEMY_BY_ID, ENCOUNTERS } from './data-enemies.js';
import { RELICS, RELIC_BY_ID, POTIONS, POTION_BY_ID, EVENTS, FEATS, DIFFICULTIES } from './data-relics.js';
import { Rng, hashSeed } from './rng.js';

export const META_KEY = 'ballast-meta-v1';
let uidCounter = 1;

export const G = {
  screen: 'title',
  difficulty: 'standard',
  run: null,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  restMode: null,
  selectedCard: -1,
  targetCursor: 0,
  toasts: [],
  sfxQueue: [],
  meta: loadMeta(),
  lastRunSummary: null,
};

export function loadMeta() {
  const blank = {
    bestScore: 0, wins: 0, runs: 0, deepestAct: 0, feats: [],
    history: [], totalKills: 0, totalElites: 0, totalRooms: 0,
  };
  try {
    const raw = localStorage.getItem(META_KEY);
    if (raw) return { ...blank, ...JSON.parse(raw) };
  } catch { /* storage unavailable: play without persistence */ }
  return blank;
}

// The salvage ledger: the last eight finished runs, kept across sessions and
// shown on the title poster so a returning salvor sees their own history.
export function recordRun(result) {
  const r = G.run;
  if (!r) return;
  G.meta.history = [{
    result,
    score: score(),
    act: r.act,
    rooms: r.roomsVisited,
    kills: r.kills,
    elites: r.eliteKills,
    deck: r.deck.length,
    relics: r.relics.length,
    difficulty: r.diff.name,
    seed: r.seed,
    date: new Date().toISOString().slice(0, 10),
  }, ...(G.meta.history || [])].slice(0, 8);
  G.meta.totalKills += r.kills;
  G.meta.totalElites += r.eliteKills;
  G.meta.totalRooms += r.roomsVisited;
  saveMeta();
}

export const ACT_NAMES = [
  'the flooded decks',
  'the pressure gardens',
  'the boiler cathedral',
  'the drowned observatory',
  'the keel of the world',
];

export function actName(act) {
  return ACT_NAMES[Math.min(act - 1, ACT_NAMES.length - 1)]
    + (act > ACT_NAMES.length ? ` (depth ${act})` : '');
}

export function saveMeta() {
  try { localStorage.setItem(META_KEY, JSON.stringify(G.meta)); } catch { /* ignore */ }
}

function toast(text) { G.toasts.push(text); }
function sound(name) { G.sfxQueue.push(name); }

export function unlockFeat(id) {
  if (G.meta.feats.includes(id)) return;
  G.meta.feats.push(id);
  saveMeta();
  const feat = FEATS.find((f) => f.id === id);
  if (feat) toast(`Feat earned: ${feat.name}`);
  sound('relic');
}

function checkFeats() {
  const r = G.run;
  if (!r) return;
  if (r.kills >= 1) unlockFeat('first-salvage');
  if (r.eliteKills >= 1) unlockFeat('elite-hunter');
  if (r.bossKills >= 1) unlockFeat('captain-felled');
  if (r.gold >= 300) unlockFeat('deep-pockets');
  if (r.deck.length >= 20) unlockFeat('full-deck');
  if (r.relics.length >= 5) unlockFeat('relic-hoard');
  if (r.roomsVisited >= 12) unlockFeat('cartographer');
  if (r.act >= 2) unlockFeat('ascendant');
  if (r.act >= 3) unlockFeat('pressure-gardens');
  if (r.gold >= 500) unlockFeat('treasure-fleet');
  if (r.deck.length >= 25) unlockFeat('grand-library');
  if (r.relics.length >= 8) unlockFeat('relic-museum');
  if (r.kills >= 30) unlockFeat('deck-clearer');
  if (r.cardsDrafted >= 15) unlockFeat('master-drafter');
  if (G.combat && G.combat.hand.length >= 8) unlockFeat('big-hand');
  if (G.combat && G.combat.enemies.some((e) => e.poison >= 15)) unlockFeat('poisoner');
}

// ---------- cards ----------

export function makeCard(id, up = false) {
  return { uid: uidCounter++, id, up };
}

export function cardDef(inst) {
  return CARD_BY_ID[inst.id];
}

export function cardFx(inst) {
  const def = cardDef(inst);
  return inst.up ? { ...def.fx, ...def.up } : { ...def.fx };
}

export function cardCost(inst) {
  const fx = cardFx(inst);
  return fx.cost !== undefined ? fx.cost : cardDef(inst).cost;
}

export function cardName(inst) {
  return cardDef(inst).name + (inst.up ? '+' : '');
}

export function needsTarget(inst) {
  const fx = cardFx(inst);
  return Boolean((fx.dmg || fx.poison || fx.burn || fx.weak || fx.vuln
    || fx.blockdmg || fx.doublePoison) && !fx.all);
}

export function describeFx(fx) {
  const lines = [];
  if (fx.dmg) {
    const hits = fx.hits || 1;
    lines.push(hits > 1
      ? `Deal ${fx.dmg} damage ${hits} times${fx.all ? ' to ALL enemies' : ''}.`
      : `Deal ${fx.dmg} damage${fx.all ? ' to ALL enemies' : ''}.`);
  }
  if (fx.block) lines.push(`Gain ${fx.block} Block.`);
  if (fx.blockdmg) lines.push('Deal damage equal to your current Block.');
  const statuses = [];
  if (fx.poison) statuses.push(`${fx.poison} Poison`);
  if (fx.burn) statuses.push(`${fx.burn} Burn`);
  if (fx.weak) statuses.push(`${fx.weak} Weak`);
  if (fx.vuln) statuses.push(`${fx.vuln} Vulnerable`);
  if (statuses.length) {
    lines.push(`Apply ${statuses.join(', ')}${fx.all ? ' to ALL enemies' : ''}.`);
  }
  if (fx.doublePoison) lines.push("Double a foe's Poison, then add 2 more.");
  if (fx.str) lines.push(fx.power === 'str' ? `Power: gain ${fx.str} Strength.` : `Gain ${fx.str} Strength.`);
  if (fx.dex) lines.push(`Gain ${fx.dex} Dexterity.`);
  if (fx.thorns) lines.push(fx.power === 'thorns' ? `Power: gain ${fx.thorns} Thorns.` : `Gain ${fx.thorns} Thorns.`);
  if (fx.regen) lines.push(`Power: heal ${fx.regen} HP each turn.`);
  if (fx.power === 'energy') lines.push(`Power: gain ${fx.energy} Energy each turn.`);
  else if (fx.energy) lines.push(`Gain ${fx.energy} Energy.`);
  if (fx.power === 'draw') lines.push(`Power: draw ${fx.draw} extra card each turn.`);
  else if (fx.draw) lines.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.heal) lines.push(`Heal ${fx.heal} HP.`);
  if (fx.gold) lines.push(`Gain ${fx.gold} gold.`);
  if (fx.self) lines.push(`Lose ${fx.self} HP.`);
  if (fx.exhaust) lines.push('Exhaust.');
  return lines;
}

export function describeCard(inst) {
  return describeFx(cardFx(inst));
}

function rollCardId(rng, bonusRare = 0) {
  const weights = { ...RARITY_WEIGHT, rare: RARITY_WEIGHT.rare + bonusRare };
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const total = pool.reduce((s, c) => s + weights[c.rarity], 0);
  let roll = rng.next() * total;
  for (const c of pool) {
    roll -= weights[c.rarity];
    if (roll <= 0) return c.id;
  }
  return pool[pool.length - 1].id;
}

function draftChoices(rng, count, bonusRare = 0) {
  const ids = [];
  let guard = 0;
  while (ids.length < count && guard++ < 60) {
    const id = rollCardId(rng, bonusRare);
    if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}

// ---------- run setup ----------

export function newRun(difficultyId, seedText) {
  const diff = DIFFICULTIES.find((d) => d.id === difficultyId) || DIFFICULTIES[1];
  const seed = seedText && seedText.trim() ? seedText.trim() : `ballast-${Math.floor(Math.random() * 1e9)}`;
  const rng = new Rng(hashSeed(seed));
  G.difficulty = diff.id;
  G.run = {
    seed,
    rng,
    diff,
    act: 1,
    hp: diff.hp,
    maxHp: diff.hp,
    gold: diff.gold,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    potions: [],
    map: genMap(rng),
    pos: null,
    roomsVisited: 0,
    kills: 0,
    eliteKills: 0,
    bossKills: 0,
    cardsDrafted: 0,
    whaleboneUsed: false,
    startedAt: Date.now(),
  };
  G.combat = null;
  G.reward = null;
  G.shop = null;
  G.event = null;
  G.selectedCard = -1;
  G.meta.runs += 1;
  saveMeta();
  G.screen = 'map';
  toast(`Descent begun — seed ${seed}`);
  return G.run;
}

export function hasRelic(id) {
  return Boolean(G.run && G.run.relics.includes(id));
}

export function gainRelic(id) {
  const r = G.run;
  if (!r || r.relics.includes(id)) return false;
  r.relics.push(id);
  const def = RELIC_BY_ID[id];
  toast(`Relic: ${def.name}`);
  sound('relic');
  if (id === 'iron-lung') { r.maxHp += 12; r.hp = Math.min(r.maxHp, r.hp + 12); }
  if (id === 'pressure-suit') { r.maxHp += 8; r.hp = Math.min(r.maxHp, r.hp + 8); }
  if (id === 'lucky-doubloon') gainPotion(r.rng.pick(POTIONS).id);
  checkFeats();
  return true;
}

export function gainPotion(id) {
  const r = G.run;
  if (!r || r.potions.length >= 3) return false;
  r.potions.push(id);
  toast(`Potion: ${POTION_BY_ID[id].name}`);
  return true;
}

function randomRelicChoices(rng, count) {
  const owned = new Set(G.run.relics);
  const pool = rng.shuffle(RELICS.filter((r) => !owned.has(r.id)).map((r) => r.id));
  return pool.slice(0, count);
}

// ---------- the room map ----------

const ROWS = 14; // rows 0..13 of rooms, row 14 is the boss

export function genMap(rng) {
  const nodes = [];
  const byRow = [];
  let nextId = 0;
  for (let row = 0; row < ROWS; row++) {
    const width = row === 0 ? 3 : rng.range(3, 4);
    const cols = rng.shuffle([0, 1, 2, 3]).slice(0, width).sort((a, b) => a - b);
    const rowNodes = cols.map((col) => {
      const node = {
        id: nextId++, row, col,
        x: 0.12 + col * 0.253 + rng.next() * 0.03,
        y: row / ROWS,
        type: 'combat', edges: [], visited: false,
      };
      nodes.push(node);
      return node;
    });
    byRow.push(rowNodes);
  }
  const boss = {
    id: nextId++, row: ROWS, col: 1, x: 0.5, y: 1,
    type: 'boss', edges: [], visited: false,
  };
  nodes.push(boss);
  byRow.push([boss]);

  // Edges: each node links to the nearest one or two nodes in the next row,
  // then every next-row node is guaranteed an incoming link (no dead rooms).
  for (let row = 0; row < ROWS; row++) {
    const cur = byRow[row];
    const nxt = byRow[row + 1];
    for (const node of cur) {
      const sorted = [...nxt].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.edges.push(sorted[1].id);
      node.edges = [...new Set(node.edges)];
    }
    for (const target of nxt) {
      if (!cur.some((n) => n.edges.includes(target.id))) {
        const nearest = [...cur].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.edges.push(target.id);
      }
    }
  }

  // Room types with guarantees: elites, rests, a shop and events always exist;
  // the row before the boss is always a rest.
  for (let row = 1; row < ROWS - 1; row++) {
    for (const node of byRow[row]) {
      const roll = rng.next();
      if (row >= 4 && roll < 0.13) node.type = 'elite';
      else if (roll < 0.24) node.type = 'event';
      else if (roll < 0.33) node.type = 'rest';
      else if (roll < 0.41) node.type = 'shop';
      else node.type = 'combat';
    }
  }
  for (const node of byRow[ROWS - 1]) node.type = 'rest';
  const ensure = (type, minRow, maxRow, count) => {
    let have = nodes.filter((n) => n.type === type).length;
    let guard = 0;
    while (have < count && guard++ < 80) {
      const row = rng.range(minRow, maxRow);
      const node = rng.pick(byRow[row]);
      if (node.type === 'combat') { node.type = type; have++; }
    }
  };
  ensure('elite', 4, 11, 2);
  ensure('shop', 3, 11, 2);
  ensure('event', 1, 12, 3);
  ensure('rest', 3, 12, 3);
  return { nodes, byRow, rows: ROWS };
}

export function nodeById(id) {
  return G.run.map.nodes.find((n) => n.id === id);
}

export function availableNodes() {
  const r = G.run;
  if (!r) return [];
  if (r.pos === null) return r.map.byRow[0].map((n) => n.id);
  return nodeById(r.pos).edges;
}

export function currentRow() {
  const r = G.run;
  if (!r || r.pos === null) return 0;
  return nodeById(r.pos).row;
}

// ---------- entering rooms ----------

export function enterNode(id) {
  const r = G.run;
  if (!availableNodes().includes(id)) { sound('denied'); return false; }
  const node = nodeById(id);
  r.pos = id;
  node.visited = true;
  r.roomsVisited += 1;
  sound('mapStep');
  checkFeats();
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type, node.row);
  } else if (node.type === 'rest') {
    G.restMode = null;
    G.screen = 'rest';
  } else if (node.type === 'shop') {
    openShop();
  } else if (node.type === 'event') {
    G.event = { def: r.rng.pick(EVENTS), resolved: null };
    G.screen = 'event';
    sound('event');
  }
  return true;
}

function backToMap() {
  G.combat = null;
  G.reward = null;
  G.shop = null;
  G.event = null;
  G.restMode = null;
  G.selectedCard = -1;
  G.screen = 'map';
}

// ---------- combat ----------

function makeEnemy(id, row) {
  const r = G.run;
  const def = ENEMY_BY_ID[id];
  const hpScale = r.diff.enemyHp * (1 + 0.35 * (r.act - 1)) * (1 + row * 0.012);
  const dmgScale = r.diff.enemyDmg * (1 + 0.18 * (r.act - 1)) * (1 + row * 0.008);
  const hp = Math.round(r.rng.range(def.hp[0], def.hp[1]) * hpScale);
  return {
    uid: uidCounter++, id, name: def.name, kind: def.kind, shape: def.shape,
    hue: def.hue, blurb: def.blurb, moves: def.moves,
    hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, poison: 0, burn: 0,
    intent: null, charging: 0, lastMove: null, dmgScale, flash: 0,
  };
}

function chooseIntent(enemy) {
  const r = G.run;
  if (enemy.charging > 0) {
    enemy.intent = { kind: 'attack', dmg: enemy.charging, label: enemy.chargeLabel || 'Unleashed', charged: true };
    enemy.charging = 0;
    return;
  }
  let pool = enemy.moves.filter((m) => !(m.kind === 'charge' && enemy.lastMove === 'charge'));
  if (enemy.lastMove === 'buff') pool = pool.filter((m) => m.kind !== 'buff');
  if (!pool.length) pool = enemy.moves;
  enemy.intent = { ...r.rng.weighted(pool) };
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '…';
  const dmg = Math.max(0, Math.floor((m.dmg + enemy.str) * enemy.dmgScale * (enemy.weak > 0 ? 0.75 : 1)));
  switch (m.kind) {
    case 'attack': return `ATK ${dmg}${m.hits > 1 ? ` x${m.hits}` : ''}${m.burn ? ` +${m.burn} Burn` : ''}`;
    case 'charge': return `CHARGING ${Math.floor(m.dmg * enemy.dmgScale)}`;
    case 'block': return `BLOCK ${m.block}`;
    case 'buff': return `BUFF +${m.str} STR`;
    case 'debuff': return `DEBUFF${m.weak ? ` ${m.weak} Weak` : ''}${m.vuln ? ` ${m.vuln} Vuln` : ''}`;
    case 'poison': return `POISON ${m.poison}`;
    case 'heal': return `HEAL ${m.heal}`;
    default: return m.label;
  }
}

export function startCombat(nodeType, row) {
  const r = G.run;
  let table;
  if (nodeType === 'boss') table = ENCOUNTERS.boss;
  else if (nodeType === 'elite') table = ENCOUNTERS.elite;
  else if (row <= 3) table = ENCOUNTERS.early;
  else if (row <= 8) table = ENCOUNTERS.mid;
  else table = ENCOUNTERS.late;
  const ids = r.rng.pick(table);
  beginCombat(ids, nodeType, row);
}

export function beginCombat(enemyIds, nodeType, row) {
  const r = G.run;
  G.combat = {
    nodeType, row,
    enemies: enemyIds.map((id) => makeEnemy(id, row)),
    hand: [],
    drawPile: r.rng.shuffle(r.deck.map((c) => ({ ...c }))),
    discard: [],
    exhaustPile: [],
    energy: 0, maxEnergy: 3,
    turn: 0,
    playerBlock: hasRelic('captains-coat') ? 8 : 0,
    carryBlock: 0,
    str: hasRelic('eel-skin-gloves') ? 1 : 0,
    dex: 0,
    thorns: (hasRelic('barnacle-charm') ? 3 : 0) + (hasRelic('pressure-suit') ? 1 : 0),
    regen: 0,
    weak: 0, vuln: 0, poison: 0, burn: 0,
    powerEnergy: 0, powerDraw: 0,
    powersPlayed: [],
    log: [],
    hpAtStart: r.hp,
    cardsPlayed: 0,
    over: false,
  };
  for (const e of G.combat.enemies) {
    if (hasRelic('kraken-ink')) e.weak += 2;
    chooseIntent(e);
  }
  if (hasRelic('kraken-ink')) logCombat('Kraken Ink clouds the water: every foe starts Weak 2.');
  logCombat(nodeType === 'boss'
    ? 'The Drowned Captain rises from the flooded bridge.'
    : nodeType === 'elite'
      ? 'Something old and territorial blocks the deck.'
      : 'Shapes move in the green dark. Read their intents.');
  G.selectedCard = -1;
  G.targetCursor = 0;
  G.screen = 'combat';
  startPlayerTurn(true);
}

function logCombat(text) {
  if (!G.combat) return;
  G.combat.log.push(text);
  if (G.combat.log.length > 40) G.combat.log.shift();
}

export function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) { logCombat('Hand full — a card slips away.'); break; }
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = G.run.rng.shuffle(c.discard);
      c.discard = [];
      logCombat('Discard shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
    sound('draw');
  }
  checkFeats();
}

function startPlayerTurn(first = false) {
  const r = G.run;
  const c = G.combat;
  c.turn += 1;
  // Damage over time on the player ticks as the turn opens.
  if (c.poison > 0) {
    hurtPlayer(c.poison, 'Poison');
    c.poison = Math.max(0, c.poison - 1);
    if (c.over) return;
  }
  if (c.burn > 0) {
    hurtPlayer(c.burn, 'Burn');
    c.burn = Math.max(0, c.burn - 2);
    if (c.over) return;
  }
  if (c.regen > 0) healPlayer(c.regen);
  c.playerBlock = first ? c.playerBlock : c.carryBlock;
  c.carryBlock = 0;
  c.maxEnergy = 3 + c.powerEnergy;
  c.energy = c.maxEnergy + (first && hasRelic('spare-tank') ? 1 : 0);
  const draw = 5 + c.powerDraw + (hasRelic('pressure-gauge') ? 1 : 0)
    + (first && hasRelic('diving-bell') ? 2 : 0);
  drawCards(draw);
  logCombat(`— Turn ${c.turn}: draw ${draw}, Energy ${c.energy}.`);
  G.selectedCard = -1;
}

function healPlayer(n) {
  const r = G.run;
  const before = r.hp;
  r.hp = Math.min(r.maxHp, r.hp + n);
  if (r.hp > before) { logCombat(`You heal ${r.hp - before} HP.`); sound('heal'); }
}

function hurtPlayer(raw, source) {
  const r = G.run;
  const c = G.combat;
  let dmg = raw;
  if (c && c.playerBlock > 0) {
    const absorbed = Math.min(c.playerBlock, dmg);
    c.playerBlock -= absorbed;
    dmg -= absorbed;
    if (absorbed > 0) logCombat(`Block absorbs ${absorbed}.`);
  }
  if (dmg > 0) {
    r.hp -= dmg;
    logCombat(`${source} hits you for ${dmg}.`);
    sound('hurt');
  }
  if (r.hp <= 0) {
    if (hasRelic('whalebone-rib') && !r.whaleboneUsed) {
      r.whaleboneUsed = true;
      r.hp = 10;
      toast('Whalebone Rib: you refuse to drown (10 HP).');
      logCombat('The Whalebone Rib holds. You surface at 10 HP.');
      sound('relic');
    } else {
      r.hp = 0;
      loseRun();
    }
  }
}

function damageEnemy(enemy, raw, source) {
  const c = G.combat;
  let dmg = raw;
  if (enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed;
    dmg -= absorbed;
  }
  enemy.hp -= dmg;
  enemy.flash = Date.now();
  logCombat(`${source} hits ${enemy.name} for ${dmg}${enemy.block > 0 ? ' (blocked)' : ''}.`);
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    G.run.kills += 1;
    if (enemy.kind === 'elite') G.run.eliteKills += 1;
    if (enemy.kind === 'boss') G.run.bossKills += 1;
    logCombat(`${enemy.name} goes down.`);
    sound('enemyDie');
    checkFeats();
  }
}

function applyToEnemy(enemy, fx, cardLabel) {
  const c = G.combat;
  if (fx.blockdmg && !enemy.dead) {
    let dmg = c.playerBlock + c.str;
    if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
    damageEnemy(enemy, Math.max(0, dmg), cardLabel);
    sound(dmg >= 14 ? 'heavyAttack' : 'attack');
  }
  if (fx.doublePoison && !enemy.dead) {
    enemy.poison = enemy.poison * 2 + 2;
    logCombat(`${enemy.name}'s Poison blooms to ${enemy.poison}.`);
    sound('poison');
    checkFeats();
  }
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let i = 0; i < hits && !enemy.dead; i++) {
      let dmg = fx.dmg + c.str;
      if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
      if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
      damageEnemy(enemy, Math.max(0, dmg), cardLabel);
      sound(fx.dmg >= 14 ? 'heavyAttack' : 'attack');
    }
  }
  if (enemy.dead) return;
  if (fx.poison) {
    enemy.poison += fx.poison + (hasRelic('venom-sac') ? 2 : 0);
    logCombat(`${enemy.name} gains ${fx.poison} Poison (now ${enemy.poison}).`);
    sound('poison');
  }
  if (fx.burn) { enemy.burn += fx.burn; logCombat(`${enemy.name} gains ${fx.burn} Burn.`); sound('burn'); }
  if (fx.weak) { enemy.weak += fx.weak; logCombat(`${enemy.name} is Weak ${enemy.weak}.`); }
  if (fx.vuln) { enemy.vuln += fx.vuln; logCombat(`${enemy.name} is Vulnerable ${enemy.vuln}.`); }
  checkFeats();
}

export function livingEnemies() {
  return G.combat ? G.combat.enemies.filter((e) => !e.dead) : [];
}

export function playCard(handIndex, targetIndex = 0) {
  const r = G.run;
  const c = G.combat;
  if (!c || c.over) return false;
  const inst = c.hand[handIndex];
  if (!inst) return false;
  const fx = cardFx(inst);
  const cost = cardCost(inst);
  if (cost > c.energy) {
    toast(`Not enough Energy (${cost} needed, ${c.energy} left).`);
    sound('denied');
    return false;
  }
  const alive = livingEnemies();
  let target = null;
  if (needsTarget(inst)) {
    target = alive[targetIndex] || alive[0];
    if (!target) return false;
  }
  c.energy -= cost;
  c.hand.splice(handIndex, 1);
  c.cardsPlayed += 1;
  G.selectedCard = -1;
  const label = cardName(inst);
  logCombat(`You play ${label} (${cost} Energy).`);
  sound('playCard');

  if (fx.block) {
    const gained = fx.block + c.dex;
    c.playerBlock += gained;
    logCombat(`You gain ${gained} Block.`);
    sound('block');
  }
  if (fx.str && fx.power !== 'str') { c.str += fx.str; logCombat(`Strength +${fx.str} (now ${c.str}).`); }
  if (fx.dex) { c.dex += fx.dex; logCombat(`Dexterity +${fx.dex} (now ${c.dex}).`); }
  if (fx.thorns && fx.power !== 'thorns') { c.thorns += fx.thorns; logCombat(`Thorns +${fx.thorns}.`); }
  if (fx.heal) healPlayer(fx.heal);
  if (fx.gold) { r.gold += fx.gold; logCombat(`Salvaged ${fx.gold} gold.`); sound('gold'); checkFeats(); }
  if (fx.power) {
    c.powersPlayed.push(label);
    if (fx.power === 'energy') { c.powerEnergy += fx.energy; logCombat('Brass Lung: +1 Energy every turn.'); }
    if (fx.power === 'draw') { c.powerDraw += fx.draw; logCombat('Winch Master: draw +1 every turn.'); }
    if (fx.power === 'str') { c.str += fx.str; logCombat(`Strength +${fx.str} (now ${c.str}).`); }
    if (fx.power === 'thorns') { c.thorns += fx.thorns; logCombat(`Thorns +${fx.thorns} (now ${c.thorns}).`); }
    if (fx.power === 'regen') { c.regen += fx.regen; logCombat(`Regen +${fx.regen} HP a turn.`); }
    sound('relic');
  } else {
    if (fx.energy) { c.energy += fx.energy; logCombat(`Energy +${fx.energy} (now ${c.energy}).`); }
    if (fx.draw) drawCards(fx.draw);
  }
  if (fx.self) hurtPlayer(fx.self, label);

  if (fx.all) {
    for (const enemy of [...alive]) applyToEnemy(enemy, fx, label);
  } else if (target) {
    applyToEnemy(target, fx, label);
  }

  if (fx.exhaust || cardDef(inst).type === 'power') c.exhaustPile.push(inst);
  else c.discard.push(inst);

  if (!c.over && livingEnemies().length === 0) winCombat();
  return true;
}

export function usePotion(index) {
  const r = G.run;
  const c = G.combat;
  if (!c || c.over) return false;
  const id = r.potions[index];
  if (!id) return false;
  const def = POTION_BY_ID[id];
  r.potions.splice(index, 1);
  logCombat(`You drink ${def.name}.`);
  sound('potion');
  const fx = def.fx;
  if (fx.heal) healPlayer(fx.heal);
  if (fx.draw) drawCards(fx.draw);
  if (fx.energy) { c.energy += fx.energy; logCombat(`Energy +${fx.energy}.`); }
  if (fx.block) { c.playerBlock += fx.block; logCombat(`Block +${fx.block}.`); }
  if (fx.str) { c.str += fx.str; logCombat(`Strength +${fx.str}.`); }
  if (fx.weak && fx.all) for (const e of livingEnemies()) { e.weak += fx.weak; logCombat(`${e.name} is Weak ${e.weak}.`); }
  if (fx.poison && fx.random) {
    const alive = livingEnemies();
    if (alive.length) applyToEnemy(r.rng.pick(alive), { poison: fx.poison }, def.name);
  }
  if (livingEnemies().length === 0 && !c.over) winCombat();
  return true;
}

export function endTurn() {
  const c = G.combat;
  if (!c || c.over) return;
  sound('endTurn');
  // Unplayed cards are discarded; Block mostly melts away.
  c.discard.push(...c.hand);
  c.hand = [];
  c.carryBlock = hasRelic('ballast-stone') ? Math.floor(c.playerBlock / 2) : 0;
  if (c.weak > 0) c.weak -= 1;
  G.selectedCard = -1;
  enemyPhase();
  if (c.over) return;
  if (c.vuln > 0) c.vuln -= 1;
  startPlayerTurn();
}

function enemyPhase() {
  const r = G.run;
  const c = G.combat;
  logCombat('— Enemies act on their intents.');
  for (const enemy of c.enemies) {
    if (enemy.dead || c.over) continue;
    if (enemy.poison > 0) {
      damageEnemy(enemy, enemy.poison, 'Poison');
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.dead) continue;
    }
    if (enemy.burn > 0) {
      damageEnemy(enemy, enemy.burn, 'Burn');
      enemy.burn = Math.max(0, enemy.burn - 2);
      if (enemy.dead) continue;
    }
    enemy.block = 0;
    const m = enemy.intent;
    enemy.lastMove = m.kind;
    if (m.kind === 'attack') {
      const hits = m.hits || 1;
      for (let i = 0; i < hits && !c.over; i++) {
        let dmg = Math.floor((m.dmg + enemy.str) * enemy.dmgScale);
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
        logCombat(`${enemy.name} uses ${m.label}.`);
        hurtPlayer(Math.max(0, dmg), enemy.name);
        if (c.thorns > 0 && !enemy.dead) damageEnemy(enemy, c.thorns, 'Thorns');
      }
      if (m.burn) { c.burn += m.burn; logCombat(`You gain ${m.burn} Burn.`); }
    } else if (m.kind === 'charge') {
      enemy.charging = m.dmg;
      enemy.chargeLabel = m.label;
      logCombat(`${enemy.name} is charging ${m.label} — brace or finish it!`);
      sound('charge');
    } else if (m.kind === 'block') {
      enemy.block += m.block;
      logCombat(`${enemy.name} gains ${m.block} Block (${m.label}).`);
      sound('block');
    } else if (m.kind === 'buff') {
      enemy.str += m.str;
      logCombat(`${enemy.name} gains ${m.str} Strength (${m.label}).`);
    } else if (m.kind === 'debuff') {
      if (m.weak) { c.weak += m.weak; logCombat(`You are Weak ${c.weak}.`); }
      if (m.vuln) { c.vuln += m.vuln; logCombat(`You are Vulnerable ${c.vuln}.`); }
    } else if (m.kind === 'poison') {
      c.poison += m.poison;
      logCombat(`You gain ${m.poison} Poison.`);
      sound('poison');
    } else if (m.kind === 'heal') {
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + m.heal);
      logCombat(`${enemy.name} heals ${m.heal}.`);
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (!enemy.dead) chooseIntent(enemy);
  }
  if (!c.over && livingEnemies().length === 0) winCombat();
}

function winCombat() {
  const r = G.run;
  const c = G.combat;
  c.over = true;
  sound('victory');
  if (r.hp >= c.hpAtStart) unlockFeat('untouched');
  if (hasRelic('galley-key')) healPlayer(6);
  const base = c.nodeType === 'boss' ? 180 : c.nodeType === 'elite' ? 95 : r.rng.range(22, 42);
  let gold = Math.round(base * (hasRelic('salvage-ledger') ? 1.25 : 1));
  if ((c.nodeType === 'elite' || c.nodeType === 'boss') && hasRelic('lucky-doubloon')) gold += 60;
  r.gold += gold;
  const potionId = r.rng.chance(0.35) ? r.rng.pick(POTIONS).id : null;
  const cardCount = hasRelic('brass-compass') ? 4 : 3;
  const bonusRare = c.nodeType === 'elite' ? 14 : c.nodeType === 'boss' ? 30 : 0;
  G.reward = {
    nodeType: c.nodeType,
    gold,
    potionId,
    potionTaken: false,
    cards: draftChoices(r.rng, cardCount, bonusRare),
    cardTaken: false,
    relics: (c.nodeType === 'elite' || c.nodeType === 'boss') ? randomRelicChoices(r.rng, 3) : [],
    relicTaken: false,
  };
  checkFeats();
  G.screen = 'reward';
}

export function takeRewardCard(id) {
  const r = G.run;
  if (!G.reward || G.reward.cardTaken) return false;
  r.deck.push(makeCard(id));
  r.cardsDrafted += 1;
  G.reward.cardTaken = true;
  toast(`Drafted ${CARD_BY_ID[id].name} into your deck (${r.deck.length} cards).`);
  sound('playCard');
  checkFeats();
  return true;
}

export function takeRewardRelic(id) {
  if (!G.reward || G.reward.relicTaken) return false;
  G.reward.relicTaken = true;
  return gainRelic(id);
}

export function takeRewardPotion() {
  if (!G.reward || !G.reward.potionId || G.reward.potionTaken) return false;
  if (gainPotion(G.reward.potionId)) {
    G.reward.potionTaken = true;
    sound('potion');
    return true;
  }
  toast('Potion belt full (3). Drink one in combat first.');
  sound('denied');
  return false;
}

export function finishReward() {
  const wasBoss = G.reward && G.reward.nodeType === 'boss';
  G.reward = null;
  G.combat = null;
  if (wasBoss) {
    G.meta.wins += 1;
    if (G.difficulty === 'abyssal') unlockFeat('abyssal');
    G.meta.bestScore = Math.max(G.meta.bestScore, score());
    G.meta.deepestAct = Math.max(G.meta.deepestAct, G.run.act);
    recordRun('Captain felled');
    saveMeta();
    G.screen = 'win';
    sound('victory');
  } else {
    backToMap();
  }
}

export function endlessAscent() {
  const r = G.run;
  r.act += 1;
  r.hp = Math.min(r.maxHp, r.hp + Math.round(r.maxHp * 0.35));
  r.map = genMap(r.rng);
  r.pos = null;
  G.meta.deepestAct = Math.max(G.meta.deepestAct, r.act);
  saveMeta();
  checkFeats();
  toast(`Act ${r.act}: ${actName(r.act)}. Foes scale up.`);
  backToMap();
}

function loseRun() {
  const c = G.combat;
  if (c) c.over = true;
  G.meta.bestScore = Math.max(G.meta.bestScore, score());
  G.meta.deepestAct = Math.max(G.meta.deepestAct, G.run.act);
  recordRun('Lost to the deep');
  saveMeta();
  G.screen = 'lose';
  sound('defeat');
}

export function score() {
  const r = G.run;
  if (!r) return 0;
  return r.roomsVisited * 50 + r.kills * 40 + r.eliteKills * 200
    + r.bossKills * 1000 + r.gold + r.deck.length * 10
    + r.relics.length * 75 + (r.act - 1) * 600
    + (hasRelic('captains-log') ? r.roomsVisited * 25 : 0);
}

export function runSummary() {
  const r = G.run;
  if (!r) return null;
  return {
    score: score(),
    act: r.act,
    rooms: r.roomsVisited,
    kills: r.kills,
    elites: r.eliteKills,
    deckSize: r.deck.length,
    relics: r.relics.length,
    gold: r.gold,
    seed: r.seed,
    difficulty: r.diff.name,
    minutes: Math.max(1, Math.round((Date.now() - r.startedAt) / 60000)),
  };
}

// ---------- rest ----------

export function restHealAmount() {
  const r = G.run;
  const base = Math.round(r.maxHp * 0.3);
  return hasRelic('tide-chart') ? Math.round(base * 1.5) : base;
}

export function doRestHeal() {
  const r = G.run;
  r.hp = Math.min(r.maxHp, r.hp + restHealAmount());
  toast(`You rest in the dry dark. HP ${r.hp}/${r.maxHp}.`);
  sound('heal');
  backToMap();
}

export function doRestUpgrade(uid) {
  const inst = G.run.deck.find((c) => c.uid === uid);
  if (!inst || inst.up) return false;
  inst.up = true;
  toast(`Upgraded ${cardName(inst)}.`);
  sound('upgrade');
  backToMap();
  return true;
}

export function leaveRoom() {
  backToMap();
}

// ---------- shop ----------

function shopPrice(base) {
  let price = base;
  if (hasRelic('tide-chart')) price *= 0.8;
  if (hasRelic('golden-keyring')) price *= 0.85;
  return Math.round(price);
}

export function openShop() {
  const r = G.run;
  const cardIds = draftChoices(r.rng, 5, 6);
  G.shop = {
    cards: cardIds.map((id) => ({
      id, price: shopPrice(Math.round(RARITY_PRICE[CARD_BY_ID[id].rarity] * r.rng.range(90, 115) / 100)),
      sold: false,
    })),
    relics: randomRelicChoices(r.rng, 2).map((id) => ({
      id, price: shopPrice(RELIC_BY_ID[id].price), sold: false,
    })),
    potions: r.rng.shuffle(POTIONS).slice(0, 2).map((p) => ({
      id: p.id, price: shopPrice(p.price), sold: false,
    })),
    removePrice: shopPrice(75),
    removed: false,
    removeMode: false,
  };
  G.screen = 'shop';
}

function spendGold(n) {
  const r = G.run;
  if (r.gold < n) {
    toast(`Not enough gold (${n} needed, ${r.gold} held).`);
    sound('denied');
    return false;
  }
  r.gold -= n;
  sound('gold');
  return true;
}

export function buyShopCard(index) {
  const item = G.shop.cards[index];
  if (!item || item.sold || !spendGold(item.price)) return false;
  item.sold = true;
  G.run.deck.push(makeCard(item.id));
  G.run.cardsDrafted += 1;
  toast(`Bought ${CARD_BY_ID[item.id].name}. Deck: ${G.run.deck.length} cards.`);
  checkFeats();
  return true;
}

export function buyShopRelic(index) {
  const item = G.shop.relics[index];
  if (!item || item.sold || !spendGold(item.price)) return false;
  item.sold = true;
  gainRelic(item.id);
  return true;
}

export function buyShopPotion(index) {
  const item = G.shop.potions[index];
  if (!item || item.sold) return false;
  if (G.run.potions.length >= 3) {
    toast('Potion belt full (3).');
    sound('denied');
    return false;
  }
  if (!spendGold(item.price)) return false;
  item.sold = true;
  gainPotion(item.id);
  return true;
}

export function removeDeckCard(uid) {
  const r = G.run;
  if (!G.shop || G.shop.removed) return false;
  const idx = r.deck.findIndex((c) => c.uid === uid);
  if (idx < 0 || r.deck.length <= 5) {
    toast('Your deck is already lean (minimum 5 cards).');
    sound('denied');
    return false;
  }
  if (!spendGold(G.shop.removePrice)) return false;
  const [gone] = r.deck.splice(idx, 1);
  G.shop.removed = true;
  G.shop.removeMode = false;
  toast(`Scuttled ${cardName(gone)} from your deck.`);
  return true;
}

// ---------- events ----------

export function chooseEvent(index) {
  const r = G.run;
  const ev = G.event;
  if (!ev || ev.resolved) return false;
  const choice = ev.def.choices[index];
  if (!choice) return false;
  const o = choice.outcome;
  if (o.gold && o.gold < 0 && r.gold < -o.gold) {
    toast(`You need ${-o.gold} gold for that.`);
    sound('denied');
    return false;
  }
  ev.resolved = choice.result;
  if (o.gold) { r.gold += o.gold; if (o.gold > 0) sound('gold'); }
  if (o.heal) { r.hp = Math.min(r.maxHp, r.hp + o.heal); sound('heal'); }
  if (o.maxHp) { r.maxHp += o.maxHp; r.hp += o.maxHp; }
  if (o.hurt) {
    r.hp -= o.hurt;
    sound('hurt');
    if (r.hp <= 0) {
      if (hasRelic('whalebone-rib') && !r.whaleboneUsed) {
        r.whaleboneUsed = true;
        r.hp = 10;
        toast('Whalebone Rib: you refuse to drown (10 HP).');
      } else {
        r.hp = 0;
        loseRun();
        return true;
      }
    }
  }
  if (o.card) {
    const id = rollCardId(r.rng, 10);
    r.deck.push(makeCard(id));
    r.cardsDrafted += 1;
    toast(`Gained ${CARD_BY_ID[id].name}. Deck: ${r.deck.length} cards.`);
  }
  if (o.relic) {
    const choices = randomRelicChoices(r.rng, 1);
    if (choices.length) gainRelic(choices[0]);
    else { r.gold += 60; toast('No relics left to find: +60 gold instead.'); }
  }
  if (o.potion) {
    if (!gainPotion(r.rng.pick(POTIONS).id)) { r.gold += 30; toast('Potion belt full: +30 gold instead.'); }
  }
  if (o.upgrade) {
    const candidates = r.deck.filter((c) => !c.up);
    if (candidates.length) {
      const inst = r.rng.pick(candidates);
      inst.up = true;
      toast(`Upgraded ${cardName(inst)}.`);
    }
  }
  if (o.remove) {
    const removable = r.deck.filter((c) => CARD_BY_ID[c.id].rarity === 'starter');
    const pool = removable.length ? removable : r.deck;
    if (r.deck.length > 5) {
      const inst = r.rng.pick(pool);
      r.deck = r.deck.filter((c) => c.uid !== inst.uid);
      toast(`Scuttled ${cardName(inst)} from your deck.`);
    }
  }
  checkFeats();
  if (hasRelic('siren-conch') && G.screen !== 'lose') {
    r.hp = Math.min(r.maxHp, r.hp + 6);
    toast('Siren Conch: the song mends you (+6 HP).');
  }
  if (o.fight) {
    ev.pendingFight = true;
  }
  return true;
}

export function finishEvent() {
  const ev = G.event;
  if (ev && ev.pendingFight) {
    G.event = null;
    startCombat('combat', Math.max(4, currentRow()));
    return;
  }
  backToMap();
}

export function abandonRun() {
  G.run = null;
  G.combat = null;
  G.reward = null;
  G.shop = null;
  G.event = null;
  G.screen = 'title';
}
