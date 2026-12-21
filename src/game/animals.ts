import {
  AnimalDefinition,
  AnimalPenState,
  AnimalProductDefinition,
  AnimalProductId,
  AnimalState,
  AnimalType,
  FarmAnimal,
  FarmPlot,
} from './types';

export const ANIMAL_ORDER: AnimalType[] = [
  'chicken',
  'duck',
  'beehive',
  'rabbit',
  'pig',
  'turkey',
  'goose',
  'sheep',
  'goat',
  'cow',
  'donkey',
  'ostrich',
  'alpaca',
  'llama',
  'horse',
  'buffalo',
  'peacock',
  'reindeer',
  'yak',
  'emu',
  'deer',
  'fox',
  'koi',
];

export const PRODUCT_ORDER: AnimalProductId[] = [
  'eggs',
  'duck_eggs',
  'honey',
  'angora_fur',
  'truffles',
  'turkey_feathers',
  'goose_eggs',
  'wool',
  'goat_milk',
  'milk',
  'saddle_oil',
  'ostrich_egg',
  'fine_fleece',
  'llama_wool',
  'rich_compost',
  'buffalo_milk',
  'peacock_feathers',
  'winter_milk',
  'yak_wool',
  'emu_oil',
  'forest_berries',
  'wild_herbs',
  'fresh_caviar',
];

export const MAX_ANIMALS = 300;

// West Animal Pen District bounds (3 columns × 8 rows = 24 dedicated species pen slots)
export const PASTURE_BOUNDS = {
  minX: -52.6,
  maxX: -30.2,
  minZ: -28.2,
  maxZ: 28.2,
  inset: 1.0,
};

export interface PenUpgradeTier {
  level: 1 | 2 | 3 | 4 | 5;
  capacity: number;
  upgradeCost: number; // cost to upgrade FROM previous level TO this level
  name: string;
  fenceStyle: string;
  size: number; // width/depth of the pen in world units
}

export const PEN_UPGRADE_TIERS: Record<1 | 2 | 3 | 4 | 5, PenUpgradeTier> = {
  1: {
    level: 1,
    capacity: 5,
    upgradeCost: 0,
    name: 'Rustic Wood Pen',
    fenceStyle: 'Timber Split-Rail',
    size: 5.4,
  },
  2: {
    level: 2,
    capacity: 8,
    upgradeCost: 5_000,
    name: 'White Ranch Pen',
    fenceStyle: 'Painted White Rail',
    size: 5.65,
  },
  3: {
    level: 3,
    capacity: 12,
    upgradeCost: 15_000,
    name: 'Stone-Post Ranch',
    fenceStyle: 'Stone Pillar & Beam',
    size: 5.9,
  },
  4: {
    level: 4,
    capacity: 16,
    upgradeCost: 40_000,
    name: 'Estate Enclosure',
    fenceStyle: 'Wrought-Iron & Timber',
    size: 6.15,
  },
  5: {
    level: 5,
    capacity: 22,
    upgradeCost: 100_000,
    name: 'Golden Master Pen',
    fenceStyle: 'Gilded Master Rail',
    size: 6.4,
  },
};

export const PEN_MAX_LEVEL = 5;

export function getPenCapacity(level: number): number {
  const clamped = Math.max(1, Math.min(PEN_MAX_LEVEL, Math.round(level))) as 1 | 2 | 3 | 4 | 5;
  return PEN_UPGRADE_TIERS[clamped].capacity;
}

export function getPenTierInfo(level: number): PenUpgradeTier {
  const clamped = Math.max(1, Math.min(PEN_MAX_LEVEL, Math.round(level))) as 1 | 2 | 3 | 4 | 5;
  return PEN_UPGRADE_TIERS[clamped];
}

export function getPenNextUpgrade(level: number): PenUpgradeTier | null {
  const next = Math.round(level) + 1;
  if (next > PEN_MAX_LEVEL) return null;
  return PEN_UPGRADE_TIERS[next as 2 | 3 | 4 | 5];
}

