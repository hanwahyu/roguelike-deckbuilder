// BALLAST entry point: input (mouse + keyboard), screen wiring, and the
// screenshot staging scenes (?shot=cover|map|title|reward) which set up real
// game state deterministically — a mid-run elite fight, a half-climbed map and
// a draft reward — so screenshots show the game at its peak, not its first turn.

import {
  G, newRun, enterNode, playCard, endTurn, usePotion, needsTarget, livingEnemies,
  takeRewardCard, takeRewardRelic, takeRewardPotion, finishReward, doRestHeal,
  doRestUpgrade, buyShopCard, buyShopRelic, buyShopPotion, removeDeckCard,
  chooseEvent, finishEvent, leaveRoom, endlessAscent, abandonRun, makeCard,
  beginCombat, availableNodes,
} from './engine.js';
import { render, uiState } from './ui.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { dailySeed } from './rng.js';

function drainSfx() {
  for (const name of G.sfxQueue) if (sfx[name]) sfx[name]();
  G.sfxQueue = [];
}

function update() {
  render();
  drainSfx();
}

function selectOrPlayCard(index) {
  const c = G.combat;
  if (!c || !c.hand[index]) return;
  const inst = c.hand[index];
  if (needsTarget(inst)) {
    G.selectedCard = G.selectedCard === index ? -1 : index;
    G.targetCursor = 0;
    sfx.click();
    update();
  } else {
    playCard(index, 0);
    update();
  }
}

const actions = {
  start() {
    const input = document.getElementById('seed-input');
    uiState.seedInput = input ? input.value : uiState.seedInput;
    newRun(uiState.difficulty, uiState.seedInput);
    sfx.mapStep();
    update();
  },
  daily() {
    uiState.seedInput = dailySeed();
    newRun(uiState.difficulty, uiState.seedInput);
    sfx.mapStep();
    update();
  },
  difficulty(arg) {
    uiState.difficulty = arg;
    const input = document.getElementById('seed-input');
    if (input) uiState.seedInput = input.value;
    sfx.click();
    update();
  },
  node(arg) { enterNode(Number(arg)); update(); },
  card(arg) { selectOrPlayCard(Number(arg)); },
  enemy(arg) {
    const c = G.combat;
    if (!c || G.selectedCard < 0) return;
    playCard(G.selectedCard, Number(arg));
    update();
  },
  'end-turn'() { endTurn(); update(); },
  potion(arg) { usePotion(Number(arg)); update(); },
  'reward-card'(arg) { takeRewardCard(arg); update(); },
  'reward-relic'(arg) { takeRewardRelic(arg); update(); },
  'reward-potion'() { takeRewardPotion(); update(); },
  'reward-skip'() { finishReward(); update(); },
  'rest-heal'() { doRestHeal(); update(); },
  'rest-forge'() { G.restMode = 'upgrade'; sfx.click(); update(); },
  'rest-back'() { G.restMode = null; update(); },
  'rest-upgrade'(arg) { doRestUpgrade(Number(arg)); update(); },
  'buy-card'(arg) { buyShopCard(Number(arg)); update(); },
  'buy-relic'(arg) { buyShopRelic(Number(arg)); update(); },
  'buy-potion'(arg) { buyShopPotion(Number(arg)); update(); },
  'shop-remove'() { G.shop.removeMode = true; sfx.click(); update(); },
  'shop-back'() { G.shop.removeMode = false; update(); },
  'remove-card'(arg) { removeDeckCard(Number(arg)); update(); },
  leave() { leaveRoom(); update(); },
  'event-choice'(arg) { chooseEvent(Number(arg)); update(); },
  'event-leave'() { finishEvent(); update(); },
  endless() { endlessAscent(); update(); },
  abandon() { abandonRun(); update(); },
  deck() { uiState.showDeck = !uiState.showDeck; sfx.click(); update(); },
  'close-deck'() { uiState.showDeck = false; update(); },
  help() { uiState.showHelp = !uiState.showHelp; sfx.click(); update(); },
  'close-help'() { uiState.showHelp = false; update(); },
  mute() {
    setMuted(!isMuted());
    G.toasts.push(isMuted() ? 'Sound off' : 'Sound on');
    update();
  },
};

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  // Clicks inside an overlay panel should not close it via the backdrop action.
  if ((action === 'close-deck' || action === 'close-help')
      && event.target.closest('[data-stop]')) return;
  if (actions[action]) {
    event.preventDefault();
    actions[action](el.dataset.arg);
  }
});

