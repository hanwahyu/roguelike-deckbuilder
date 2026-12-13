// BALLAST relics (20), potions (8), chart-room events (12) and feats (18).
// Relic hooks are interpreted by engine.js at named moments: run start, combat
// start, first turn, card reward, shop, rest, victory and block decay.

export const RELICS = [
  {
    id: 'brass-compass', name: 'Brass Compass', icon: 'compass', hue: 45, price: 150,
    text: 'Card rewards offer 4 cards instead of 3.',
  },
  {
    id: 'spare-tank', name: 'Spare Air Tank', icon: 'tank', hue: 200, price: 170,
    text: 'Gain 1 extra Energy on the first turn of each combat.',
  },
  {
    id: 'pressure-gauge', name: 'Pressure Gauge', icon: 'gauge', hue: 275, price: 190,
    text: 'Draw 1 extra card each turn.',
  },
  {
    id: 'barnacle-charm', name: 'Barnacle Charm', icon: 'barnacle', hue: 80, price: 130,
    text: 'Start each combat with 3 Thorns.',
  },
  {
    id: 'captains-coat', name: "Captain's Coat", icon: 'coat', hue: 222, price: 160,
    text: 'Start each combat with 8 Block.',
  },
  {
    id: 'salvage-ledger', name: 'Salvage Ledger', icon: 'ledger', hue: 50, price: 140,
    text: 'Gain 25% more gold from every fight.',
  },
  {
    id: 'galley-key', name: 'Galley Key', icon: 'key', hue: 36, price: 120,
    text: 'Heal 6 HP after every victory.',
  },
  {
    id: 'iron-lung', name: 'Iron Lung', icon: 'lung', hue: 210, price: 200,
    text: 'Raise max HP by 12 and heal 12.',
  },
  {
    id: 'tide-chart', name: 'Tide Chart', icon: 'chart', hue: 55, price: 145,
    text: 'Resting heals 50% more. Shop prices drop 20%.',
  },
  {
    id: 'eel-skin-gloves', name: 'Eel-Skin Gloves', icon: 'glove', hue: 130, price: 165,
    text: 'Start each combat with 1 Strength.',
  },
  {
    id: 'ballast-stone', name: 'Ballast Stone', icon: 'weight', hue: 240, price: 175,
    text: 'Half your Block carries over to the next turn.',
  },
  {
    id: 'venom-sac', name: 'Venom Sac', icon: 'vial', hue: 110, price: 155,
    text: 'Your Poison applies 2 extra stacks.',
  },
  {
    id: 'lucky-doubloon', name: 'Lucky Doubloon', icon: 'gold', hue: 48, price: 135,
    text: 'Elites and the boss drop 60 extra gold. Start with a potion.',
  },
  {
    id: 'whalebone-rib', name: 'Whalebone Rib', icon: 'bone', hue: 35, price: 185,
    text: 'The first time you would die each run, survive at 10 HP.',
  },
  {
    id: 'kraken-ink', name: 'Kraken Ink', icon: 'drop', hue: 262, price: 150,
    text: 'Enemies start every combat with 2 Weak.',
  },
  {
    id: 'diving-bell', name: 'Diving Bell', icon: 'dock', hue: 198, price: 165,
    text: 'Draw 2 extra cards on the first turn of each combat.',
  },
  {
    id: 'pressure-suit', name: 'Pressure Suit', icon: 'suit', hue: 226, price: 180,
    text: 'Raise max HP by 8 and heal 8. Start each combat with 1 Thorns.',
  },
  {
    id: 'golden-keyring', name: 'Golden Keyring', icon: 'key', hue: 48, price: 140,
    text: 'Shop prices drop a further 15%.',
  },
  {
    id: 'siren-conch', name: 'Siren Conch', icon: 'sonar', hue: 318, price: 135,
    text: 'Chart-room events heal you for 6 HP after you choose.',
  },
  {
    id: 'captains-log', name: "Captain's Log", icon: 'orders', hue: 40, price: 125,
    text: 'Every room you visit is worth +25 score. The last page is blank.',
  },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  {
    id: 'grog-tonic', name: 'Grog Tonic', icon: 'vial', hue: 30, price: 50,
    text: 'Heal 14 HP.', fx: { heal: 14 },
  },
  {
    id: 'air-canister', name: 'Air Canister', icon: 'tank', hue: 200, price: 55,
    text: 'Gain 2 Energy this turn.', fx: { energy: 2 },
  },
  {
    id: 'whale-oil', name: 'Whale Oil', icon: 'drop', hue: 45, price: 60,
    text: 'Gain 14 Block.', fx: { block: 14 },
  },
  {
    id: 'serum-draught', name: 'Serum Draught', icon: 'vial', hue: 290, price: 70,
    text: 'Gain 2 Strength this combat.', fx: { str: 2 },
  },
  {
    id: 'ink-bomb', name: 'Ink Bomb', icon: 'bomb', hue: 265, price: 55,
    text: 'Apply 3 Weak to ALL enemies.', fx: { weak: 3, all: true },
  },
  {
    id: 'venom-flask', name: 'Venom Flask', icon: 'vial', hue: 110, price: 60,
    text: 'Apply 8 Poison to a random enemy.', fx: { poison: 8, random: true },
  },
  {
    id: 'winch-grease', name: 'Winch Grease', icon: 'winch', hue: 32, price: 55,
    text: 'Draw 3 cards.', fx: { draw: 3 },
  },
  {
    id: 'captains-rum', name: "Captain's Rum", icon: 'bucket', hue: 26, price: 75,
    text: 'Gain 10 Block and 1 Strength this combat.', fx: { block: 10, str: 1 },
  },
];

