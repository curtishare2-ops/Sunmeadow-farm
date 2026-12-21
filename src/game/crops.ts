import { CropDefinition, CropId, CropStage, FarmPlot, WATERED_SPEED_MULTIPLIER } from './types';

export const CROP_ORDER: CropId[] = [
  'wheat',
  'potato',
  'onion',
  'corn',
  'garlic',
  'mint',
  'radish',
  'tomato',
  'spinach',
  'carrot',
  'cabbage',
  'sweet_peas',
  'soybean',
  'chili',
  'strawberry',
  'pumpkin',
  'watermelon',
  'broccoli',
  'sugarcane',
  'grape',
  'sunflower',
  'zucchini',
  'cotton',
  'pineapple',
  'blueberry',
  'lavender',
  'bell_pepper',
  'coffee',
  'oats',
  'eggplant',
  'hops',
  'vanilla_orchid',
];

export const COMPOST_SPEED_MULTIPLIER = 0.5;

// Hardcore balanced economy: raw crop sell prices stay barely above seed cost (~1.08x-1.18x)
// so crafting buildings & Town Orders drive meaningful farm profits!
export const CROPS: Record<CropId, CropDefinition> = {
  wheat: {
    id: 'wheat',
    name: 'Wheat',
    unlockLevel: 1,
    growMs: 15_000,
    seedCost: 12,
    sellPrice: 14,
    xpReward: 12,
    accentHex: '#e6b43c',
    darkHex: '#9c7116',
    startSeeds: 8,
    description: 'Staple golden grain (15s). Grind into Flour for real profit.',
  },
  corn: {
    id: 'corn',
    name: 'Corn',
    unlockLevel: 1,
    growMs: 40_000,
    seedCost: 28,
    sellPrice: 32,
    xpReward: 24,
    accentHex: '#f2ca38',
    darkHex: '#4f8233',
    startSeeds: 4,
    description: 'Sunny stalks (40s). Sheep, ducks & turkeys love it.',
  },
  carrot: {
    id: 'carrot',
    name: 'Carrots',
    unlockLevel: 1,
    growMs: 75_000,
    seedCost: 48,
    sellPrice: 54,
    xpReward: 42,
    accentHex: '#e8782c',
    darkHex: '#3c7a3e',
    startSeeds: 2,
    description: 'Crisp orange roots (75s). Favorite of pigs, rabbits & ponies.',
  },
  potato: {
    id: 'potato',
    name: 'Potatoes',
    unlockLevel: 2,
    growMs: 30_000,
    seedCost: 22,
    sellPrice: 25,
    xpReward: 22,
    accentHex: '#c4965a',
    darkHex: '#4b7d3b',
    startSeeds: 0,
    description: 'Hearty root mounds (30s). Key for Golden Hashbrowns.',
  },
  onion: {
    id: 'onion',
    name: 'Onions',
    unlockLevel: 2,
    growMs: 45_000,
    seedCost: 26,
    sellPrice: 30,
    xpReward: 26,
    accentHex: '#c87d4b',
    darkHex: '#4f8541',
    startSeeds: 0,
    description: 'Golden bulbs with tall green shoots (45s). Great for Kimchi.',
  },
  garlic: {
    id: 'garlic',
    name: 'Garlic',
    unlockLevel: 2,
    growMs: 55_000,
    seedCost: 34,
    sellPrice: 39,
    xpReward: 32,
    accentHex: '#efe6d5',
    darkHex: '#598249',
    startSeeds: 0,
    description: 'Aromatic white cloves (55s). Key for Garlic Herb Bread.',
  },
  radish: {
    id: 'radish',
    name: 'Radishes',
    unlockLevel: 2,
    growMs: 60_000,
    seedCost: 38,
    sellPrice: 44,
    xpReward: 36,
    accentHex: '#d93f66',
    darkHex: '#3d7d38',
    startSeeds: 0,
    description: 'Crisp ruby roots (1m). Donkeys love them & great in stir-fry.',
  },
  strawberry: {
    id: 'strawberry',
    name: 'Strawberries',
    unlockLevel: 2,
    growMs: 180_000,
    seedCost: 95,
    sellPrice: 108,
    xpReward: 80,
    accentHex: '#d93d4a',
    darkHex: '#32733a',
    startSeeds: 1,
    description: 'Sweet ruby berries (3m). Craft into Jam or Gelato!',
  },
  mint: {
    id: 'mint',
    name: 'Mint',
    unlockLevel: 3,
    growMs: 35_000,
    seedCost: 24,
    sellPrice: 28,
    xpReward: 24,
    accentHex: '#4ec47d',
    darkHex: '#287a4b',
    startSeeds: 0,
    description: 'Cooling emerald herb sprigs (35s). Used in Mint Cream.',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomatoes',
    unlockLevel: 3,
    growMs: 60_000,
    seedCost: 42,
    sellPrice: 48,
    xpReward: 36,
    accentHex: '#db3c2c',
    darkHex: '#356b2e',
    startSeeds: 0,
    description: 'Vine-ripened red clusters on wooden stakes (1m).',
  },
  spinach: {
    id: 'spinach',
    name: 'Spinach',
    unlockLevel: 3,
    growMs: 75_000,
    seedCost: 46,
    sellPrice: 52,
    xpReward: 42,
    accentHex: '#3e8c45',
    darkHex: '#245c2a',
    startSeeds: 0,
    description: 'Leafy emerald greens (75s). Llamas munch it happily.',
  },
  cabbage: {
    id: 'cabbage',
    name: 'Cabbage',
    unlockLevel: 3,
    growMs: 85_000,
    seedCost: 50,
    sellPrice: 57,
    xpReward: 46,
    accentHex: '#6cb359',
    darkHex: '#3c7a36',
    startSeeds: 0,
    description: 'Layered crisp green heads (85s). For Kimchi & buffalo.',
  },
  soybean: {
    id: 'soybean',
    name: 'Soybeans',
    unlockLevel: 3,
    growMs: 90_000,
    seedCost: 52,
    sellPrice: 60,
    xpReward: 44,
    accentHex: '#7fb547',
    darkHex: '#3d6923',
    startSeeds: 0,
    description: 'Protein-rich pods milled into Soy Feed (90s).',
  },
  sweet_peas: {
    id: 'sweet_peas',
    name: 'Sweet Peas',
    unlockLevel: 4,
    growMs: 120_000,
    seedCost: 68,
    sellPrice: 78,
    xpReward: 62,
    accentHex: '#78bf4e',
    darkHex: '#356926',
    startSeeds: 0,
    description: 'Climbing trellis pods (2m). Geese adore Sweet Peas.',
  },
  chili: {
    id: 'chili',
    name: 'Chili Peppers',
    unlockLevel: 4,
    growMs: 95_000,
    seedCost: 58,
    sellPrice: 66,
    xpReward: 52,
    accentHex: '#d92f26',
    darkHex: '#2f6e32',
    startSeeds: 0,
    description: 'Fiery crimson peppers (95s). For Salsa & Kimchi.',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkins',
    unlockLevel: 4,
    growMs: 240_000,
    seedCost: 115,
    sellPrice: 132,
    xpReward: 98,
    accentHex: '#e6751c',
    darkHex: '#386b32',
    startSeeds: 0,
    description: 'Big ribbed orange gourds (4m). Bake into Honey Pumpkin Pie.',
  },
  watermelon: {
    id: 'watermelon',
    name: 'Watermelon',
    unlockLevel: 5,
    growMs: 260_000,
    seedCost: 120,
    sellPrice: 138,
    xpReward: 105,
    accentHex: '#3d8f44',
    darkHex: '#205226',
    startSeeds: 0,
    description: 'Big striped sweet gourds (4m). Pressed into Melon Cooler.',
  },
  sugarcane: {
    id: 'sugarcane',
    name: 'Sugarcane',
    unlockLevel: 5,
    growMs: 300_000,
    seedCost: 130,
    sellPrice: 150,
    xpReward: 112,
    accentHex: '#79c255',
    darkHex: '#3f7a2c',
    startSeeds: 0,
    description: 'Tall segmented sweet stalks milled into Sugar (5m).',
  },
  broccoli: {
    id: 'broccoli',
    name: 'Broccoli',
    unlockLevel: 6,
    growMs: 240_000,
    seedCost: 118,
    sellPrice: 136,
    xpReward: 110,
    accentHex: '#3b823f',
    darkHex: '#1f4f23',
    startSeeds: 0,
    description: 'Crisp emerald florets (4m). Used in Garden Stir-Fry.',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Sunflowers',
    unlockLevel: 6,
    growMs: 360_000,
    seedCost: 150,
    sellPrice: 172,
    xpReward: 130,
    accentHex: '#f5c52b',
    darkHex: '#5e4219',
    startSeeds: 0,
    description: 'Tall golden blooms (6m). Boosts Honeybee Hives!',
  },
  grape: {
    id: 'grape',
    name: 'Grapes',
    unlockLevel: 6,
    growMs: 320_000,
    seedCost: 140,
    sellPrice: 162,
    xpReward: 120,
    accentHex: '#7d3ca6',
    darkHex: '#3f7332',
    startSeeds: 0,
    description: 'Purple clusters on trellises (5m). Pressed at the Winery.',
  },
  cotton: {
    id: 'cotton',
    name: 'Cotton',
    unlockLevel: 7,
    growMs: 480_000,
    seedCost: 185,
    sellPrice: 212,
    xpReward: 155,
    accentHex: '#f2ece1',
    darkHex: '#526b44',
    startSeeds: 0,
    description: 'Fluffy white bolls woven into Fabric at the Loom (8m).',
  },
  pineapple: {
    id: 'pineapple',
    name: 'Pineapples',
    unlockLevel: 7,
    growMs: 420_000,
    seedCost: 170,
    sellPrice: 195,
    xpReward: 145,
    accentHex: '#e6a825',
    darkHex: '#3b823c',
    startSeeds: 0,
    description: 'Golden tropical fruit (7m). For Tropical Sorbet.',
  },
  zucchini: {
    id: 'zucchini',
    name: 'Zucchini',
    unlockLevel: 8,
    growMs: 360_000,
    seedCost: 160,
    sellPrice: 184,
    xpReward: 150,
    accentHex: '#4f9c42',
    darkHex: '#285c23',
    startSeeds: 0,
    description: 'Sleek green squash (6m). Emus & stir-fry chefs love it.',
  },
  blueberry: {
    id: 'blueberry',
    name: 'Blueberries',
    unlockLevel: 8,
    growMs: 600_000,
    seedCost: 220,
    sellPrice: 252,
    xpReward: 185,
    accentHex: '#4463b8',
    darkHex: '#2c5439',
    startSeeds: 0,
    description: 'Plump dark berry clusters pressed into Jam (10m).',
  },
  lavender: {
    id: 'lavender',
    name: 'Lavender',
    unlockLevel: 9,
    growMs: 720_000,
    seedCost: 255,
    sellPrice: 292,
    xpReward: 215,
    accentHex: '#9c6ad6',
    darkHex: '#4a6b48',
    startSeeds: 0,
    description: 'Fragrant purple rows (12m). Boosts Honeybee Hives!',
  },
  bell_pepper: {
    id: 'bell_pepper',
    name: 'Bell Peppers',
    unlockLevel: 10,
    growMs: 480_000,
    seedCost: 205,
    sellPrice: 235,
    xpReward: 195,
    accentHex: '#e6b82e',
    darkHex: '#356b2e',
    startSeeds: 0,
    description: 'Crisp sunny yellow peppers (8m). Deer love them!',
  },
  coffee: {
    id: 'coffee',
    name: 'Coffee Beans',
    unlockLevel: 10,
    growMs: 900_000,
    seedCost: 310,
    sellPrice: 356,
    xpReward: 260,
    accentHex: '#7d442d',
    darkHex: '#214d28',
    startSeeds: 0,
    description: 'Glossy red cherries brewed into Iced Lattes (15m).',
  },
  oats: {
    id: 'oats',
    name: 'Oats',
    unlockLevel: 12,
    growMs: 600_000,
    seedCost: 245,
    sellPrice: 280,
    xpReward: 235,
    accentHex: '#d9c282',
    darkHex: '#7d693a',
    startSeeds: 0,
    description: 'Wholesome golden grain (10m). Bake into Oatmeal Cookies.',
  },
  eggplant: {
    id: 'eggplant',
    name: 'Eggplant',
    unlockLevel: 14,
    growMs: 900_000,
    seedCost: 330,
    sellPrice: 378,
    xpReward: 310,
    accentHex: '#5c2d82',
    darkHex: '#2f6132',
    startSeeds: 0,
    description: 'Glossy violet fruit (15m). Star of Eggplant Parmesan.',
  },
  hops: {
    id: 'hops',
    name: 'Hops',
    unlockLevel: 16,
    growMs: 1_200_000,
    seedCost: 420,
    sellPrice: 482,
    xpReward: 380,
    accentHex: '#80ad42',
    darkHex: '#426122',
    startSeeds: 0,
    description: 'Tall bines of green cones (20m). Brewed into Craft Ale.',
  },
  vanilla_orchid: {
    id: 'vanilla_orchid',
    name: 'Vanilla Orchid',
    unlockLevel: 20,
    growMs: 1_800_000,
    seedCost: 620,
    sellPrice: 710,
    xpReward: 520,
    accentHex: '#f5e6c8',
    darkHex: '#4f7a38',
    startSeeds: 0,
    description: 'Rare ivory orchid pods (30m). For luxury Vanilla Gelato.',
  },
};

