// BALLAST bestiary: 11 regular foes, 3 elites and 1 boss. Each foe has a move
// list; engine.js picks the next move (weighted, never the same heavy move twice
// in a row) and shows it as the foe's INTENT before the player commits energy.
// Move kinds: attack (dmg, hits), block, buff (str), debuff (weak/vuln on player),
// poison (on player), heal, charge (a telegraphed heavy attack next turn).

export const ENEMIES = [
  {
    id: 'barnacle-crab', name: 'Barnacle Crab', kind: 'foe', hp: [24, 30], hue: 16,
    shape: 'crab', tier: 1,
    blurb: 'Wears the hull it eats.',
    moves: [
      { kind: 'attack', dmg: 6, label: 'Snap Claw', weight: 5 },
      { kind: 'block', block: 7, label: 'Tuck In', weight: 3 },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Double Snap', weight: 3 },
    ],
  },
  {
    id: 'bilge-rat', name: 'Bilge Rat', kind: 'foe', hp: [18, 24], hue: 42,
    shape: 'rat', tier: 1,
    blurb: 'Knows every flooded shortcut.',
    moves: [
      { kind: 'attack', dmg: 5, label: 'Gnaw', weight: 5 },
      { kind: 'debuff', weak: 1, label: 'Foul Splash', weight: 2 },
      { kind: 'attack', dmg: 8, label: 'Lunge', weight: 2 },
    ],
  },
  {
    id: 'gulper-eel', name: 'Gulper Eel', kind: 'foe', hp: [22, 28], hue: 130,
    shape: 'eel', tier: 1,
    blurb: 'Mostly mouth, partly grudge.',
    moves: [
      { kind: 'attack', dmg: 7, label: 'Gulp Bite', weight: 5 },
      { kind: 'poison', poison: 2, label: 'Slime Spit', weight: 3 },
      { kind: 'buff', str: 2, label: 'Coil Up', weight: 2 },
    ],
  },
  {
    id: 'rust-wraith', name: 'Rust Wraith', kind: 'foe', hp: [26, 34], hue: 28,
    shape: 'wraith', tier: 2,
    blurb: 'A crewman the sea kept on duty.',
    moves: [
      { kind: 'attack', dmg: 9, label: 'Corroded Cut', weight: 4 },
      { kind: 'debuff', vuln: 2, label: 'Mark the Hull', weight: 3 },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Twin Rust', weight: 3 },
    ],
  },
  {
    id: 'pressure-squid', name: 'Pressure Squid', kind: 'foe', hp: [30, 38], hue: 285,
    shape: 'squid', tier: 2,
    blurb: 'Eight arms, all of them opinions.',
    moves: [
      { kind: 'attack', dmg: 4, hits: 3, label: 'Tentacle Flurry', weight: 4 },
      { kind: 'block', block: 10, label: 'Ink Veil', weight: 3 },
      { kind: 'debuff', weak: 2, label: 'Crushing Grip', weight: 2 },
    ],
  },
  {
    id: 'boiler-imp', name: 'Boiler Imp', kind: 'foe', hp: [24, 32], hue: 8,
    shape: 'imp', tier: 2,
    blurb: 'Tends a fire that drowned years ago.',
    moves: [
      { kind: 'attack', dmg: 8, burn: 2, label: 'Cinder Toss', weight: 4 },
      { kind: 'buff', str: 2, label: 'Stoke', weight: 3 },
      { kind: 'attack', dmg: 11, label: 'Steam Burst', weight: 2 },
    ],
  },
  {
    id: 'drowned-mariner', name: 'Drowned Mariner', kind: 'foe', hp: [36, 46], hue: 205,
    shape: 'mariner', tier: 3,
    blurb: 'Still salutes. Still armed.',
    moves: [
      { kind: 'attack', dmg: 11, label: 'Cutlass Arc', weight: 4 },
      { kind: 'block', block: 9, label: 'Raise Buckler', weight: 3 },
      { kind: 'charge', dmg: 19, label: 'Boarding Rush', weight: 2 },
    ],
  },
  {
    id: 'reef-golem', name: 'Reef Golem', kind: 'foe', hp: [48, 60], hue: 150,
    shape: 'golem', tier: 3,
    blurb: 'Coral that learned to walk the decks.',
    moves: [
      { kind: 'attack', dmg: 13, label: 'Coral Slam', weight: 4 },
      { kind: 'block', block: 14, label: 'Reef Wall', weight: 3 },
      { kind: 'buff', str: 3, label: 'Grow Spines', weight: 2 },
    ],
  },
  {
    id: 'lantern-jelly', name: 'Lantern Jelly', kind: 'foe', hp: [16, 22], hue: 300,
    shape: 'jelly', tier: 1,
    blurb: 'Drifts the flooded ballroom, still lit for the dance.',
    moves: [
      { kind: 'attack', dmg: 4, hits: 2, label: 'Sting Drift', weight: 4 },
      { kind: 'poison', poison: 3, label: 'Glass Kiss', weight: 3 },
      { kind: 'buff', str: 1, label: 'Brighten', weight: 2 },
    ],
  },
  {
    id: 'angler-priest', name: 'Angler Priest', kind: 'foe', hp: [34, 42], hue: 48,
    shape: 'angler', tier: 2,
    blurb: 'Preaches to the dark with a light it stole.',
    moves: [
      { kind: 'attack', dmg: 10, label: 'Sermon Bite', weight: 4 },
      { kind: 'heal', heal: 8, label: 'Cold Absolution', weight: 2 },
      { kind: 'debuff', vuln: 2, label: 'Confess', weight: 3 },
    ],
  },
  {
    id: 'moray-choir', name: 'Moray Choir', kind: 'foe', hp: [40, 50], hue: 96,
    shape: 'moray', tier: 3,
    blurb: 'Three throats in one pipe, harmonising on hunger.',
    moves: [
      { kind: 'attack', dmg: 6, hits: 3, label: 'Triple Refrain', weight: 4 },
      { kind: 'attack', dmg: 14, label: 'Crescendo', weight: 3 },
      { kind: 'block', block: 12, label: 'Retreat to the Pipe', weight: 2 },
    ],
  },
  {
    id: 'widow-of-the-deep', name: 'Widow of the Deep', kind: 'elite', hp: [78, 88], hue: 330,
    shape: 'widow', tier: 4,
    blurb: 'She collects divers the way others collect shells.',
    moves: [
      { kind: 'attack', dmg: 9, hits: 2, label: 'Veil Strikes', weight: 4 },
      { kind: 'poison', poison: 4, label: 'Widow Kiss', weight: 3 },
      { kind: 'debuff', weak: 2, vuln: 1, label: 'Mourning Song', weight: 2 },
      { kind: 'charge', dmg: 24, label: 'Final Embrace', weight: 2 },
    ],
  },
  {
    id: 'iron-tortoise', name: 'Iron Tortoise', kind: 'elite', hp: [105, 120], hue: 95,
    shape: 'tortoise', tier: 4,
    blurb: 'A siege engine that outlived its crew.',
    moves: [
      { kind: 'attack', dmg: 14, label: 'Ram Plate', weight: 4 },
      { kind: 'block', block: 18, label: 'Seal the Hatch', weight: 3 },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Rivet Salvo', weight: 3 },
      { kind: 'buff', str: 3, label: 'Pressure Build', weight: 2 },
    ],
  },
  {
    id: 'leviathan-spawn', name: 'Leviathan Spawn', kind: 'elite', hp: [92, 104], hue: 190,
    shape: 'whale', tier: 4,
    blurb: 'A calf of the thing that sank her. Already territorial.',
    moves: [
      { kind: 'attack', dmg: 12, hits: 2, label: 'Tail Sweep', weight: 4 },
      { kind: 'charge', dmg: 28, label: 'Hull Breach', weight: 2 },
      { kind: 'debuff', weak: 2, vuln: 1, label: 'Pressure Song', weight: 2 },
      { kind: 'block', block: 14, label: 'Thick Hide', weight: 2 },
    ],
  },
  {
    id: 'drowned-captain', name: 'The Drowned Captain', kind: 'boss', hp: [165, 180], hue: 222,
    shape: 'captain', tier: 5,
    blurb: 'He went down with the ship. He intends company.',
    moves: [
      { kind: 'attack', dmg: 13, hits: 2, label: 'Admiralty Blades', weight: 4 },
      { kind: 'debuff', weak: 2, vuln: 2, label: 'Last Orders', weight: 3 },
      { kind: 'block', block: 16, label: 'Ghostly Guard', weight: 2 },
      { kind: 'buff', str: 3, label: 'Raise the Crew', weight: 2 },
      { kind: 'charge', dmg: 32, label: 'Keelhaul', weight: 2 },
    ],
  },
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// Encounter tables by map depth band. Each entry is a list of enemy ids;
// engine.js scales HP and damage with act (endless ascent) and difficulty.
export const ENCOUNTERS = {
  early: [
    ['barnacle-crab'],
    ['bilge-rat', 'bilge-rat'],
    ['gulper-eel'],
    ['barnacle-crab', 'bilge-rat'],
    ['gulper-eel', 'bilge-rat'],
    ['lantern-jelly', 'lantern-jelly'],
    ['lantern-jelly', 'barnacle-crab'],
  ],
  mid: [
    ['rust-wraith'],
    ['pressure-squid'],
    ['boiler-imp', 'bilge-rat'],
    ['rust-wraith', 'gulper-eel'],
    ['pressure-squid', 'barnacle-crab'],
    ['boiler-imp', 'boiler-imp'],
    ['angler-priest'],
    ['angler-priest', 'lantern-jelly'],
  ],
  late: [
    ['drowned-mariner'],
    ['reef-golem'],
    ['drowned-mariner', 'rust-wraith'],
    ['reef-golem', 'gulper-eel'],
    ['pressure-squid', 'boiler-imp'],
    ['drowned-mariner', 'drowned-mariner'],
    ['moray-choir'],
    ['moray-choir', 'angler-priest'],
  ],
  elite: [
    ['widow-of-the-deep'],
    ['iron-tortoise'],
    ['widow-of-the-deep', 'gulper-eel'],
    ['iron-tortoise', 'barnacle-crab'],
    ['leviathan-spawn'],
    ['leviathan-spawn', 'lantern-jelly'],
  ],
  boss: [['drowned-captain']],
};