// 3 cols × 8 rows = 24 unique pen centers inside the West Pen District
const PEN_COL_X = [-34.0, -41.4, -48.8] as const;
const PEN_ROW_Z = [-24.5, -17.5, -10.5, -3.5, 3.5, 10.5, 17.5, 24.5] as const;

export const PEN_SLOT_INDEX: Record<AnimalType, { col: number; row: number }> = {
  chicken: { col: 0, row: 0 },
  duck: { col: 0, row: 1 },
  beehive: { col: 0, row: 2 },
  rabbit: { col: 0, row: 3 },
  pig: { col: 0, row: 4 },
  turkey: { col: 0, row: 5 },
  goose: { col: 0, row: 6 },
  sheep: { col: 0, row: 7 },
  goat: { col: 1, row: 0 },
  cow: { col: 1, row: 1 },
  donkey: { col: 1, row: 2 },
  ostrich: { col: 1, row: 3 },
  alpaca: { col: 1, row: 4 },
  llama: { col: 1, row: 5 },
  horse: { col: 1, row: 6 },
  buffalo: { col: 1, row: 7 },
  peacock: { col: 2, row: 0 },
  reindeer: { col: 2, row: 1 },
  yak: { col: 2, row: 2 },
  emu: { col: 2, row: 3 },
  deer: { col: 2, row: 4 },
  fox: { col: 2, row: 5 },
  koi: { col: 2, row: 6 },
};

export function getPenSlotCenter(species: AnimalType): { x: number; z: number } {
  const slot = PEN_SLOT_INDEX[species];
  return {
    x: PEN_COL_X[slot.col],
    z: PEN_ROW_Z[slot.row],
  };
}

export interface PenBounds {
  cx: number;
  cz: number;
  half: number;
  size: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  inset: number;
}

export function getPenBounds(species: AnimalType, level = 1): PenBounds {
  const center = getPenSlotCenter(species);
  const tier = getPenTierInfo(level);
  const half = tier.size / 2;
  const inset = species === 'koi' ? 0.95 : 0.72;
  return {
    cx: center.x,
    cz: center.z,
    half,
    size: tier.size,
    minX: center.x - half,
    maxX: center.x + half,
    minZ: center.z - half,
    maxZ: center.z + half,
    inset,
  };
}

export function getSpeciesCount(animals: FarmAnimal[], species: AnimalType): number {
  let count = 0;
  for (const a of animals) {
    if (a.type === species) count += 1;
  }
  return count;
}

export function getPenLevel(
  pens: Partial<Record<AnimalType, AnimalPenState>> | undefined,
  species: AnimalType,
): 1 | 2 | 3 | 4 | 5 {
  const raw = pens?.[species]?.level ?? 1;
  return Math.max(1, Math.min(PEN_MAX_LEVEL, Math.round(raw))) as 1 | 2 | 3 | 4 | 5;
}

export function ensurePensForAnimals(
  pens: Partial<Record<AnimalType, AnimalPenState>> | undefined,
  animals: FarmAnimal[],
): Partial<Record<AnimalType, AnimalPenState>> {
  const next: Partial<Record<AnimalType, AnimalPenState>> = {};
  if (pens) {
    for (const key of Object.keys(pens) as AnimalType[]) {
      const entry = pens[key];
      if (!entry || !ANIMALS[key]) continue;
      next[key] = {
        species: key,
        level: Math.max(1, Math.min(PEN_MAX_LEVEL, Math.round(entry.level || 1))),
      };
    }
  }
  // Always ensure starter chicken pen exists, plus a pen for every owned species
  if (!next.chicken) {
    next.chicken = { species: 'chicken', level: 1 };
  }
  for (const a of animals) {
    if (!next[a.type]) {
      next[a.type] = { species: a.type, level: 1 };
    }
  }
  return next;
}