export function createEmptyCropMap(fill = 0): Record<CropId, number> {
  const out = {} as Record<CropId, number>;
  for (const id of CROP_ORDER) out[id] = fill;
  return out;
}

export function getEffectiveGrowMs(
  cropId: CropId,
  isWatered: boolean,
  isFertilized = false,
): number {
  let duration = CROPS[cropId].growMs;
  if (isWatered) duration *= WATERED_SPEED_MULTIPLIER;
  if (isFertilized) duration *= COMPOST_SPEED_MULTIPLIER;
  return Math.max(4_000, Math.round(duration));
}

export interface PlotGrowthInfo {
  progress: number; // 0..1
  remainingMs: number;
  stage: CropStage; // 0 seedling, 1 sprouting, 2 mature
  isReady: boolean;
}

export function getPlotGrowth(plot: FarmPlot, now: number = Date.now()): PlotGrowthInfo {
  if (!plot.cropId || (plot.state !== 'planted' && plot.state !== 'watered' && plot.state !== 'ready')) {
    return { progress: 0, remainingMs: 0, stage: 0, isReady: false };
  }
  if (plot.state === 'ready') {
    return { progress: 1, remainingMs: 0, stage: 2, isReady: true };
  }
  const plantedAt = plot.plantedAt ?? now;
  const duration = getEffectiveGrowMs(
    plot.cropId,
    plot.state === 'watered' || plot.wateredAt !== null,
    Boolean(plot.fertilized),
  );
  const elapsed = Math.max(0, now - plantedAt);
  const progress = Math.min(1, elapsed / duration);
  const remainingMs = Math.max(0, duration - elapsed);
  const stage: CropStage = progress >= 1 ? 2 : progress >= 0.45 ? 1 : 0;
  return {
    progress,
    remainingMs,
    stage,
    isReady: progress >= 1,
  };
}

