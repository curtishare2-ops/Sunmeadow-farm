import {
  ANIMAL_PRODUCTS,
  createEmptyProductMap,
  ensurePensForAnimals,
  getPenSlotCenter,
  PRODUCT_ORDER,
} from './animals';
import { CRAFTED_ITEMS, CRAFTED_ORDER, createEmptyCraftedMap } from './buildings';
import { createEmptyCropMap, CROP_ORDER, CROPS } from './crops';
import { createDefaultHouse } from './house';
import {
  AnimalProductId,
  CraftedItemId,
  CropId,
  DailyHelps,
  FarmAnimal,
  FarmPlot,
  GRID_SIZE,
  Inventory,
  MarketItemId,
  PlayerProfile,
} from './types';

export const MAX_STALL_SLOTS = 4;
export const MAX_DAILY_HELPS_PER_FRIEND = 5;
export const HELP_REWARD_COINS = 25;
export const HELP_REWARD_XP = 15;
export const MAX_RECENT_HELPERS = 15;

export const MARKET_STALL_POS = { x: 5.4, z: 44.2 };

export interface MarketItemMeta {
  id: MarketItemId;
  category: 'crops' | 'products' | 'crafted';
  name: string;
  basePrice: number;
}

export const ALL_MARKET_ITEM_IDS: MarketItemId[] = [
  ...CROP_ORDER,
  ...PRODUCT_ORDER,
  ...CRAFTED_ORDER,
];

export function getMarketItemMeta(itemId: MarketItemId): MarketItemMeta {
  if (CROP_ORDER.includes(itemId as CropId)) {
    const def = CROPS[itemId as CropId];
    return { id: itemId, category: 'crops', name: def.name, basePrice: def.sellPrice };
  }
  if (PRODUCT_ORDER.includes(itemId as AnimalProductId)) {
    const def = ANIMAL_PRODUCTS[itemId as AnimalProductId];
    return { id: itemId, category: 'products', name: def.name, basePrice: def.sellPrice };
  }
  const def = CRAFTED_ITEMS[itemId as CraftedItemId];
  return { id: itemId, category: 'crafted', name: def.name, basePrice: def.sellPrice };
}

export function getInventoryQtyForItem(inventory: Inventory, itemId: MarketItemId): number {
  const meta = getMarketItemMeta(itemId);
  if (meta.category === 'crops') return inventory.crops[itemId as CropId] ?? 0;
  if (meta.category === 'products') return inventory.products?.[itemId as AnimalProductId] ?? 0;
  return inventory.crafted?.[itemId as CraftedItemId] ?? 0;
}

export function adjustInventoryItem(
  inventory: Inventory,
  itemId: MarketItemId,
  delta: number,
): Inventory {
  const meta = getMarketItemMeta(itemId);
  const next: Inventory = {
    seeds: { ...createEmptyCropMap(), ...inventory.seeds },
    crops: { ...createEmptyCropMap(), ...inventory.crops },
    products: { ...createEmptyProductMap(), ...inventory.products },
    crafted: { ...createEmptyCraftedMap(), ...inventory.crafted },
  };
  if (meta.category === 'crops') {
    const id = itemId as CropId;
    next.crops[id] = Math.max(0, (next.crops[id] ?? 0) + delta);
  } else if (meta.category === 'products') {
    const id = itemId as AnimalProductId;
    next.products[id] = Math.max(0, (next.products[id] ?? 0) + delta);
  } else {
    const id = itemId as CraftedItemId;
    next.crafted[id] = Math.max(0, (next.crafted[id] ?? 0) + delta);
  }
  return next;
}

export function getTodayDateKey(now: number = Date.now()): string {
  const d = new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getHelpsUsedToday(dailyHelps: DailyHelps | undefined, friendUid: string, now: number = Date.now()): number {
  const today = getTodayDateKey(now);
  if (!dailyHelps || dailyHelps.dateKey !== today) return 0;
  return dailyHelps.counts?.[friendUid] ?? 0;
}

export function getRemainingHelpsToday(
  dailyHelps: DailyHelps | undefined,
  friendUid: string,
  now: number = Date.now(),
): number {
  return Math.max(0, MAX_DAILY_HELPS_PER_FRIEND - getHelpsUsedToday(dailyHelps, friendUid, now));
}

export function incrementDailyHelp(
  dailyHelps: DailyHelps | undefined,
  friendUid: string,
  now: number = Date.now(),
): DailyHelps {
  const today = getTodayDateKey(now);
  const baseCounts =
    dailyHelps && dailyHelps.dateKey === today ? { ...dailyHelps.counts } : {};
  baseCounts[friendUid] = (baseCounts[friendUid] ?? 0) + 1;
  return { dateKey: today, counts: baseCounts };
}

export function createListingId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `lst_${Date.now().toString(36)}_${rand}`;
}

