export type CropId =
  | 'wheat'
  | 'corn'
  | 'carrot'
  | 'strawberry'
  | 'potato'
  | 'tomato'
  | 'soybean'
  | 'pumpkin'
  | 'sugarcane'
  | 'sunflower'
  | 'cotton'
  | 'blueberry'
  | 'lavender'
  | 'coffee'
  | 'onion'
  | 'garlic'
  | 'cabbage'
  | 'watermelon'
  | 'pineapple'
  | 'grape'
  | 'chili'
  | 'mint'
  | 'broccoli'
  | 'spinach'
  | 'eggplant'
  | 'zucchini'
  | 'bell_pepper'
  | 'sweet_peas'
  | 'radish'
  | 'oats'
  | 'hops'
  | 'vanilla_orchid';

export type AnimalType =
  | 'chicken'
  | 'duck'
  | 'beehive'
  | 'rabbit'
  | 'pig'
  | 'turkey'
  | 'sheep'
  | 'goat'
  | 'cow'
  | 'ostrich'
  | 'alpaca'
  | 'horse'
  | 'buffalo'
  | 'donkey'
  | 'llama'
  | 'peacock'
  | 'reindeer'
  | 'goose'
  | 'yak'
  | 'emu'
  | 'deer'
  | 'fox'
  | 'koi';

export type AnimalProductId =
  | 'eggs'
  | 'duck_eggs'
  | 'honey'
  | 'angora_fur'
  | 'truffles'
  | 'turkey_feathers'
  | 'wool'
  | 'goat_milk'
  | 'milk'
  | 'ostrich_egg'
  | 'fine_fleece'
  | 'rich_compost'
  | 'buffalo_milk'
  | 'saddle_oil'
  | 'llama_wool'
  | 'peacock_feathers'
  | 'winter_milk'
  | 'goose_eggs'
  | 'yak_wool'
  | 'emu_oil'
  | 'forest_berries'
  | 'wild_herbs'
  | 'fresh_caviar';

export type AnimalState = 'hungry' | 'producing' | 'ready';

export interface AnimalPenState {
  species: AnimalType;
  level: number; // 1..5
}

export type BuildingType =
  | 'windmill'
  | 'bakery'
  | 'dairy'
  | 'juice_press'
  | 'loom'
  | 'kitchen'
  | 'ice_cream_parlor'
  | 'winery';

export type CraftedItemId =
  | 'flour'
  | 'sugar'
  | 'soy_feed'
  | 'bread'
  | 'brioche_cake'
  | 'honey_pumpkin_pie'
  | 'grand_sponge_cake'
  | 'garlic_herb_bread'
  | 'oatmeal_cookies'
  | 'cheese'
  | 'goat_cheese'
  | 'iced_latte'
  | 'winter_eggnog'
  | 'strawberry_jam'
  | 'blueberry_jam'
  | 'lavender_syrup'
  | 'emu_balm'
  | 'yarn'
  | 'fabric'
  | 'cozy_sweater'
  | 'angora_scarf'
  | 'feather_pillow'
  | 'llama_coat'
  | 'peacock_fan'
  | 'yak_blanket'
  | 'truffle_risotto'
  | 'golden_hashbrowns'
  | 'sunflower_oil'
  | 'spicy_kimchi'
  | 'mega_omelette'
  | 'caviar_toast'
  | 'eggplant_parmesan'
  | 'garden_stir_fry'
  | 'strawberry_gelato'
  | 'mint_cream'
  | 'tropical_sorbet'
  | 'vanilla_gelato'
  | 'grape_juice'
  | 'melon_cooler'
  | 'fiery_salsa'
  | 'berry_elixir'
  | 'craft_ale';

export type PlotState = 'empty' | 'plowed' | 'planted' | 'watered' | 'ready';

export type ToolId = 'select' | 'plow' | 'plant' | 'water' | 'compost';

export type ModalId =
  | 'none'
  | 'shop'
  | 'barn'
  | 'friends'
  | 'crafting'
  | 'stall'
  | 'orders'
  | 'expand'
  | 'house'
  | 'pen';

export type SkyMode = 'day' | 'golden' | 'auto';