export function randomPenPoint(species: AnimalType, level = 1): { x: number; z: number } {
  const b = getPenBounds(species, level);
  const minX = b.minX + b.inset;
  const maxX = b.maxX - b.inset;
  const minZ = b.minZ + b.inset;
  const maxZ = b.maxZ - b.inset;

  if (species === 'koi') {
    const angle = Math.random() * Math.PI * 2;
    const radius = 0.5 + Math.random() * Math.max(0.5, b.half - 1.15);
    return {
      x: Number((b.cx + Math.cos(angle) * radius).toFixed(2)),
      z: Number((b.cz + Math.sin(angle) * radius).toFixed(2)),
    };
  }
  if (species === 'beehive') {
    return {
      x: Number((b.cx + (Math.random() - 0.5) * (b.size - 2.0)).toFixed(2)),
      z: Number((b.cz + (Math.random() - 0.5) * (b.size - 2.0)).toFixed(2)),
    };
  }

  return {
    x: Number((minX + Math.random() * (maxX - minX)).toFixed(2)),
    z: Number((minZ + Math.random() * (maxZ - minZ)).toFixed(2)),
  };
}

// Legacy alias kept for minimal diff outside pen logic
export function randomPasturePoint(type: AnimalType = 'chicken', level = 1): { x: number; z: number } {
  return randomPenPoint(type, level);
}