export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

// Chart-room events. Each choice carries a plain outcome object engine.js applies:
// gold, heal, hurt, maxHp, card (random draft card), relic, potion, upgrade,
// remove (thin the deck), fight (a surprise combat), nothing.
export const EVENTS = [
  {
    id: 'flooded-vault', title: 'The Flooded Vault',
    body: 'A strongbox glints behind a grate, half-buried in silt. The water around it moves wrong, as if something breathes through the bars.',
    choices: [
      { label: 'Reach through the grate', outcome: { gold: 85, hurt: 6 }, result: 'Coins, and something with teeth takes its toll.' },
      { label: 'Pry the grate with your bar', outcome: { gold: 45 }, result: 'Slow, loud, safe. The silt keeps the rest.' },
      { label: 'Swim on', outcome: { heal: 5 }, result: 'You rest in the quiet dark and breathe.' },
    ],
  },
  {
    id: 'drowned-choir', title: 'The Drowned Choir',
    body: 'Hymn sheets drift in a chapel of tilted pews. When your lamp crosses them, the pages turn by themselves, keeping time.',
    choices: [
      { label: 'Sing the last verse', outcome: { maxHp: 6, heal: 6 }, result: 'Your voice comes back stronger than it left.' },
      { label: 'Take the silver lectern', outcome: { gold: 70, hurt: 4 }, result: 'The choir objects, briefly and coldly.' },
      { label: 'Close the hymnal', outcome: { upgrade: true }, result: 'A margin note teaches your hands a better grip.' },
    ],
  },
  {
    id: 'old-diver', title: 'The Old Diver',
    body: 'A diver in a suit older than the ship sits on a crate, mending a net. "Cards for the climb," she says. "Or coin. I am not particular."',
    choices: [
      { label: 'Trade stories for a card', outcome: { card: true }, result: 'She deals you in like an old friend.' },
      { label: 'Buy her spare potion (40g)', outcome: { potion: true, gold: -40 }, result: 'She winks through green glass.' },
      { label: 'Ask about the Captain', outcome: { heal: 8 }, result: '"He hates a full hand," she says. "Keep yours full."' },
    ],
  },
  {
    id: 'boiler-heart', title: 'The Boiler Heart',
    body: 'One boiler still ticks, warm as a sleeping animal. Its gauge needle trembles at the edge of the red.',
    choices: [
      { label: 'Vent it for power', outcome: { card: true, hurt: 5 }, result: 'Steam, sparks, and a technique worth keeping.' },
      { label: 'Feed it coal from the deck', outcome: { relic: true }, result: 'Something brass drops from the ash chute.' },
      { label: 'Leave it sleeping', outcome: { nothing: true }, result: 'Some hearts are best left ticking.' },
    ],
  },
  {
    id: 'mirror-cabin', title: 'The Mirror Cabin',
    body: 'Every wall is mirror, every mirror a half-second slow. Your reflection is holding a card you do not own yet.',
    choices: [
      { label: 'Take the reflected card', outcome: { card: true, hurt: 3 }, result: 'The glass keeps a little of you in trade.' },
      { label: 'Shatter the slowest mirror', outcome: { remove: true }, result: 'A weakness of yours stays behind in the shards.' },
      { label: 'Study your stance', outcome: { upgrade: true }, result: 'You correct a flaw you never knew you had.' },
    ],
  },
  {
    id: 'cargo-cult', title: 'The Cargo Shrine',
    body: 'Crates stacked into an altar, offerings of rope and rum. A hand-painted sign: LEAVE SOMETHING, TAKE SOMETHING.',
    choices: [
      { label: 'Leave 50 gold', outcome: { gold: -50, relic: true }, result: 'The altar provides. It always provides.' },
      { label: 'Take the rum', outcome: { heal: 12 }, result: 'Warmth, courage, and a mild headache.' },
      { label: 'Take everything', outcome: { gold: 90, fight: true }, result: 'The shrine had a guardian after all.' },
    ],
  },
  {
    id: 'air-pocket', title: 'The Air Pocket',
    body: 'A dome of trapped air in the ballast tank, sweet and still. Someone scratched a tally of days into the steel, then stopped.',
    choices: [
      { label: 'Rest and mend', outcome: { heal: 16 }, result: 'You surface inside the ship, just for a while.' },
      { label: 'Train in the dry dark', outcome: { maxHp: 5 }, result: 'Your lungs learn the depth by heart.' },
      { label: 'Search the tally marks', outcome: { gold: 55 }, result: 'A cache, hidden by the last tenant.' },
    ],
  },
  {
    id: 'whale-song', title: 'Whale Song Through Steel',
    body: 'A song rolls through the hull, vast and patient. Your cards hum in their case, edges brightening like struck tuning forks.',
    choices: [
      { label: 'Listen to the whole song', outcome: { upgrade: true, heal: 6 }, result: 'You climb on, tuned to something larger.' },
      { label: 'Answer with the ship bell', outcome: { card: true }, result: 'The reply arrives as knowledge, not sound.' },
      { label: 'Cover your ears and climb', outcome: { gold: 35 }, result: 'Practical. The song fades; the coins remain.' },
    ],
  },
  {
    id: 'porthole-garden', title: 'The Porthole Garden',
    body: 'Someone planted herbs in a row of portholes, each one a small green sun. A watering can floats nearby, patient as a moon.',
    choices: [
      { label: 'Harvest the bright leaves', outcome: { heal: 14 }, result: 'Bitter, clean, and somehow warm.' },
      { label: 'Take cuttings for the climb', outcome: { potion: true }, result: 'Bottled green, for a darker deck.' },
      { label: 'Water them and move on', outcome: { maxHp: 4 }, result: 'Tending something makes the suit feel lighter.' },
    ],
  },
  {
    id: 'gamblers-table', title: "The Gambler's Table",
    body: 'A card table bolted to the deck, chips stacked in perfect towers. The dealer\'s chair is empty. The deck, somehow, is shuffled.',
    choices: [
      { label: 'Play one hand (30g)', outcome: { gold: 95, hurt: 4 }, result: 'You win. The table takes a finger\'s worth of skin as rake.' },
      { label: 'Pocket the chips', outcome: { gold: 60 }, result: 'Nobody objects. Nobody is here. Probably.' },
      { label: 'Study the marked cards', outcome: { card: true }, result: 'You learn a trick the house never forgave.' },
    ],
  },
  {
    id: 'engine-shrine', title: 'The Engine Shrine',
    body: 'The great engine stands cold and cathedral-tall, garlanded with rope. Someone has polished one brass plate until it mirrors your lamp.',
    choices: [
      { label: 'Turn the great wheel', outcome: { upgrade: true, hurt: 5 }, result: 'It turns. Something in you turns with it.' },
      { label: 'Salvage the polished plate', outcome: { relic: true }, result: 'It comes away like it was waiting for you.' },
      { label: 'Leave an offering of oil', outcome: { heal: 10, gold: -20 }, result: 'The engine sighs in its sleep. You feel blessed, vaguely.' },
    ],
  },
  {
    id: 'lifeboat', title: 'The Last Lifeboat',
    body: 'One boat remains in its davits, dry inside, stocked with biscuits from another century. The sea below it is very far and very patient.',
    choices: [
      { label: 'Eat the biscuits', outcome: { heal: 18 }, result: 'Stale as history. Filling as hope.' },
      { label: 'Search the lockers', outcome: { gold: 75, potion: true }, result: 'Coin, tonic, and a photograph you do not keep.' },
      { label: 'Lower it empty, as a decoy', outcome: { remove: true }, result: 'Something below follows it down. You climb lighter.' },
    ],
  },
];

