// BALLAST card pool: 72 distinct cards in four salvage archetypes — Pressure
// (Block that hits back), Venom (Poison/Burn stacking), Winch (draw/Energy
// engines) and Ledger (gold-fuelled greed). Effects are plain data; engine.js
// interprets every key, and describeCard() in engine.js turns the same data
// into the rules text printed on the card face, so text and behaviour can
// never drift apart.
// Effect keys: dmg, hits, block, draw, energy, poison, burn, weak, vuln, str, dex,
// heal, thorns, regen, self (HP you pay), gold, all (hits every enemy), exhaust,
// blockdmg (damage equal to your current Block), doublePoison (double a foe's
// Poison, +2), power (a lasting combat effect: 'energy' | 'draw' | 'thorns' |
// 'regen' | 'str').

export const CARDS = [
  // ---- starter cards (in the opening deck) ----
  {
    id: 'harpoon-jab', name: 'Harpoon Jab', cost: 1, type: 'attack', rarity: 'starter',
    icon: 'harpoon', hue: 199, fx: { dmg: 6 }, up: { dmg: 9 },
    flavour: 'Short, honest, barbed.',
  },
  {
    id: 'bulkhead', name: 'Bulkhead', cost: 1, type: 'defend', rarity: 'starter',
    icon: 'shield', hue: 210, fx: { block: 5 }, up: { block: 8 },
    flavour: 'Steel between you and the teeth.',
  },
  {
    id: 'net-cast', name: 'Net Cast', cost: 1, type: 'skill', rarity: 'starter',
    icon: 'net', hue: 160, fx: { weak: 2, vuln: 1 }, up: { weak: 3, vuln: 2 },
    flavour: 'Rope remembers every knot.',
  },
  {
    id: 'deep-breath', name: 'Deep Breath', cost: 0, type: 'skill', rarity: 'starter',
    icon: 'bubble', hue: 190, fx: { energy: 1, draw: 1, exhaust: true },
    up: { energy: 1, draw: 2, exhaust: true },
    flavour: 'One lungful, spent well.',
  },

  // ---- common attacks ----
  {
    id: 'rusty-cutlass', name: 'Rusty Cutlass', cost: 1, type: 'attack', rarity: 'common',
    icon: 'blade', hue: 24, fx: { dmg: 9 }, up: { dmg: 13 },
    flavour: 'The edge is gone. The weight is not.',
  },
  {
    id: 'double-hook', name: 'Double Hook', cost: 1, type: 'attack', rarity: 'common',
    icon: 'hook', hue: 36, fx: { dmg: 4, hits: 2 }, up: { dmg: 6, hits: 2 },
    flavour: 'Once for the catch, once for luck.',
  },
  {
    id: 'anchor-drop', name: 'Anchor Drop', cost: 2, type: 'attack', rarity: 'common',
    icon: 'anchor', hue: 222, fx: { dmg: 15 }, up: { dmg: 21 },
    flavour: 'Gravity does the paperwork.',
  },
  {
    id: 'eel-lash', name: 'Eel Lash', cost: 1, type: 'attack', rarity: 'common',
    icon: 'eel', hue: 130, fx: { dmg: 7, weak: 1 }, up: { dmg: 10, weak: 2 },
    flavour: 'It objects. Loudly, through you.',
  },
  {
    id: 'pressure-jet', name: 'Pressure Jet', cost: 1, type: 'attack', rarity: 'common',
    icon: 'jet', hue: 186, fx: { dmg: 5, all: true }, up: { dmg: 8, all: true },
    flavour: 'The whole room takes a step back.',
  },
  {
    id: 'gaff-hook', name: 'Gaff Hook', cost: 1, type: 'attack', rarity: 'common',
    icon: 'hook', hue: 8, fx: { dmg: 8, vuln: 1 }, up: { dmg: 11, vuln: 2 },
    flavour: 'Open them up for the next one.',
  },
  {
    id: 'coral-knife', name: 'Coral Knife', cost: 1, type: 'attack', rarity: 'common',
    icon: 'coral', hue: 340, fx: { dmg: 6, poison: 3 }, up: { dmg: 8, poison: 5 },
    flavour: 'Pretty. Then it itches. Then worse.',
  },
  {
    id: 'steam-vent', name: 'Steam Vent', cost: 1, type: 'attack', rarity: 'common',
    icon: 'steam', hue: 18, fx: { dmg: 4, burn: 4, all: true },
    up: { dmg: 6, burn: 6, all: true },
    flavour: 'The boiler room says hello.',
  },
  {
    id: 'wrecking-bar', name: 'Wrecking Bar', cost: 1, type: 'attack', rarity: 'common',
    icon: 'bar', hue: 44, fx: { dmg: 10, self: 2 }, up: { dmg: 15, self: 2 },
    flavour: 'Every door here opens eventually.',
  },
  {
    id: 'sounding-lead', name: 'Sounding Lead', cost: 1, type: 'attack', rarity: 'common',
    icon: 'weight', hue: 250, fx: { dmg: 7, draw: 1 }, up: { dmg: 10, draw: 1 },
    flavour: 'Depth measured in bruises.',
  },
  {
    id: 'tide-slam', name: 'Tide Slam', cost: 2, type: 'attack', rarity: 'common',
    icon: 'wave', hue: 205, fx: { dmg: 12, block: 6 }, up: { dmg: 16, block: 9 },
    flavour: 'The sea hits, then holds you up.',
  },

  // ---- common defends ----
  {
    id: 'plated-suit', name: 'Plated Suit', cost: 1, type: 'defend', rarity: 'common',
    icon: 'suit', hue: 215, fx: { block: 8 }, up: { block: 11 },
    flavour: 'Brass, canvas, stubbornness.',
  },
  {
    id: 'air-bladder', name: 'Air Bladder', cost: 1, type: 'defend', rarity: 'common',
    icon: 'bubble', hue: 175, fx: { block: 5, draw: 1 }, up: { block: 8, draw: 1 },
    flavour: 'Buoyancy is a kind of armour.',
  },
  {
    id: 'hull-patch', name: 'Hull Patch', cost: 1, type: 'defend', rarity: 'common',
    icon: 'patch', hue: 96, fx: { block: 7, heal: 2 }, up: { block: 10, heal: 3 },
    flavour: 'Tar, oakum, and a prayer.',
  },
  {
    id: 'kelp-wrap', name: 'Kelp Wrap', cost: 1, type: 'defend', rarity: 'common',
    icon: 'kelp', hue: 140, fx: { block: 4, thorns: 2 }, up: { block: 7, thorns: 3 },
    flavour: 'It bites back, politely.',
  },
  {
    id: 'brace', name: 'Brace for Impact', cost: 2, type: 'defend', rarity: 'common',
    icon: 'shield', hue: 230, fx: { block: 14 }, up: { block: 19 },
    flavour: 'Feet wide. Chin down. Wait.',
  },

  // ---- common skills ----
  {
    id: 'salvage-sense', name: 'Salvage Sense', cost: 1, type: 'skill', rarity: 'common',
    icon: 'compass', hue: 48, fx: { draw: 2 }, up: { draw: 3 },
    flavour: 'You can smell brass through steel.',
  },
  {
    id: 'oil-slick', name: 'Oil Slick', cost: 1, type: 'skill', rarity: 'common',
    icon: 'drop', hue: 265, fx: { weak: 2, all: true }, up: { weak: 3, all: true },
    flavour: 'Footing is a rumour now.',
  },
  {
    id: 'chum-bucket', name: 'Chum Bucket', cost: 1, type: 'skill', rarity: 'common',
    icon: 'bucket', hue: 356, fx: { vuln: 2, all: true }, up: { vuln: 3, all: true },
    flavour: 'Everything hungry looks elsewhere.',
  },
  {
    id: 'toxin-vial', name: 'Toxin Vial', cost: 1, type: 'skill', rarity: 'common',
    icon: 'vial', hue: 110, fx: { poison: 6 }, up: { poison: 9 },
    flavour: 'Label worn off. Contents certain.',
  },
  {
    id: 'signal-flare', name: 'Signal Flare', cost: 0, type: 'skill', rarity: 'common',
    icon: 'flare', hue: 28, fx: { burn: 5, exhaust: true }, up: { burn: 8, exhaust: true },
    flavour: 'Help is not coming. Fire is.',
  },
  {
    id: 'mend-suit', name: 'Mend the Suit', cost: 1, type: 'skill', rarity: 'common',
    icon: 'needle', hue: 320, fx: { heal: 7, exhaust: true }, up: { heal: 11, exhaust: true },
    flavour: 'Stitch fast, breathe slow.',
  },
  {
    id: 'sonar-ping', name: 'Sonar Ping', cost: 0, type: 'skill', rarity: 'common',
    icon: 'sonar', hue: 195, fx: { draw: 1, vuln: 1, all: true, exhaust: true },
    up: { draw: 2, vuln: 1, all: true, exhaust: true },
    flavour: 'Now everyone knows where everyone is.',
  },
  {
    id: 'grapple-line', name: 'Grapple Line', cost: 1, type: 'attack', rarity: 'common',
    icon: 'rope', hue: 38, fx: { dmg: 5, draw: 1, energy: 1 },
    up: { dmg: 8, draw: 1, energy: 1 },
    flavour: 'Reel yourself into trouble.',
  },

  // ---- uncommon ----
  {
    id: 'rivet-gun', name: 'Rivet Gun', cost: 2, type: 'attack', rarity: 'uncommon',
    icon: 'rivet', hue: 200, fx: { dmg: 4, hits: 3 }, up: { dmg: 6, hits: 3 },
    flavour: 'Shipwrights built this place. You unbuild it.',
  },
  {
    id: 'harpoon-volley', name: 'Harpoon Volley', cost: 2, type: 'attack', rarity: 'uncommon',
    icon: 'harpoon', hue: 185, fx: { dmg: 7, hits: 2, vuln: 1 },
    up: { dmg: 9, hits: 2, vuln: 2 },
    flavour: 'Two lines, one argument.',
  },
  {
    id: 'brine-bomb', name: 'Brine Bomb', cost: 2, type: 'attack', rarity: 'uncommon',
    icon: 'bomb', hue: 150, fx: { dmg: 8, poison: 4, all: true },
    up: { dmg: 11, poison: 6, all: true },
    flavour: 'Salt, spite, and a short fuse.',
  },
  {
    id: 'counterweight', name: 'Counterweight', cost: 1, type: 'defend', rarity: 'uncommon',
    icon: 'weight', hue: 240, fx: { block: 6, str: 1 }, up: { block: 9, str: 1 },
    flavour: 'Heavy things make you stronger.',
  },
  {
    id: 'dry-dock', name: 'Dry Dock', cost: 2, type: 'defend', rarity: 'uncommon',
    icon: 'dock', hue: 90, fx: { block: 11, heal: 4 }, up: { block: 15, heal: 6 },
    flavour: 'A moment above the waterline.',
  },
  {
    id: 'second-wind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon',
    icon: 'wind', hue: 170, fx: { heal: 4, draw: 2, exhaust: true },
    up: { heal: 7, draw: 2, exhaust: true },
    flavour: 'The reserve tank nobody logged.',
  },
  {
    id: 'siphon-air', name: 'Siphon Air', cost: 1, type: 'skill', rarity: 'uncommon',
    icon: 'tank', hue: 205, fx: { energy: 2, exhaust: true },
    up: { energy: 3, exhaust: true },
    flavour: 'Borrowed breath, no questions asked.',
  },
  {
    id: 'chart-current', name: 'Chart the Current', cost: 1, type: 'skill', rarity: 'uncommon',
    icon: 'chart', hue: 55, fx: { draw: 2, energy: 1 }, up: { draw: 3, energy: 1 },
    flavour: 'The water already decided. Read it.',
  },
  {
    id: 'boarding-axe', name: 'Boarding Axe', cost: 2, type: 'attack', rarity: 'uncommon',
    icon: 'axe', hue: 12, fx: { dmg: 13, weak: 1 }, up: { dmg: 18, weak: 2 },
    flavour: 'For doors, masts, and disagreements.',
  },
  {
    id: 'pressure-adaptation', name: 'Pressure Adaptation', cost: 1, type: 'power', rarity: 'uncommon',
    icon: 'gauge', hue: 275, fx: { power: 'str', str: 2 }, up: { power: 'str', str: 3 },
    flavour: 'The deep squeezes. You push back.',
  },
  {
    id: 'barnacle-armour', name: 'Barnacle Armour', cost: 1, type: 'power', rarity: 'uncommon',
    icon: 'barnacle', hue: 70, fx: { power: 'thorns', thorns: 3 },
    up: { power: 'thorns', thorns: 5 },
    flavour: 'A living hull, worn proudly.',
  },
  {
    id: 'abyssal-heart', name: 'Abyssal Heart', cost: 2, type: 'power', rarity: 'uncommon',
    icon: 'heart', hue: 350, fx: { power: 'regen', regen: 3 },
    up: { power: 'regen', regen: 4 },
    flavour: 'It beats slower down here. Longer, too.',
  },

  // ---- rare ----
  {
    id: 'leviathan-harpoon', name: 'Leviathan Harpoon', cost: 3, type: 'attack', rarity: 'rare',
    icon: 'harpoon', hue: 355, fx: { dmg: 26, vuln: 2 }, up: { dmg: 34, vuln: 3 },
    flavour: 'Stamped: FOR THE BIG ONE.',
  },
  {
    id: 'maelstrom', name: 'Maelstrom', cost: 3, type: 'attack', rarity: 'rare',
    icon: 'vortex', hue: 215, fx: { dmg: 10, weak: 2, vuln: 1, all: true },
    up: { dmg: 14, weak: 2, vuln: 2, all: true },
    flavour: 'The whole deck learns to swim.',
  },
  {
    id: 'tidal-wave', name: 'Tidal Wave', cost: 3, type: 'attack', rarity: 'rare',
    icon: 'wave', hue: 198, fx: { dmg: 17, all: true }, up: { dmg: 23, all: true },
    flavour: 'The ocean, arriving all at once.',
  },
  {
    id: 'iron-hull', name: 'Iron Hull', cost: 2, type: 'defend', rarity: 'rare',
    icon: 'hull', hue: 225, fx: { block: 20 }, up: { block: 27 },
    flavour: 'You are the ship now.',
  },
  {
    id: 'captains-orders', name: "Captain's Orders", cost: 2, type: 'skill', rarity: 'rare',
    icon: 'orders', hue: 45, fx: { draw: 3, energy: 1, exhaust: true },
    up: { draw: 4, energy: 1, exhaust: true },
    flavour: 'Signed in a hand that drowned.',
  },
  {
    id: 'abyssal-serum', name: 'Abyssal Serum', cost: 2, type: 'skill', rarity: 'rare',
    icon: 'vial', hue: 290, fx: { str: 3, dex: 3, exhaust: true },
    up: { str: 4, dex: 4, exhaust: true },
    flavour: 'Do not ask what glows in it.',
  },
  {
    id: 'brass-lung', name: 'Brass Lung', cost: 2, type: 'power', rarity: 'rare',
    icon: 'lung', hue: 40, fx: { power: 'energy', energy: 1 },
    up: { power: 'energy', energy: 1, cost: 1 },
    flavour: 'It breathes so you can spend.',
  },
  {
    id: 'winch-master', name: 'Winch Master', cost: 2, type: 'power', rarity: 'rare',
    icon: 'winch', hue: 30, fx: { power: 'draw', draw: 1 },
    up: { power: 'draw', draw: 1, cost: 1 },
    flavour: 'Every turn, another crate surfaces.',
  },
  {
    id: 'golden-salvage', name: 'Golden Salvage', cost: 1, type: 'skill', rarity: 'rare',
    icon: 'gold', hue: 50, fx: { gold: 18, draw: 2, exhaust: true },
    up: { gold: 28, draw: 2, exhaust: true },
    flavour: 'Pried from a strongbox, mid-fight.',
  },

  // ---- archetype commons: Pressure / Venom / Winch / Ledger ----
  {
    id: 'barnacle-bite', name: 'Barnacle Bite', cost: 1, type: 'attack', rarity: 'common',
    icon: 'barnacle', hue: 84, fx: { dmg: 5, thorns: 2 }, up: { dmg: 7, thorns: 3 },
    flavour: 'The hull defends itself. So do you.',
  },
  {
    id: 'silt-screen', name: 'Silt Screen', cost: 1, type: 'defend', rarity: 'common',
    icon: 'wave', hue: 96, fx: { block: 6, weak: 1, all: true },
    up: { block: 9, weak: 1, all: true },
    flavour: 'Kick up the bottom. Vanish in it.',
  },
  {
    id: 'angler-lure', name: 'Angler Lure', cost: 1, type: 'skill', rarity: 'common',
    icon: 'flare', hue: 52, fx: { draw: 1, vuln: 2 }, up: { draw: 2, vuln: 2 },
    flavour: 'A pretty light. A honest trap.',
  },
  {
    id: 'gullwing-slash', name: 'Gullwing Slash', cost: 1, type: 'attack', rarity: 'common',
    icon: 'blade', hue: 204, fx: { dmg: 6, energy: 1 }, up: { dmg: 9, energy: 1 },
    flavour: 'Fast as the birds that followed her down.',
  },
  {
    id: 'kelp-snare', name: 'Kelp Snare', cost: 1, type: 'attack', rarity: 'common',
    icon: 'kelp', hue: 146, fx: { dmg: 3, weak: 2, vuln: 1 },
    up: { dmg: 5, weak: 2, vuln: 2 },
    flavour: 'The garden holds what it catches.',
  },
  {
    id: 'brine-spray', name: 'Brine Spray', cost: 1, type: 'attack', rarity: 'common',
    icon: 'drop', hue: 168, fx: { burn: 3, block: 4, all: true },
    up: { burn: 5, block: 6, all: true },
    flavour: 'Salt in every wound in the room.',
  },
  {
    id: 'salvage-hook', name: 'Salvage Hook', cost: 1, type: 'attack', rarity: 'common',
    icon: 'hook', hue: 42, fx: { dmg: 7, gold: 6 }, up: { dmg: 10, gold: 10 },
    flavour: 'Everything down here is worth something.',
  },
  {
    id: 'tidepool-tonic', name: 'Tidepool Tonic', cost: 0, type: 'skill', rarity: 'common',
    icon: 'vial', hue: 158, fx: { heal: 4, draw: 1, exhaust: true },
    up: { heal: 7, draw: 1, exhaust: true },
    flavour: 'Bottled where the deck still breathes.',
  },

  // ---- archetype uncommons ----
  {
    id: 'bulkhead-slam', name: 'Bulkhead Slam', cost: 1, type: 'attack', rarity: 'uncommon',
    icon: 'hull', hue: 218, fx: { blockdmg: true }, up: { blockdmg: true, block: 6 },
    flavour: 'Your armour, swung like a door.',
  },
  {
    id: 'venom-bloom', name: 'Venom Bloom', cost: 1, type: 'skill', rarity: 'uncommon',
    icon: 'coral', hue: 118, fx: { doublePoison: true }, up: { doublePoison: true, draw: 1 },
    flavour: 'It flowers where the poison already lives.',
  },
  {
    id: 'pressure-cooker', name: 'Pressure Cooker', cost: 2, type: 'attack', rarity: 'uncommon',
    icon: 'steam', hue: 22, fx: { burn: 6, draw: 1, all: true },
    up: { burn: 9, draw: 1, all: true },
    flavour: 'Sealed, heated, and entirely their problem.',
  },
  {
    id: 'ironclad-stance', name: 'Ironclad Stance', cost: 1, type: 'defend', rarity: 'uncommon',
    icon: 'suit', hue: 232, fx: { block: 10, dex: 1 }, up: { block: 14, dex: 1 },
    flavour: 'Plant your boots. Become architecture.',
  },
  {
    id: 'riptide', name: 'Riptide', cost: 2, type: 'attack', rarity: 'uncommon',
    icon: 'vortex', hue: 196, fx: { dmg: 9, hits: 2, weak: 1 },
    up: { dmg: 12, hits: 2, weak: 1 },
    flavour: 'It takes you out twice as fast.',
  },
  {
    id: 'deep-ledger', name: 'Deep Ledger', cost: 1, type: 'skill', rarity: 'uncommon',
    icon: 'ledger', hue: 56, fx: { draw: 2, gold: 10, exhaust: true },
    up: { draw: 3, gold: 16, exhaust: true },
    flavour: 'Every debt down here is itemised.',
  },
  {
    id: 'coral-aegis', name: 'Coral Aegis', cost: 1, type: 'defend', rarity: 'uncommon',
    icon: 'coral', hue: 334, fx: { block: 8, thorns: 3 }, up: { block: 11, thorns: 4 },
    flavour: 'A shield that grows toward the blow.',
  },
  {
    id: 'eel-conductor', name: 'Eel Conductor', cost: 2, type: 'attack', rarity: 'uncommon',
    icon: 'eel', hue: 126, fx: { dmg: 4, hits: 3, weak: 1 },
    up: { dmg: 6, hits: 3, weak: 1 },
    flavour: 'Three eels, one baton, no mercy.',
  },
  {
    id: 'second-anchor', name: 'Second Anchor', cost: 2, type: 'defend', rarity: 'uncommon',
    icon: 'anchor', hue: 244, fx: { block: 12, str: 1 }, up: { block: 16, str: 2 },
    flavour: 'One anchor holds the ship. Two hold you.',
  },

  // ---- archetype rares ----
  {
    id: 'leviathans-wake', name: "Leviathan's Wake", cost: 3, type: 'attack', rarity: 'rare',
    icon: 'wave', hue: 212, fx: { dmg: 14, vuln: 2, all: true },
    up: { dmg: 19, vuln: 2, all: true },
    flavour: 'Something vast just passed. The water remembers.',
  },
  {
    id: 'heart-of-the-boiler', name: 'Heart of the Boiler', cost: 2, type: 'power', rarity: 'rare',
    icon: 'heart', hue: 14, fx: { power: 'energy', energy: 1, heal: 6 },
    up: { power: 'energy', energy: 1, heal: 10, cost: 1 },
    flavour: 'It still beats. Now it beats for you.',
  },
  {
    id: 'captains-vault', name: "Captain's Vault", cost: 1, type: 'skill', rarity: 'rare',
    icon: 'gold', hue: 46, fx: { gold: 40, draw: 2, exhaust: true },
    up: { gold: 60, draw: 3, exhaust: true },
    flavour: 'The combination was his birthday. Of course it was.',
  },
  {
    id: 'abyssal-maw', name: 'Abyssal Maw', cost: 2, type: 'attack', rarity: 'rare',
    icon: 'bomb', hue: 262, fx: { dmg: 20, heal: 10 }, up: { dmg: 27, heal: 14 },
    flavour: 'Feed it, and it feeds you back.',
  },
  {
    id: 'storm-lantern', name: 'Storm Lantern', cost: 2, type: 'attack', rarity: 'rare',
    icon: 'flare', hue: 34, fx: { burn: 8, weak: 2, all: true },
    up: { burn: 11, weak: 2, all: true },
    flavour: 'Lit for ships that will never answer.',
  },
  {
    id: 'ballast-eternal', name: 'Ballast Eternal', cost: 2, type: 'defend', rarity: 'rare',
    icon: 'weight', hue: 256, fx: { block: 30, exhaust: true },
    up: { block: 40, exhaust: true },
    flavour: 'The weight that keeps you upright, forever.',
  },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export const STARTER_DECK = [
  'harpoon-jab', 'harpoon-jab', 'harpoon-jab', 'harpoon-jab',
  'bulkhead', 'bulkhead', 'bulkhead', 'bulkhead',
  'net-cast', 'deep-breath',
];

// Draft weighting by rarity for rewards and shop stock.
export const RARITY_WEIGHT = { common: 62, uncommon: 30, rare: 8 };
export const RARITY_PRICE = { common: 45, uncommon: 75, rare: 135 };