export const ANIMALS: Record<AnimalType, AnimalDefinition> = {
  chicken: {
    type: 'chicken',
    name: 'Chicken',
    unlockLevel: 1,
    cost: 150,
    preferredCrop: 'wheat',
    feedQty: 1,
    productId: 'eggs',
    productName: 'Eggs',
    productionMs: 25_000,
    collectCoins: 0,
    collectXp: 20,
    accentHex: '#f0b83a',
    penGroundStyle: 'hay',
    description: 'Eats 1 Wheat and lays Eggs every 25s.',
  },
  duck: {
    type: 'duck',
    name: 'Duck',
    unlockLevel: 2,
    cost: 280,
    preferredCrop: 'corn',
    feedQty: 1,
    productId: 'duck_eggs',
    productName: 'Duck Eggs',
    productionMs: 35_000,
    collectCoins: 0,
    collectXp: 28,
    accentHex: '#f08a24',
    penGroundStyle: 'water',
    description: 'Eats 1 Corn by its pond pen for Duck Eggs (35s).',
  },
  beehive: {
    type: 'beehive',
    name: 'Honeybee Hive',
    unlockLevel: 2,
    cost: 360,
    preferredCrop: 'sunflower',
    feedQty: 0,
    productId: 'honey',
    productName: 'Honey',
    productionMs: 60_000,
    collectCoins: 0,
    collectXp: 35,
    accentHex: '#e6a51c',
    penGroundStyle: 'hive',
    description: 'Passive Honey! 25% faster near Sunflowers or Lavender.',
  },
  rabbit: {
    type: 'rabbit',
    name: 'Rabbit',
    unlockLevel: 2,
    cost: 320,
    preferredCrop: 'carrot',
    feedQty: 1,
    productId: 'angora_fur',
    productName: 'Angora Fur',
    productionMs: 40_000,
    collectCoins: 0,
    collectXp: 32,
    accentHex: '#e6d8cc',
    penGroundStyle: 'grass',
    description: 'Hops around eating 1 Carrot for soft Angora Fur (40s).',
  },
  pig: {
    type: 'pig',
    name: 'Pig',
    unlockLevel: 2,
    cost: 450,
    preferredCrop: 'carrot',
    feedQty: 2,
    productId: 'truffles',
    productName: 'Truffles',
    productionMs: 55_000,
    collectCoins: 0,
    collectXp: 45,
    accentHex: '#ea8ca0',
    penGroundStyle: 'mud',
    description: 'Eats 2 Carrots in its mud wallow for Truffles (55s).',
  },
  turkey: {
    type: 'turkey',
    name: 'Turkey',
    unlockLevel: 3,
    cost: 520,
    preferredCrop: 'corn',
    feedQty: 1,
    productId: 'turkey_feathers',
    productName: 'Turkey Feathers',
    productionMs: 50_000,
    collectCoins: 0,
    collectXp: 44,
    accentHex: '#9c4c2b',
    penGroundStyle: 'hay',
    description: 'Struts eating 1 Corn for Turkey Feathers (50s).',
  },
  goose: {
    type: 'goose',
    name: 'Goose',
    unlockLevel: 3,
    cost: 640,
    preferredCrop: 'sweet_peas',
    feedQty: 1,
    productId: 'goose_eggs',
    productName: 'Goose Eggs',
    productionMs: 65_000,
    collectCoins: 0,
    collectXp: 58,
    accentHex: '#e8e2d5',
    penGroundStyle: 'water',
    description: 'Eats 1 Sweet Peas by the water for prized Goose Eggs (65s).',
  },
  sheep: {
    type: 'sheep',
    name: 'Sheep',
    unlockLevel: 3,
    cost: 750,
    preferredCrop: 'corn',
    feedQty: 2,
    productId: 'wool',
    productName: 'Wool',
    productionMs: 70_000,
    collectCoins: 0,
    collectXp: 65,
    accentHex: '#dcd3c0',
    penGroundStyle: 'grass',
    description: 'Eats 2 Corn and grows fluffy Wool every 70s.',
  },
  goat: {
    type: 'goat',
    name: 'Goat',
    unlockLevel: 4,
    cost: 950,
    preferredCrop: 'potato',
    feedQty: 2,
    productId: 'goat_milk',
    productName: 'Goat Milk',
    productionMs: 80_000,
    collectCoins: 0,
    collectXp: 78,
    accentHex: '#c7a47b',
    penGroundStyle: 'stone',
    description: 'Eats 2 Potatoes on rocky ledges for Goat Milk (80s).',
  },
  cow: {
    type: 'cow',
    name: 'Cow',
    unlockLevel: 4,
    cost: 1_250,
    preferredCrop: 'strawberry',
    feedQty: 2,
    productId: 'milk',
    productName: 'Milk',
    productionMs: 95_000,
    collectCoins: 0,
    collectXp: 100,
    accentHex: '#5c4d42',
    penGroundStyle: 'grass',
    description: 'Eats 2 Strawberries for creamy Milk every 95s.',
  },
  donkey: {
    type: 'donkey',
    name: 'Donkey',
    unlockLevel: 5,
    cost: 1_400,
    preferredCrop: 'radish',
    feedQty: 2,
    productId: 'saddle_oil',
    productName: 'Saddle Oil',
    productionMs: 100_000,
    collectCoins: 0,
    collectXp: 108,
    accentHex: '#7d7a76',
    penGroundStyle: 'hay',
    description: 'Eats 2 Radishes for Saddle Oil (works as Heavy Compost!).',
  },
  ostrich: {
    type: 'ostrich',
    name: 'Ostrich',
    unlockLevel: 6,
    cost: 1_550,
    preferredCrop: 'watermelon',
    feedQty: 2,
    productId: 'ostrich_egg',
    productName: 'Giant Ostrich Egg',
    productionMs: 105_000,
    collectCoins: 0,
    collectXp: 118,
    accentHex: '#4a4e57',
    penGroundStyle: 'hay',
    description: 'Eats 2 Watermelons for Giant Ostrich Eggs (105s).',
  },
  alpaca: {
    type: 'alpaca',
    name: 'Alpaca',
    unlockLevel: 6,
    cost: 1_600,
    preferredCrop: 'soybean',
    feedQty: 2,
    productId: 'fine_fleece',
    productName: 'Fine Fleece',
    productionMs: 110_000,
    collectCoins: 0,
    collectXp: 125,
    accentHex: '#c99363',
    penGroundStyle: 'grass',
    description: 'Eats 2 Soybeans for prized Fine Fleece every 110s.',
  },
  llama: {
    type: 'llama',
    name: 'Llama',
    unlockLevel: 7,
    cost: 1_850,
    preferredCrop: 'spinach',
    feedQty: 2,
    productId: 'llama_wool',
    productName: 'Llama Wool',
    productionMs: 120_000,
    collectCoins: 0,
    collectXp: 136,
    accentHex: '#bfa184',
    penGroundStyle: 'stone',
    description: 'Eats 2 Spinach for silky Llama Wool every 2m.',
  },
  horse: {
    type: 'horse',
    name: 'Pony',
    unlockLevel: 7,
    cost: 2_100,
    preferredCrop: 'carrot',
    feedQty: 2,
    productId: 'rich_compost',
    productName: 'Rich Compost',
    productionMs: 90_000,
    collectCoins: 0,
    collectXp: 115,
    accentHex: '#8a4a2a',
    penGroundStyle: 'hay',
    description: 'Eats 2 Carrots for Rich Compost (cuts crop time 50%!).',
  },
  buffalo: {
    type: 'buffalo',
    name: 'Buffalo',
    unlockLevel: 7,
    cost: 1_950,
    preferredCrop: 'cabbage',
    feedQty: 2,
    productId: 'buffalo_milk',
    productName: 'Buffalo Milk',
    productionMs: 120_000,
    collectCoins: 0,
    collectXp: 138,
    accentHex: '#4f3a2c',
    penGroundStyle: 'mud',
    description: 'Eats 2 Cabbages for Rich Buffalo Milk (120s).',
  },
  peacock: {
    type: 'peacock',
    name: 'Peacock',
    unlockLevel: 8,
    cost: 2_450,
    preferredCrop: 'broccoli',
    feedQty: 1,
    productId: 'peacock_feathers',
    productName: 'Peacock Feathers',
    productionMs: 140_000,
    collectCoins: 0,
    collectXp: 160,
    accentHex: '#1c7e8c',
    penGroundStyle: 'grass',
    description: 'Fans vivid plumage eating 1 Broccoli for Peacock Feathers.',
  },
  reindeer: {
    type: 'reindeer',
    name: 'Reindeer',
    unlockLevel: 10,
    cost: 3_200,
    preferredCrop: 'oats',
    feedQty: 2,
    productId: 'winter_milk',
    productName: 'Winter Milk',
    productionMs: 160_000,
    collectCoins: 0,
    collectXp: 185,
    accentHex: '#7d563c',
    penGroundStyle: 'snow',
    description: 'Frosty pen resident eating 2 Oats for spiced Winter Milk.',
  },
  yak: {
    type: 'yak',
    name: 'Yak',
    unlockLevel: 11,
    cost: 3_600,
    preferredCrop: 'cabbage',
    feedQty: 2,
    productId: 'yak_wool',
    productName: 'Yak Wool',
    productionMs: 180_000,
    collectCoins: 0,
    collectXp: 205,
    accentHex: '#3d302a',
    penGroundStyle: 'stone',
    description: 'Shaggy mountain friend eating 2 Cabbages for thick Yak Wool.',
  },
  emu: {
    type: 'emu',
    name: 'Emu',
    unlockLevel: 12,
    cost: 3_950,
    preferredCrop: 'zucchini',
    feedQty: 2,
    productId: 'emu_oil',
    productName: 'Emu Oil',
    productionMs: 190_000,
    collectCoins: 0,
    collectXp: 220,
    accentHex: '#635346',
    penGroundStyle: 'hay',
    description: 'Swift runner eating 2 Zucchini for restorative Emu Oil.',
  },
  deer: {
    type: 'deer',
    name: 'Deer',
    unlockLevel: 13,
    cost: 4_400,
    preferredCrop: 'bell_pepper',
    feedQty: 2,
    productId: 'forest_berries',
    productName: 'Forest Berries',
    productionMs: 210_000,
    collectCoins: 0,
    collectXp: 240,
    accentHex: '#a36e42',
    penGroundStyle: 'forest',
    description: 'Gentle woodland deer gathering rare Forest Berries.',
  },
  fox: {
    type: 'fox',
    name: 'Fox',
    unlockLevel: 14,
    cost: 4_850,
    preferredCrop: 'eggplant',
    feedQty: 1,
    productId: 'wild_herbs',
    productName: 'Wild Herbs',
    productionMs: 200_000,
    collectCoins: 0,
    collectXp: 255,
    accentHex: '#d45e28',
    penGroundStyle: 'forest',
    description: 'Clever russet fox foraging fragrant Wild Herbs.',
  },
  koi: {
    type: 'koi',
    name: 'Koi Carp',
    unlockLevel: 16,
    cost: 5_800,
    preferredCrop: 'hops',
    feedQty: 1,
    productId: 'fresh_caviar',
    productName: 'Fresh Caviar',
    productionMs: 240_000,
    collectCoins: 0,
    collectXp: 310,
    accentHex: '#e86a38',
    penGroundStyle: 'water',
    isAquatic: true,
    description: 'Swims in a stone pond pen producing prized Fresh Caviar.',
  },
};