export type SeasonId =
  | 'winter'
  | 'spring'
  | 'summer'
  | 'early_autumn'
  | 'halloween'
  | 'thanksgiving'
  | 'christmas';

export type SeasonPreference = 'auto' | SeasonId;

export type HouseSidingColor = 'cream' | 'red' | 'white' | 'sage' | 'navy' | 'charcoal';
export type HouseRoofColor = 'cedar' | 'terracotta' | 'forest' | 'slate';
export type HouseTrimColor = 'white' | 'barn_red' | 'forest' | 'navy' | 'gold';
export type HouseAddonId = 'window_boxes' | 'porch_swing' | 'weathervane' | 'driveway_lamps';

export interface HouseConfig {
  tier: 1 | 2 | 3 | 4 | 5;
  sidingColor: HouseSidingColor;
  roofColor: HouseRoofColor;
  trimColor: HouseTrimColor;
  unlockedSidings: HouseSidingColor[];
  unlockedRoofs: HouseRoofColor[];
  unlockedTrims: HouseTrimColor[];
  addons: HouseAddonId[];
}

export type DecorType =
  | 'cobble_path'
  | 'dirt_path'
  | 'wood_fence'
  | 'stone_wall'
  | 'flower_bed'
  | 'hay_bale'
  | 'wood_bench'
  | 'scarecrow'
  | 'picnic_table'
  | 'fountain'
  | 'flower_arch'
  | 'gazebo'
  | 'blossom_tree'
  | 'lantern_post'
  | 'street_lamp'
  | 'wishing_well'
  | 'tractor';

export interface DecorDefinition {
  type: DecorType;
  name: string;
  cost: number;
  halfWidth: number;
  halfDepth: number;
  accentHex: string;
  description: string;
  autoConnect?: 'path' | 'fence';
  isGround?: boolean;
}

export interface FarmDecoration {
  id: string;
  type: DecorType;
  x: number;
  z: number;
  rotation: number; // degrees: 0 | 90 | 180 | 270
}

export interface OrderRequirement {
  itemId: MarketItemId;
  qty: number;
}

export interface TownOrder {
  id: string;
  npcName: string;
  title: string;
  items: OrderRequirement[];
  rewardCoins: number;
  rewardXp: number;
  createdAt: number;
}

export type DailyQuestMetric = 'harvest' | 'feed' | 'help' | 'water' | 'craft' | 'order';

export interface DailyQuest {
  id: string;
  metric: DailyQuestMetric;
  title: string;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardGems: number;
  rewardXp: number;
  claimed: boolean;
}

export interface DailyQuestState {
  dateKey: string; // YYYY-MM-DD
  quests: DailyQuest[];
}

export type CropStage = 0 | 1 | 2; // 0: seedling, 1: sprouting, 2: mature

export interface CropDefinition {
  id: CropId;
  name: string;
  unlockLevel: number;
  growMs: number;
  seedCost: number;
  sellPrice: number;
  xpReward: number;
  accentHex: string;
  darkHex: string;
  startSeeds: number;
  description: string;
}

export interface AnimalDefinition {
  type: AnimalType;
  name: string;
  unlockLevel: number;
  cost: number;
  preferredCrop: CropId;
  feedQty: number; // 0 = passive (e.g. Honeybee Hive), 1 = small, 2 = medium/large
  productId: AnimalProductId;
  productName: string;
  productionMs: number;
  collectCoins: number;
  collectXp: number;
  accentHex: string;
  description: string;
  penGroundStyle: 'grass' | 'mud' | 'water' | 'hay' | 'stone' | 'forest' | 'snow' | 'hive';
  isAquatic?: boolean;
}

export interface AnimalProductDefinition {
  id: AnimalProductId;
  name: string;
  sellPrice: number;
  fromAnimal: AnimalType;
  accentHex: string;
  description?: string;
}

export interface FarmAnimal {
  id: string;
  type: AnimalType;
  name: string;
  state: AnimalState;
  fedAt: number | null; // epoch ms
  x: number; // world X inside its species pen
  z: number; // world Z inside its species pen
}

export type RecipeIngredient =
  | { category: 'crops'; id: CropId; qty: number }
  | { category: 'products'; id: AnimalProductId; qty: number }
  | { category: 'crafted'; id: CraftedItemId; qty: number };