function buildNeighborGrid(
  unlockRange: { minX: number; maxX: number; minZ: number; maxZ: number },
  setup: (x: number, z: number, now: number) => Partial<FarmPlot> | null,
  now: number,
): FarmPlot[] {
  const plots: FarmPlot[] = [];
  for (let z = 0; z < GRID_SIZE; z += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const unlocked =
        x >= unlockRange.minX &&
        x <= unlockRange.maxX &&
        z >= unlockRange.minZ &&
        z <= unlockRange.maxZ;
      const base: FarmPlot = {
        x,
        z,
        unlocked,
        state: 'empty',
        cropId: null,
        plantedAt: null,
        wateredAt: null,
      };
      if (unlocked) {
        const extra = setup(x, z, now);
        if (extra) Object.assign(base, extra);
      }
      plots.push(base);
    }
  }
  return plots;
}

function placeInPen(
  id: string,
  type: FarmAnimal['type'],
  name: string,
  state: FarmAnimal['state'],
  fedAt: number | null,
  dx = 0,
  dz = 0,
): FarmAnimal {
  const c = getPenSlotCenter(type);
  return { id, type, name, state, fedAt, x: Number((c.x + dx).toFixed(2)), z: Number((c.z + dz).toFixed(2)) };
}

export const MOCK_NEIGHBOR_UIDS = ['mock_sunny_acres', 'mock_maple_hollow'] as const;