export function formatRemaining(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  if (totalSeconds <= 0) return 'Ready';
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

export function formatGrowDuration(ms: number): string {
  if (ms < 60_000) return `${Math.round(ms / 1000)}s`;
  const mins = Math.round(ms / 60_000);
  return `${mins}m`;
}

export function getXpForNextLevel(level: number): number {
  return 100 + (level - 1) * 75;
}

export function computeLevelFromTotalXp(totalXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
} {
  let level = 1;
  let remaining = Math.max(0, totalXp);
  while (level < 500) {
    const needed = getXpForNextLevel(level);
    if (remaining < needed) {
      return {
        level,
        currentLevelXp: remaining,
        nextLevelXp: needed,
        progress: needed > 0 ? remaining / needed : 0,
      };
    }
    remaining -= needed;
    level += 1;
  }
  return { level: 500, currentLevelXp: 0, nextLevelXp: 1000, progress: 1 };
}

export function getPlotUnlockCost(x: number, z: number, totalUnlocked: number): number {
  const distFromCenter = Math.max(Math.abs(x - 15.5), Math.abs(z - 15.5));
  const ring = Math.max(0, Math.floor(distFromCenter - 1.5));
  return 120 + ring * 110 + Math.max(0, totalUnlocked - 16) * 14;
}