export interface CraftedItemDefinition {
  id: CraftedItemId;
  name: string;
  sellPrice: number;
  xpReward: number;
  fromBuilding: BuildingType;
  accentHex: string;
}

export interface CraftingRecipe {
  id: CraftedItemId;
  buildingType: BuildingType;
  outputId: CraftedItemId;
  outputName: string;
  outputQty: number;
  durationMs: number;
  xpReward: number;
  ingredients: RecipeIngredient[];
}

export interface BuildingDefinition {
  type: BuildingType;
  name: string;
  cost: number;
  unlockLevel?: number;
  accentHex: string;
  description: string;
  recipes: CraftedItemId[];
}

export interface BuildingQueueItem {
  recipeId: CraftedItemId;
  startedAt: number; // epoch ms
  finishAt: number; // epoch ms
}

export interface FarmBuilding {
  id: string;
  type: BuildingType;
  x: number; // world X snapped to farm yard
  z: number; // world Z snapped to farm yard
  rotation: number; // degrees: 0 | 90 | 180 | 270
  queue: BuildingQueueItem[];
  ready: CraftedItemId[];
}

export interface FarmPlot {
  x: number; // 0..31
  z: number; // 0..31
  unlocked: boolean;
  state: PlotState;
  cropId: CropId | null;
  plantedAt: number | null; // epoch ms
  wateredAt: number | null; // epoch ms
  fertilized?: boolean; // Rich Compost / Saddle Oil cuts grow time by 50% & grants +1 bonus yield
  friendWatered?: boolean; // Watered by a friend -> grants +1 bonus yield
}

export interface Inventory {
  seeds: Record<CropId, number>;
  crops: Record<CropId, number>;
  products: Record<AnimalProductId, number>;
  crafted: Record<CraftedItemId, number>;
}

export type MarketItemId = CropId | AnimalProductId | CraftedItemId;

export interface MarketListing {
  id: string;
  itemId: MarketItemId;
  qty: number;
  price: number; // total price in coins for the bundle
  listedAt: number; // epoch ms
}

export interface ProfileFriend {
  uid: string;
  displayName: string;
  friendCode: string;
  level: number;
}

export interface DailyHelps {
  dateKey: string; // YYYY-MM-DD
  counts: Record<string, number>; // friendUid -> helps used today
}

export interface RecentHelper {
  uid: string;
  displayName: string;
  action: 'water' | 'feed' | 'buy';
  detail?: string;
  at: number; // epoch ms
}

export interface PlayerProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  friendCode: string; // 6-char uppercase alphanumeric
  coins: number;
  gems: number;
  xp: number;
  level: number;
  inventory: Inventory;
  plots: FarmPlot[];
  animals: FarmAnimal[];
  pens?: Partial<Record<AnimalType, AnimalPenState>>;
  house?: HouseConfig;
  buildings: FarmBuilding[];
  friends: ProfileFriend[];
  marketListings: MarketListing[];
  dailyHelps: DailyHelps;
  pendingEarnings: number;
  recentHelpers: RecentHelper[];
  orders: TownOrder[];
  dailyQuests: DailyQuestState;
  decorations: FarmDecoration[];
  unlockedQuadrants?: string[];
  createdAt: number;
  updatedAt: number;
}

export interface FriendCodeCard {
  ownerId: string;
  friendCode: string;
  displayName: string;
  level: number;
  unlockedPlots: number;
  readyCrops: number;
  updatedAt: number;
}

export interface FriendEntry {
  friendUid: string;
  friendCode: string;
  displayName: string;
  level: number;
  addedAt: number;
}

export interface FloatingFeedback {
  id: number;
  text: string;
  subtext?: string;
  color: 'gold' | 'xp' | 'water' | 'green' | 'info' | 'unlock';
  screenX: number;
  screenY: number;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export const GRID_SIZE = 32;
export const TOTAL_PLOTS = GRID_SIZE * GRID_SIZE;
export const PLOT_SPACING = 1.78;
export const PLOT_TILE_SIZE = 1.56;
export const WATERED_SPEED_MULTIPLIER = 0.75; // Watering reduces total grow time by 25%