export function createMockNeighborFarms(now: number = Date.now()): Record<string, PlayerProfile> {
  const sunnyAnimals: FarmAnimal[] = [
    placeInPen('sa_chk_1', 'chicken', 'Pip', 'hungry', null, -0.6, -0.4),
    placeInPen('sa_chk_2', 'chicken', 'Sunny', 'ready', now - 30_000, 0.7, 0.5),
    placeInPen('sa_dck_1', 'duck', 'Puddles', 'hungry', null, 0.2, 0.4),
    placeInPen('sa_rab_1', 'rabbit', 'Cotton', 'ready', now - 50_000, -0.3, 0.3),
    placeInPen('sa_bee_1', 'beehive', 'Clover Hive', 'ready', now - 70_000, 0.0, 0.0),
    placeInPen('sa_pig_1', 'pig', 'Rosie', 'hungry', null, -0.4, 0.2),
    placeInPen('sa_shp_1', 'sheep', 'Cloud', 'producing', now - 15_000, 0.4, -0.2),
    placeInPen('sa_dnk_1', 'donkey', 'Barnaby', 'ready', now - 120_000, 0.2, 0.2),
  ];

  const sunny: PlayerProfile = {
    uid: 'mock_sunny_acres',
    displayName: 'Sunny Acres',
    friendCode: 'SUNNY1',
    coins: 2450,
    gems: 40,
    xp: 920,
    level: 5,
    inventory: {
      seeds: { ...createEmptyCropMap(), wheat: 10, corn: 6, carrot: 4, onion: 4, radish: 4, garlic: 3, potato: 4, strawberry: 2, tomato: 2 },
      crops: { ...createEmptyCropMap(), wheat: 8, corn: 5, carrot: 3, onion: 4, radish: 3, garlic: 2, potato: 4, strawberry: 1, tomato: 2, watermelon: 2 },
      products: { ...createEmptyProductMap(), eggs: 4, duck_eggs: 2, honey: 1, truffles: 1, wool: 2, angora_fur: 2, saddle_oil: 1 },
      crafted: { ...createEmptyCraftedMap(), flour: 3, bread: 2, garlic_herb_bread: 1, golden_hashbrowns: 1 },
    },
    plots: buildNeighborGrid(
      { minX: 12, maxX: 19, minZ: 12, maxZ: 19 },
      (x, z) => {
        if (z === 12 && x >= 12 && x <= 14) return { state: 'planted', cropId: 'carrot', plantedAt: now - 10_000, wateredAt: null };
        if (z === 13 && (x === 12 || x === 13)) return { state: 'planted', cropId: 'radish', plantedAt: now - 5_000, wateredAt: null };
        if (z === 13 && x === 14) return { state: 'planted', cropId: 'spinach', plantedAt: now - 8_000, wateredAt: null };
        if (z === 14 && x >= 12 && x <= 15) return { state: 'ready', cropId: 'wheat', plantedAt: now - 25_000, wateredAt: now - 20_000 };
        if (z === 15 && (x === 13 || x === 14)) return { state: 'ready', cropId: 'watermelon', plantedAt: now - 40_000, wateredAt: now - 35_000 };
        if (z === 16 && (x === 12 || x === 13)) return { state: 'ready', cropId: 'sweet_peas', plantedAt: now - 130_000, wateredAt: now - 120_000 };
        if (x === 15 && z >= 12 && z <= 14) return { state: 'plowed' };
        return null;
      },
      now,
    ),
    animals: sunnyAnimals,
    pens: ensurePensForAnimals({ chicken: { species: 'chicken', level: 2 } }, sunnyAnimals),
    house: {
      ...createDefaultHouse(),
      tier: 2,
      sidingColor: 'sage',
      roofColor: 'terracotta',
      trimColor: 'white',
      unlockedSidings: ['cream', 'sage'],
      unlockedRoofs: ['cedar', 'terracotta'],
      unlockedTrims: ['white'],
      addons: ['window_boxes'],
    },
    buildings: [
      {
        id: 'sa_bld_wm',
        type: 'windmill',
        x: -6,
        z: 34,
        rotation: 0,
        queue: [{ recipeId: 'flour', startedAt: now - 6_000, finishAt: now + 14_000 }],
        ready: ['flour'],
      },
      {
        id: 'sa_bld_bk',
        type: 'bakery',
        x: -12,
        z: 34,
        rotation: 0,
        queue: [],
        ready: ['garlic_herb_bread'],
      },
    ],
    friends: [],
    marketListings: [
      { id: 'sa_lst_1', itemId: 'eggs', qty: 2, price: 90, listedAt: now - 120_000 },
      { id: 'sa_lst_2', itemId: 'garlic_herb_bread', qty: 1, price: 420, listedAt: now - 90_000 },
      { id: 'sa_lst_3', itemId: 'watermelon', qty: 2, price: 290, listedAt: now - 60_000 },
      { id: 'sa_lst_4', itemId: 'saddle_oil', qty: 1, price: 185, listedAt: now - 30_000 },
    ],
    dailyHelps: { dateKey: getTodayDateKey(now), counts: {} },
    pendingEarnings: 0,
    recentHelpers: [],
    orders: [],
    dailyQuests: { dateKey: getTodayDateKey(now), quests: [] },
    decorations: [
      { id: 'sa_dec_1', type: 'flower_arch', x: 0, z: 31, rotation: 0 },
      { id: 'sa_dec_2', type: 'lantern_post', x: -3, z: 32, rotation: 0 },
      { id: 'sa_dec_3', type: 'fountain', x: 10, z: 34, rotation: 0 },
      { id: 'sa_dec_4', type: 'blossom_tree', x: -18, z: 34, rotation: 0 },
    ],
    unlockedQuadrants: ['q33', 'q43', 'q34', 'q44'],
    createdAt: now - 86_400_000 * 6,
    updatedAt: now,
  };

  const mapleAnimals: FarmAnimal[] = [
    placeInPen('mh_cow_1', 'cow', 'Daisy', 'hungry', null, -0.5, 0.3),
    placeInPen('mh_buf_1', 'buffalo', 'Boulder', 'ready', now - 80_000, 0.2, -0.4),
    placeInPen('mh_ost_1', 'ostrich', 'Strider', 'producing', now - 20_000, -0.2, 0.4),
    placeInPen('mh_trk_1', 'turkey', 'Gobbles', 'hungry', null, 0.3, -0.2),
    placeInPen('mh_alp_1', 'alpaca', 'Caramel', 'producing', now - 15_000, -0.4, 0.1),
    placeInPen('mh_rnd_1', 'reindeer', 'Comet', 'ready', now - 180_000, 0.0, 0.0),
    placeInPen('mh_pck_1', 'peacock', 'Azure', 'ready', now - 160_000, 0.3, 0.2),
    placeInPen('mh_fox_1', 'fox', 'Russet', 'producing', now - 40_000, -0.2, -0.3),
    placeInPen('mh_koi_1', 'koi', 'Lotus', 'ready', now - 250_000, 0.0, 0.0),
  ];

  const maple: PlayerProfile = {
    uid: 'mock_maple_hollow',
    displayName: 'Maple Hollow',
    friendCode: 'MAPLE2',
    coins: 28_400,
    gems: 85,
    xp: 6_400,
    level: 12,
    inventory: {
      seeds: { ...createEmptyCropMap(), wheat: 12, corn: 8, carrot: 6, strawberry: 6, cabbage: 4, chili: 4, mint: 3, pineapple: 3, grape: 4, oats: 4 },
      crops: { ...createEmptyCropMap(), wheat: 6, corn: 7, cabbage: 4, chili: 3, mint: 4, strawberry: 5, pineapple: 2, grape: 5, broccoli: 3 },
      products: { ...createEmptyProductMap(), eggs: 3, truffles: 2, wool: 3, goat_milk: 2, milk: 4, honey: 2, ostrich_egg: 1, buffalo_milk: 2, winter_milk: 2, peacock_feathers: 2 },
      crafted: { ...createEmptyCraftedMap(), flour: 2, bread: 1, cheese: 2, strawberry_gelato: 2, grape_juice: 2, winter_eggnog: 1 },
    },
    plots: buildNeighborGrid(
      { minX: 12, maxX: 23, minZ: 12, maxZ: 23 },
      (x, z) => {
        if (z === 13 && x >= 12 && x <= 14) return { state: 'planted', cropId: 'strawberry', plantedAt: now - 25_000, wateredAt: null };
        if (z === 13 && x === 15) return { state: 'ready', cropId: 'pineapple', plantedAt: now - 450_000, wateredAt: now - 350_000 };
        if (z === 14 && x >= 14 && x <= 16) return { state: 'planted', cropId: 'broccoli', plantedAt: now - 12_000, wateredAt: null };
        if (z === 14 && x === 17) return { state: 'ready', cropId: 'oats', plantedAt: now - 620_000, wateredAt: now - 580_000 };
        if (z === 15 && x >= 12 && x <= 14) return { state: 'ready', cropId: 'grape', plantedAt: now - 340_000, wateredAt: now - 300_000 };
        if (z === 16 && x >= 13 && x <= 16) return { state: 'ready', cropId: 'mint', plantedAt: now - 50_000, wateredAt: now - 45_000 };
        if (z === 12 && x >= 12 && x <= 15) return { state: 'watered', cropId: 'corn', plantedAt: now - 8_000, wateredAt: now - 7_000 };
        return null;
      },
      now,
    ),
    animals: mapleAnimals,
    pens: ensurePensForAnimals(
      {
        cow: { species: 'cow', level: 3 },
        reindeer: { species: 'reindeer', level: 2 },
        peacock: { species: 'peacock', level: 2 },
      },
      mapleAnimals,
    ),
    house: {
      ...createDefaultHouse(),
      tier: 4,
      sidingColor: 'navy',
      roofColor: 'slate',
      trimColor: 'gold',
      unlockedSidings: ['cream', 'red', 'navy'],
      unlockedRoofs: ['cedar', 'slate'],
      unlockedTrims: ['white', 'gold'],
      addons: ['window_boxes', 'porch_swing', 'weathervane', 'driveway_lamps'],
    },
    buildings: [
      {
        id: 'mh_bld_ic',
        type: 'ice_cream_parlor',
        x: -8,
        z: 34,
        rotation: 0,
        queue: [{ recipeId: 'strawberry_gelato', startedAt: now - 12_000, finishAt: now + 38_000 }],
        ready: ['mint_cream'],
      },
      {
        id: 'mh_bld_wn',
        type: 'winery',
        x: 10,
        z: 34,
        rotation: 0,
        queue: [{ recipeId: 'grape_juice', startedAt: now - 10_000, finishAt: now + 35_000 }],
        ready: ['fiery_salsa'],
      },
      {
        id: 'mh_bld_lm',
        type: 'loom',
        x: -16,
        z: 34,
        rotation: 0,
        queue: [],
        ready: ['peacock_fan'],
      },
    ],
    friends: [],
    marketListings: [
      { id: 'mh_lst_1', itemId: 'winter_milk', qty: 1, price: 395, listedAt: now - 180_000 },
      { id: 'mh_lst_2', itemId: 'strawberry_gelato', qty: 1, price: 1_950, listedAt: now - 140_000 },
      { id: 'mh_lst_3', itemId: 'peacock_feathers', qty: 1, price: 320, listedAt: now - 80_000 },
      { id: 'mh_lst_4', itemId: 'winter_eggnog', qty: 1, price: 1_850, listedAt: now - 40_000 },
    ],
    dailyHelps: { dateKey: getTodayDateKey(now), counts: {} },
    pendingEarnings: 0,
    recentHelpers: [],
    orders: [],
    dailyQuests: { dateKey: getTodayDateKey(now), quests: [] },
    decorations: [
      { id: 'mh_dec_1', type: 'gazebo', x: 18, z: 34, rotation: 0 },
      { id: 'mh_dec_2', type: 'picnic_table', x: -22, z: 34, rotation: 0 },
      { id: 'mh_dec_3', type: 'tractor', x: -18, z: 40, rotation: 90 },
      { id: 'mh_dec_4', type: 'blossom_tree', x: 26, z: 33, rotation: 0 },
      { id: 'mh_dec_5', type: 'wood_bench', x: 4, z: 32, rotation: 0 },
    ],
    unlockedQuadrants: ['q33', 'q43', 'q53', 'q34', 'q44', 'q54', 'q35', 'q45', 'q55'],
    createdAt: now - 86_400_000 * 14,
    updatedAt: now,
  };

  return {
    [sunny.uid]: sunny,
    [maple.uid]: maple,
  };
}