export const ANIMAL_PRODUCTS: Record<AnimalProductId, AnimalProductDefinition> = {
  eggs: { id: 'eggs', name: 'Eggs', sellPrice: 28, fromAnimal: 'chicken', accentHex: '#f5d98a' },
  duck_eggs: { id: 'duck_eggs', name: 'Duck Eggs', sellPrice: 46, fromAnimal: 'duck', accentHex: '#e6eff5' },
  honey: { id: 'honey', name: 'Honey', sellPrice: 72, fromAnimal: 'beehive', accentHex: '#e8a21e' },
  angora_fur: { id: 'angora_fur', name: 'Angora Fur', sellPrice: 76, fromAnimal: 'rabbit', accentHex: '#f0e5db' },
  truffles: { id: 'truffles', name: 'Truffles', sellPrice: 120, fromAnimal: 'pig', accentHex: '#8a6246' },
  turkey_feathers: { id: 'turkey_feathers', name: 'Turkey Feathers', sellPrice: 82, fromAnimal: 'turkey', accentHex: '#b36236' },
  goose_eggs: { id: 'goose_eggs', name: 'Goose Eggs', sellPrice: 98, fromAnimal: 'goose', accentHex: '#ede8da' },
  wool: { id: 'wool', name: 'Wool', sellPrice: 112, fromAnimal: 'sheep', accentHex: '#f2ead8' },
  goat_milk: { id: 'goat_milk', name: 'Goat Milk', sellPrice: 138, fromAnimal: 'goat', accentHex: '#f5ead6' },
  milk: { id: 'milk', name: 'Milk', sellPrice: 235, fromAnimal: 'cow', accentHex: '#e6f2fa' },
  saddle_oil: {
    id: 'saddle_oil',
    name: 'Saddle Oil',
    sellPrice: 165,
    fromAnimal: 'donkey',
    accentHex: '#8c693e',
    description: 'Use with the Compost tool as Heavy Compost (cuts crop time 50%!).',
  },
  ostrich_egg: { id: 'ostrich_egg', name: 'Giant Ostrich Egg', sellPrice: 315, fromAnimal: 'ostrich', accentHex: '#f2ebd9' },
  fine_fleece: { id: 'fine_fleece', name: 'Fine Fleece', sellPrice: 215, fromAnimal: 'alpaca', accentHex: '#d9b58e' },
  llama_wool: { id: 'llama_wool', name: 'Llama Wool', sellPrice: 230, fromAnimal: 'llama', accentHex: '#d4b898' },
  rich_compost: {
    id: 'rich_compost',
    name: 'Rich Compost',
    sellPrice: 155,
    fromAnimal: 'horse',
    accentHex: '#63432c',
    description: 'Use with the Compost tool to cut crop grow time by 50%.',
  },
  buffalo_milk: { id: 'buffalo_milk', name: 'Buffalo Milk', sellPrice: 265, fromAnimal: 'buffalo', accentHex: '#f5f2e9' },
  peacock_feathers: { id: 'peacock_feathers', name: 'Peacock Feathers', sellPrice: 295, fromAnimal: 'peacock', accentHex: '#209ea6' },
  winter_milk: { id: 'winter_milk', name: 'Winter Milk', sellPrice: 365, fromAnimal: 'reindeer', accentHex: '#d7eaf5' },
  yak_wool: { id: 'yak_wool', name: 'Yak Wool', sellPrice: 340, fromAnimal: 'yak', accentHex: '#594a42' },
  emu_oil: { id: 'emu_oil', name: 'Emu Oil', sellPrice: 390, fromAnimal: 'emu', accentHex: '#c9a672' },
  forest_berries: { id: 'forest_berries', name: 'Forest Berries', sellPrice: 445, fromAnimal: 'deer', accentHex: '#8d3e6e' },
  wild_herbs: { id: 'wild_herbs', name: 'Wild Herbs', sellPrice: 410, fromAnimal: 'fox', accentHex: '#519c5a' },
  fresh_caviar: { id: 'fresh_caviar', name: 'Fresh Caviar', sellPrice: 540, fromAnimal: 'koi', accentHex: '#2e2b33' },
};