export const FEATS = [
  { id: 'first-salvage', name: 'First Salvage', text: 'Win your first fight.' },
  { id: 'elite-hunter', name: 'Elite Hunter', text: 'Defeat an elite.' },
  { id: 'captain-felled', name: 'Captain Felled', text: 'Defeat The Drowned Captain.' },
  { id: 'deep-pockets', name: 'Deep Pockets', text: 'Hold 300 gold at once.' },
  { id: 'full-deck', name: 'Full Deck', text: 'Grow your deck to 20 cards.' },
  { id: 'relic-hoard', name: 'Relic Hoard', text: 'Carry 5 relics at once.' },
  { id: 'untouched', name: 'Untouched', text: 'Win a fight taking no damage.' },
  { id: 'poisoner', name: 'Poisoner', text: 'Have 15 Poison on one enemy.' },
  { id: 'big-hand', name: 'Big Hand', text: 'Hold 8 cards in hand.' },
  { id: 'ascendant', name: 'Ascendant', text: 'Begin an endless ascent (Act II).' },
  { id: 'abyssal', name: 'Abyssal', text: 'Win a run on Abyssal difficulty.' },
  { id: 'cartographer', name: 'Cartographer', text: 'Visit 12 rooms in one run.' },
  { id: 'treasure-fleet', name: 'Treasure Fleet', text: 'Hold 500 gold at once.' },
  { id: 'grand-library', name: 'Grand Library', text: 'Grow your deck to 25 cards.' },
  { id: 'relic-museum', name: 'Relic Museum', text: 'Carry 8 relics at once.' },
  { id: 'pressure-gardens', name: 'Pressure Gardens', text: 'Reach Act III in endless ascent.' },
  { id: 'deck-clearer', name: 'Deck Clearer', text: 'Defeat 30 foes in one run.' },
  { id: 'master-drafter', name: 'Master Drafter', text: 'Draft 15 cards in one run.' },
];

export const DIFFICULTIES = [
  {
    id: 'calm', name: 'Calm Tide', hp: 84, enemyHp: 0.9, enemyDmg: 0.9, gold: 110,
    text: 'A gentler sea. 84 HP, foes at 90%, 110 starting gold.',
  },
  {
    id: 'standard', name: 'Standard Descent', hp: 72, enemyHp: 1, enemyDmg: 1, gold: 85,
    text: 'The intended climb. 72 HP, foes at 100%, 85 starting gold.',
  },
  {
    id: 'abyssal', name: 'Abyssal', hp: 64, enemyHp: 1.15, enemyDmg: 1.15, gold: 70,
    text: 'The deep pushes back. 64 HP, foes at 115%, 70 starting gold.',
  },
];