document.addEventListener('keydown', (event) => {
  const tag = event.target && event.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') {
    if (event.key === 'Enter') actions.start();
    return;
  }
  const key = event.key;
  if (key === 'h' || key === 'H') { actions.help(); return; }
  if (key === 'm' || key === 'M') { actions.mute(); return; }
  if (key === 'd' || key === 'D') {
    if (G.run) actions.deck();
    return;
  }
  if (key === 'Escape') {
    if (uiState.showDeck) { uiState.showDeck = false; update(); }
    else if (uiState.showHelp) { uiState.showHelp = false; update(); }
    else if (G.selectedCard >= 0) { G.selectedCard = -1; update(); }
    return;
  }
  if (G.screen === 'title' && key === 'Enter') { actions.start(); return; }
  if (G.screen !== 'combat' || !G.combat) return;
  if (key >= '1' && key <= '9') {
    const index = Number(key) - 1;
    if (G.combat.hand[index]) selectOrPlayCard(index);
  } else if (key === ' ' || key === 'e' || key === 'E') {
    event.preventDefault();
    endTurn();
    update();
  } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
    const alive = livingEnemies();
    if (!alive.length) return;
    const delta = key === 'ArrowRight' ? 1 : -1;
    G.targetCursor = (G.targetCursor + delta + alive.length) % alive.length;
    sfx.click();
    update();
  } else if (key === 'Enter') {
    if (G.selectedCard >= 0) {
      playCard(G.selectedCard, G.targetCursor);
      update();
    }
  }
});

// ---------- screenshot staging (real state, fixed seed) ----------

function stagedRun() {
  newRun('standard', 'ballast-cover');
  const r = G.run;
  r.hp = 47;
  r.gold = 214;
  r.roomsVisited = 9;
  r.kills = 14;
  r.eliteKills = 1;
  r.cardsDrafted = 7;
  for (const id of ['harpoon-volley', 'brine-bomb', 'chart-current', 'toxin-vial',
    'iron-hull', 'boarding-axe', 'pressure-adaptation']) {
    r.deck.push(makeCard(id));
  }
  r.deck[0].up = true;
  r.deck[5].up = true;
  r.relics = ['brass-compass', 'captains-coat', 'eel-skin-gloves', 'salvage-ledger'];
  r.potions = ['air-canister', 'grog-tonic'];
  return r;
}

function stageCover() {
  stagedRun();
  beginCombat(['widow-of-the-deep', 'gulper-eel'], 'elite', 8);
  const c = G.combat;
  c.turn = 4;
  c.energy = 3;
  c.maxEnergy = 3;
  c.playerBlock = 11;
  c.str = 2;
  c.thorns = 3;
  c.hand = [
    makeCard('harpoon-volley', true),
    makeCard('iron-hull'),
    makeCard('brine-bomb'),
    makeCard('chart-current'),
    makeCard('plated-suit', true),
    makeCard('toxin-vial'),
  ];
  c.drawPile = c.drawPile.slice(0, 8);
  c.discard = [makeCard('bulkhead'), makeCard('net-cast'), makeCard('harpoon-jab'),
    makeCard('deep-breath'), makeCard('bulkhead'), makeCard('pressure-adaptation')];
  c.exhaustPile = [makeCard('signal-flare')];
  c.powersPlayed = ['Pressure Adaptation'];
  const [widow, eel] = c.enemies;
  widow.hp = 41;
  widow.poison = 9;
  widow.vuln = 2;
  widow.intent = { kind: 'attack', dmg: 9, hits: 2, label: 'Veil Strikes' };
  eel.hp = 13;
  eel.weak = 1;
  eel.block = 4;
  eel.intent = { kind: 'poison', poison: 2, label: 'Slime Spit' };
  c.log = [
    'Something old and territorial blocks the deck.',
    'You play Pressure Adaptation (1 Energy).',
    'Strength +2 (now 2).',
    'You play Toxin Vial (1 Energy).',
    'Widow of the Deep gains 6 Poison (now 9).',
    'Widow of the Deep uses Veil Strikes.',
    'Block absorbs 9.',
    '— Turn 4: draw 5, Energy 3.',
    'Poison hits Widow of the Deep for 9.',
  ];
  G.toasts = [];
}

function stageMap() {
  const r = stagedRun();
  // Walk a real path down the generated map so visited rooms and the open
  // choices ahead are exactly what a player would see mid-climb.
  let node = r.map.byRow[0][1] || r.map.byRow[0][0];
  for (let step = 0; step < 8 && node; step++) {
    node.visited = true;
    r.pos = node.id;
    const nextId = node.edges[0]; // nearest room up: a coherent climbed path
    node = r.map.nodes.find((n) => n.id === nextId);
  }
  G.screen = 'map';
  G.toasts = [];
}

function stageReward() {
  stagedRun();
  G.combat = null;
  G.reward = {
    nodeType: 'elite',
    gold: 119,
    potionId: 'serum-draught',
    potionTaken: false,
    cards: ['leviathan-harpoon', 'maelstrom', 'brass-lung', 'captains-orders'],
    cardTaken: false,
    relics: ['pressure-gauge', 'ballast-stone', 'whalebone-rib'],
    relicTaken: false,
  };
  G.screen = 'reward';
  G.toasts = [];
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') stageCover();
else if (shot === 'map') stageMap();
else if (shot === 'reward') stageReward();

// Exposed for automated play-testing; harmless in normal play.
window.__ballast = { G, newRun, enterNode, playCard, endTurn, availableNodes };

update();