export function createEmptyProductMap(fill = 0): Record<AnimalProductId, number> {
  const out = {} as Record<AnimalProductId, number>;
  for (const id of PRODUCT_ORDER) out[id] = fill;
  return out;
}

const NAME_POOL: Record<AnimalType, string[]> = {
  chicken: ['Cluckers', 'Nugget', 'Sunny', 'Pecky', 'Pip', 'Waffles', 'Goldie', 'Penny'],
  duck: ['Puddles', 'Quackers', 'Waddles', 'Mallory', 'Ducky', 'Pebbles', 'Splash', 'Ripple'],
  beehive: ['Clover Hive', 'Meadow Comb', 'Amber Box', 'Nectar Nook', 'Buzz Barn', 'Sun Apiary'],
  rabbit: ['Thumper', 'Clover', 'Mochi', 'Cotton', 'Nibbles', 'Snowball', 'Hazel', 'Bunbun'],
  pig: ['Wilbur', 'Rosie', 'Porky', 'Truffle', 'Biscuit', 'Hamlet', 'Peaches', 'Snouts'],
  turkey: ['Gobbles', 'Maple', 'Acorn', 'Rusty', 'Cranberry', 'Tom', 'Copper', 'Plume'],
  goose: ['Honker', 'Gander', 'Pearl', 'Puddle', 'Biscuit', 'Taffy', 'Waddle', 'Silver'],
  sheep: ['Woolly', 'Cloud', 'Mallow', 'Cotton', 'Puff', 'Dolly', 'Floss', 'Clover'],
  goat: ['Billy', 'Nanny', 'Bramble', 'Pebble', 'Hazel', 'Ziggy', 'Juniper', 'Buck'],
  cow: ['Daisy', 'Bessie', 'Buttercup', 'Mabel', 'Mocha', 'Patches', 'Cream', 'Spot'],
  donkey: ['Barnaby', 'Clover', 'Dusty', 'Theo', 'Eeyore', 'Pebble', 'Milo', 'Bramble'],
  ostrich: ['Stride', 'Pippin', 'Saffron', 'Echo', 'Dune', 'Pepper', 'Longlegs', 'Nova'],
  alpaca: ['Paco', 'Caramel', 'Toffee', 'Luma', 'Mochi', 'Cinnamon', 'Fleece', 'Chai'],
  llama: ['Kuzco', 'Tango', 'Mochi', 'Pacha', 'Breezy', 'Alba', 'Sienna', 'Lima'],
  horse: ['Chestnut', 'Maple', 'Rusty', 'Clover', 'Scout', 'Sienna', 'Bramble', 'Cinnamon'],
  buffalo: ['Bison', 'Boulder', 'Thunder', 'Timber', 'Kodak', 'Sable', 'Summit', 'Atlas'],
  peacock: ['Azure', 'Emerald', 'Sapphire', 'Plume', 'Raja', 'Jewel', 'Iris', 'Cobalt'],
  reindeer: ['Dasher', 'Comet', 'Blitzen', 'Tundra', 'Pine', 'Frost', 'Holly', 'Jingle'],
  yak: ['Everest', 'Yeti', 'Sherpa', 'Tibet', 'Woolly', 'Alpine', 'Summit', 'Crag'],
  emu: ['Outback', 'Boomer', 'Dusk', 'Skippy', 'Strider', 'Redgum', 'Dusty', 'Wren'],
  deer: ['Bambi', 'Fern', 'Willow', 'Rowan', 'Cedar', 'Meadow', 'Briar', 'Fawn'],
  fox: ['Russet', 'Ember', 'Copper', 'Vixen', 'Kitsune', 'Cinder', 'Autumn', 'Pip'],
  koi: ['Kohaku', 'Sanke', 'Yamabuki', 'Showa', 'Lotus', 'Ripple', 'Coral', 'Jade'],
};

export function pickAnimalName(type: AnimalType, existingCount: number): string {
  const pool = NAME_POOL[type];
  const base = pool[existingCount % pool.length];
  return existingCount >= pool.length ? `${base} ${Math.floor(existingCount / pool.length) + 1}` : base;
}

export function createAnimalId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `ani_${Date.now().toString(36)}_${rand}`;
}

export function hasFlowerBoostForBees(plots?: FarmPlot[]): boolean {
  if (!plots || plots.length === 0) return false;
  return plots.some(
    (p) =>
      p.unlocked &&
      (p.cropId === 'sunflower' || p.cropId === 'lavender') &&
      (p.state === 'planted' || p.state === 'watered' || p.state === 'ready'),
  );
}

export interface AnimalProductionInfo {
  state: AnimalState;
  progress: number; // 0..1
  remainingMs: number;
  isReady: boolean;
  beeBoosted?: boolean;
}

export function getAnimalProduction(
  animal: FarmAnimal,
  now: number = Date.now(),
  plots?: FarmPlot[],
): AnimalProductionInfo {
  const def = ANIMALS[animal.type];
  const beeBoosted = animal.type === 'beehive' && hasFlowerBoostForBees(plots);
  const duration = beeBoosted ? Math.round(def.productionMs * 0.75) : def.productionMs;

  if (animal.type === 'beehive') {
    const start = animal.fedAt ?? now - duration;
    const elapsed = Math.max(0, now - start);
    const progress = Math.min(1, elapsed / duration);
    const remainingMs = Math.max(0, duration - elapsed);
    const isReady = animal.state === 'ready' || progress >= 1;
    return {
      state: isReady ? 'ready' : 'producing',
      progress: isReady ? 1 : progress,
      remainingMs: isReady ? 0 : remainingMs,
      isReady,
      beeBoosted,
    };
  }

  if (animal.state === 'hungry' || animal.fedAt === null) {
    return { state: 'hungry', progress: 0, remainingMs: 0, isReady: false };
  }
  if (animal.state === 'ready') {
    return { state: 'ready', progress: 1, remainingMs: 0, isReady: true };
  }
  const elapsed = Math.max(0, now - animal.fedAt);
  const progress = Math.min(1, elapsed / duration);
  const remainingMs = Math.max(0, duration - elapsed);
  const isReady = progress >= 1;
  return {
    state: isReady ? 'ready' : 'producing',
    progress,
    remainingMs,
    isReady,
  };
}

export function createStarterAnimals(): FarmAnimal[] {
  const chickenCenter = getPenSlotCenter('chicken');
  return [
    {
      id: 'ani_starter_chicken',
      type: 'chicken',
      name: 'Cluckers',
      state: 'ready',
      fedAt: Date.now() - 30_000,
      x: Number((chickenCenter.x + 0.4).toFixed(2)),
      z: Number((chickenCenter.z + 0.3).toFixed(2)),
    },
  ];
}
