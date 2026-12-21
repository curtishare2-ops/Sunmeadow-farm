import { ANIMAL_PRODUCTS, PASTURE_BOUNDS } from './animals';
import { CROPS } from './crops';
import {
  BuildingDefinition,
  BuildingQueueItem,
  BuildingType,
  CraftedItemDefinition,
  CraftedItemId,
  CraftingRecipe,
  FarmBuilding,
  Inventory,
  RecipeIngredient,
} from './types';

export const BUILDING_ORDER: BuildingType[] = [
  'windmill',
  'bakery',
  'dairy',
  'juice_press',
  'loom',
  'kitchen',
  'ice_cream_parlor',
  'winery',
];

export const CRAFTED_ORDER: CraftedItemId[] = [
  'flour',
  'sugar',
  'soy_feed',
  'bread',
  'garlic_herb_bread',
  'oatmeal_cookies',
  'brioche_cake',
  'honey_pumpkin_pie',
  'grand_sponge_cake',
  'cheese',
  'goat_cheese',
  'winter_eggnog',
  'iced_latte',
  'strawberry_jam',
  'blueberry_jam',
  'lavender_syrup',
  'emu_balm',
  'yarn',
  'fabric',
  'angora_scarf',
  'cozy_sweater',
  'feather_pillow',
  'llama_coat',
  'peacock_fan',
  'yak_blanket',
  'golden_hashbrowns',
  'sunflower_oil',
  'spicy_kimchi',
  'mega_omelette',
  'truffle_risotto',
  'garden_stir_fry',
  'eggplant_parmesan',
  'caviar_toast',
  'strawberry_gelato',
  'mint_cream',
  'tropical_sorbet',
  'vanilla_gelato',
  'grape_juice',
  'melon_cooler',
  'fiery_salsa',
  'berry_elixir',
  'craft_ale',
];

export const MAX_BUILDINGS = 40;
export const MAX_QUEUE_SLOTS = 3;
export const BUILDING_SNAP = 2.0;
export const BUILDING_FOOTPRINT = 3.2; // visual pad size (square)
export const BUILDING_HALF = BUILDING_FOOTPRINT / 2;

export const YARD_BOUNDS = {
  minX: -28.0,
  maxX: 48.0,
  minZ: -26.0,
  maxZ: 44.0,
};

// Hardcore balanced economy: crafted items carry strong 2.2x-3.2x value margins!
export const CRAFTED_ITEMS: Record<CraftedItemId, CraftedItemDefinition> = {
  // Windmill
  flour: { id: 'flour', name: 'Flour', sellPrice: 120, xpReward: 35, fromBuilding: 'windmill', accentHex: '#e8d9b5' },
  sugar: { id: 'sugar', name: 'Sugar', sellPrice: 680, xpReward: 85, fromBuilding: 'windmill', accentHex: '#f5f0e4' },
  soy_feed: { id: 'soy_feed', name: 'Soy Feed', sellPrice: 280, xpReward: 40, fromBuilding: 'windmill', accentHex: '#84b04c' },
  // Bakery
  bread: { id: 'bread', name: 'Bread', sellPrice: 360, xpReward: 65, fromBuilding: 'bakery', accentHex: '#c87e34' },
  garlic_herb_bread: { id: 'garlic_herb_bread', name: 'Garlic Herb Bread', sellPrice: 485, xpReward: 82, fromBuilding: 'bakery', accentHex: '#c79652' },
  oatmeal_cookies: { id: 'oatmeal_cookies', name: 'Oatmeal Cookies', sellPrice: 1_120, xpReward: 155, fromBuilding: 'bakery', accentHex: '#c98e4b' },
  brioche_cake: { id: 'brioche_cake', name: 'Brioche Cake', sellPrice: 1_850, xpReward: 145, fromBuilding: 'bakery', accentHex: '#e39e39' },
  honey_pumpkin_pie: { id: 'honey_pumpkin_pie', name: 'Honey Pumpkin Pie', sellPrice: 820, xpReward: 115, fromBuilding: 'bakery', accentHex: '#d97724' },
  grand_sponge_cake: { id: 'grand_sponge_cake', name: 'Grand Sponge Cake', sellPrice: 2_650, xpReward: 195, fromBuilding: 'bakery', accentHex: '#f2c166' },
  // Dairy
  cheese: { id: 'cheese', name: 'Cheese', sellPrice: 1_080, xpReward: 95, fromBuilding: 'dairy', accentHex: '#f0b83a' },
  goat_cheese: { id: 'goat_cheese', name: 'Goat Cheese', sellPrice: 690, xpReward: 88, fromBuilding: 'dairy', accentHex: '#f2ead8' },
  winter_eggnog: { id: 'winter_eggnog', name: 'Winter Eggnog', sellPrice: 1_960, xpReward: 225, fromBuilding: 'dairy', accentHex: '#f5e8c9' },
  iced_latte: { id: 'iced_latte', name: 'Iced Latte', sellPrice: 2_890, xpReward: 210, fromBuilding: 'dairy', accentHex: '#8f5d38' },
  // Juice Press
  strawberry_jam: { id: 'strawberry_jam', name: 'Strawberry Jam', sellPrice: 780, xpReward: 110, fromBuilding: 'juice_press', accentHex: '#d43c50' },
  blueberry_jam: { id: 'blueberry_jam', name: 'Blueberry Jam', sellPrice: 1_840, xpReward: 190, fromBuilding: 'juice_press', accentHex: '#4658b3' },
  lavender_syrup: { id: 'lavender_syrup', name: 'Lavender Syrup', sellPrice: 920, xpReward: 140, fromBuilding: 'juice_press', accentHex: '#925fd1' },
  emu_balm: { id: 'emu_balm', name: 'Emu Balm', sellPrice: 1_680, xpReward: 215, fromBuilding: 'juice_press', accentHex: '#d9b97e' },
  // Loom & Tailor Shop
  yarn: { id: 'yarn', name: 'Yarn', sellPrice: 540, xpReward: 78, fromBuilding: 'loom', accentHex: '#e6c5a3' },
  fabric: { id: 'fabric', name: 'Fabric', sellPrice: 1_040, xpReward: 130, fromBuilding: 'loom', accentHex: '#6c9ec4' },
  angora_scarf: { id: 'angora_scarf', name: 'Soft Angora Scarf', sellPrice: 440, xpReward: 76, fromBuilding: 'loom', accentHex: '#f2dfe3' },
  cozy_sweater: { id: 'cozy_sweater', name: 'Cozy Sweater', sellPrice: 1_790, xpReward: 175, fromBuilding: 'loom', accentHex: '#c95c4b' },
  feather_pillow: { id: 'feather_pillow', name: 'Feather Pillow', sellPrice: 2_650, xpReward: 198, fromBuilding: 'loom', accentHex: '#eef2f5' },
  llama_coat: { id: 'llama_coat', name: 'Llama Coat', sellPrice: 2_980, xpReward: 265, fromBuilding: 'loom', accentHex: '#b38659' },
  peacock_fan: { id: 'peacock_fan', name: 'Peacock Fan', sellPrice: 3_420, xpReward: 290, fromBuilding: 'loom', accentHex: '#1e9aa8' },
  yak_blanket: { id: 'yak_blanket', name: 'Yak Blanket', sellPrice: 3_880, xpReward: 320, fromBuilding: 'loom', accentHex: '#5e4b40' },
  // Artisan Kitchen
  golden_hashbrowns: { id: 'golden_hashbrowns', name: 'Golden Hashbrowns', sellPrice: 220, xpReward: 50, fromBuilding: 'kitchen', accentHex: '#d99832' },
  sunflower_oil: { id: 'sunflower_oil', name: 'Sunflower Oil', sellPrice: 610, xpReward: 95, fromBuilding: 'kitchen', accentHex: '#e8b923' },
  spicy_kimchi: { id: 'spicy_kimchi', name: 'Spicy Kimchi', sellPrice: 540, xpReward: 88, fromBuilding: 'kitchen', accentHex: '#d64733' },
  mega_omelette: { id: 'mega_omelette', name: 'Mega Farm Omelette', sellPrice: 890, xpReward: 108, fromBuilding: 'kitchen', accentHex: '#f2c144' },
  truffle_risotto: { id: 'truffle_risotto', name: 'Truffle Risotto', sellPrice: 1_890, xpReward: 165, fromBuilding: 'kitchen', accentHex: '#8f6b47' },
  garden_stir_fry: { id: 'garden_stir_fry', name: 'Garden Stir-Fry', sellPrice: 1_160, xpReward: 160, fromBuilding: 'kitchen', accentHex: '#5da644' },
  eggplant_parmesan: { id: 'eggplant_parmesan', name: 'Eggplant Parmesan', sellPrice: 3_250, xpReward: 280, fromBuilding: 'kitchen', accentHex: '#7d3a73' },
  caviar_toast: { id: 'caviar_toast', name: 'Caviar Toast', sellPrice: 3_950, xpReward: 350, fromBuilding: 'kitchen', accentHex: '#2f2c36' },
  // Ice Cream Parlor
  strawberry_gelato: { id: 'strawberry_gelato', name: 'Strawberry Gelato', sellPrice: 2_380, xpReward: 205, fromBuilding: 'ice_cream_parlor', accentHex: '#f28098' },
  mint_cream: { id: 'mint_cream', name: 'Mint Cream', sellPrice: 2_210, xpReward: 185, fromBuilding: 'ice_cream_parlor', accentHex: '#6bd9a0' },
  tropical_sorbet: { id: 'tropical_sorbet', name: 'Tropical Sorbet', sellPrice: 1_240, xpReward: 150, fromBuilding: 'ice_cream_parlor', accentHex: '#f5b833' },
  vanilla_gelato: { id: 'vanilla_gelato', name: 'Vanilla Gelato', sellPrice: 4_200, xpReward: 380, fromBuilding: 'ice_cream_parlor', accentHex: '#f5e8cc' },
  // Winery / Cidery
  grape_juice: { id: 'grape_juice', name: 'Grape Juice', sellPrice: 1_180, xpReward: 155, fromBuilding: 'winery', accentHex: '#7d3ca6' },
  melon_cooler: { id: 'melon_cooler', name: 'Melon Cooler', sellPrice: 990, xpReward: 140, fromBuilding: 'winery', accentHex: '#eb5e6b' },
  fiery_salsa: { id: 'fiery_salsa', name: 'Fiery Salsa', sellPrice: 540, xpReward: 94, fromBuilding: 'winery', accentHex: '#d43628' },
  berry_elixir: { id: 'berry_elixir', name: 'Berry Elixir', sellPrice: 2_820, xpReward: 265, fromBuilding: 'winery', accentHex: '#943c6d' },
  craft_ale: { id: 'craft_ale', name: 'Craft Ale', sellPrice: 3_150, xpReward: 295, fromBuilding: 'winery', accentHex: '#c9882c' },
};

export function createEmptyCraftedMap(fill = 0): Record<CraftedItemId, number> {
  const out = {} as Record<CraftedItemId, number>;
  for (const id of CRAFTED_ORDER) out[id] = fill;
  return out;
}

export const RECIPES: Record<CraftedItemId, CraftingRecipe> = {
  // Windmill
  flour: {
    id: 'flour', buildingType: 'windmill', outputId: 'flour', outputName: 'Flour', outputQty: 1, durationMs: 25_000, xpReward: 35,
    ingredients: [{ category: 'crops', id: 'wheat', qty: 3 }],
  },
  sugar: {
    id: 'sugar', buildingType: 'windmill', outputId: 'sugar', outputName: 'Sugar', outputQty: 1, durationMs: 35_000, xpReward: 85,
    ingredients: [{ category: 'crops', id: 'sugarcane', qty: 2 }],
  },
  soy_feed: {
    id: 'soy_feed', buildingType: 'windmill', outputId: 'soy_feed', outputName: 'Soy Feed', outputQty: 1, durationMs: 20_000, xpReward: 40,
    ingredients: [{ category: 'crops', id: 'soybean', qty: 2 }],
  },
  // Bakery
  bread: {
    id: 'bread', buildingType: 'bakery', outputId: 'bread', outputName: 'Bread', outputQty: 1, durationMs: 40_000, xpReward: 65,
    ingredients: [{ category: 'crafted', id: 'flour', qty: 1 }, { category: 'products', id: 'eggs', qty: 1 }],
  },
  garlic_herb_bread: {
    id: 'garlic_herb_bread', buildingType: 'bakery', outputId: 'garlic_herb_bread', outputName: 'Garlic Herb Bread', outputQty: 1, durationMs: 45_000, xpReward: 82,
    ingredients: [{ category: 'crafted', id: 'flour', qty: 1 }, { category: 'crops', id: 'onion', qty: 1 }, { category: 'crops', id: 'garlic', qty: 1 }],
  },
  oatmeal_cookies: {
    id: 'oatmeal_cookies', buildingType: 'bakery', outputId: 'oatmeal_cookies', outputName: 'Oatmeal Cookies', outputQty: 1, durationMs: 55_000, xpReward: 155,
    ingredients: [{ category: 'crops', id: 'oats', qty: 2 }, { category: 'products', id: 'eggs', qty: 1 }, { category: 'products', id: 'honey', qty: 1 }],
  },
  brioche_cake: {
    id: 'brioche_cake', buildingType: 'bakery', outputId: 'brioche_cake', outputName: 'Brioche Cake', outputQty: 1, durationMs: 60_000, xpReward: 145,
    ingredients: [{ category: 'crafted', id: 'flour', qty: 1 }, { category: 'products', id: 'duck_eggs', qty: 1 }, { category: 'crafted', id: 'sugar', qty: 1 }],
  },
  honey_pumpkin_pie: {
    id: 'honey_pumpkin_pie', buildingType: 'bakery', outputId: 'honey_pumpkin_pie', outputName: 'Honey Pumpkin Pie', outputQty: 1, durationMs: 75_000, xpReward: 115,
    ingredients: [{ category: 'crafted', id: 'flour', qty: 1 }, { category: 'crops', id: 'pumpkin', qty: 1 }, { category: 'products', id: 'honey', qty: 1 }],
  },
  grand_sponge_cake: {
    id: 'grand_sponge_cake', buildingType: 'bakery', outputId: 'grand_sponge_cake', outputName: 'Grand Sponge Cake', outputQty: 1, durationMs: 85_000, xpReward: 195,
    ingredients: [{ category: 'crafted', id: 'flour', qty: 1 }, { category: 'products', id: 'ostrich_egg', qty: 1 }, { category: 'crafted', id: 'sugar', qty: 1 }],
  },
  // Dairy
  cheese: {
    id: 'cheese', buildingType: 'dairy', outputId: 'cheese', outputName: 'Cheese', outputQty: 1, durationMs: 50_000, xpReward: 95,
    ingredients: [{ category: 'products', id: 'milk', qty: 2 }],
  },
  goat_cheese: {
    id: 'goat_cheese', buildingType: 'dairy', outputId: 'goat_cheese', outputName: 'Goat Cheese', outputQty: 1, durationMs: 55_000, xpReward: 88,
    ingredients: [{ category: 'products', id: 'goat_milk', qty: 2 }],
  },
  winter_eggnog: {
    id: 'winter_eggnog', buildingType: 'dairy', outputId: 'winter_eggnog', outputName: 'Winter Eggnog', outputQty: 1, durationMs: 65_000, xpReward: 225,
    ingredients: [{ category: 'products', id: 'winter_milk', qty: 1 }, { category: 'products', id: 'goose_eggs', qty: 1 }, { category: 'products', id: 'honey', qty: 1 }],
  },
  iced_latte: {
    id: 'iced_latte', buildingType: 'dairy', outputId: 'iced_latte', outputName: 'Iced Latte', outputQty: 1, durationMs: 50_000, xpReward: 210,
    ingredients: [{ category: 'products', id: 'milk', qty: 1 }, { category: 'crafted', id: 'sugar', qty: 1 }, { category: 'crops', id: 'coffee', qty: 1 }],
  },
  // Juice Press
  strawberry_jam: {
    id: 'strawberry_jam', buildingType: 'juice_press', outputId: 'strawberry_jam', outputName: 'Strawberry Jam', outputQty: 1, durationMs: 60_000, xpReward: 110,
    ingredients: [{ category: 'crops', id: 'strawberry', qty: 3 }],
  },
  blueberry_jam: {
    id: 'blueberry_jam', buildingType: 'juice_press', outputId: 'blueberry_jam', outputName: 'Blueberry Jam', outputQty: 1, durationMs: 70_000, xpReward: 190,
    ingredients: [{ category: 'crops', id: 'blueberry', qty: 3 }],
  },
  lavender_syrup: {
    id: 'lavender_syrup', buildingType: 'juice_press', outputId: 'lavender_syrup', outputName: 'Lavender Syrup', outputQty: 1, durationMs: 65_000, xpReward: 140,
    ingredients: [{ category: 'crops', id: 'lavender', qty: 1 }, { category: 'products', id: 'honey', qty: 1 }],
  },
  emu_balm: {
    id: 'emu_balm', buildingType: 'juice_press', outputId: 'emu_balm', outputName: 'Emu Balm', outputQty: 1, durationMs: 70_000, xpReward: 215,
    ingredients: [{ category: 'products', id: 'emu_oil', qty: 1 }, { category: 'crops', id: 'mint', qty: 2 }, { category: 'products', id: 'honey', qty: 1 }],
  },
  // Loom & Tailor Shop
  yarn: {
    id: 'yarn', buildingType: 'loom', outputId: 'yarn', outputName: 'Yarn', outputQty: 1, durationMs: 45_000, xpReward: 78,
    ingredients: [{ category: 'products', id: 'wool', qty: 2 }],
  },
  fabric: {
    id: 'fabric', buildingType: 'loom', outputId: 'fabric', outputName: 'Fabric', outputQty: 1, durationMs: 55_000, xpReward: 130,
    ingredients: [{ category: 'crops', id: 'cotton', qty: 2 }],
  },
  angora_scarf: {
    id: 'angora_scarf', buildingType: 'loom', outputId: 'angora_scarf', outputName: 'Soft Angora Scarf', outputQty: 1, durationMs: 50_000, xpReward: 76,
    ingredients: [{ category: 'products', id: 'angora_fur', qty: 2 }],
  },
  cozy_sweater: {
    id: 'cozy_sweater', buildingType: 'loom', outputId: 'cozy_sweater', outputName: 'Cozy Sweater', outputQty: 1, durationMs: 80_000, xpReward: 175,
    ingredients: [{ category: 'products', id: 'fine_fleece', qty: 1 }, { category: 'crafted', id: 'yarn', qty: 1 }],
  },
  feather_pillow: {
    id: 'feather_pillow', buildingType: 'loom', outputId: 'feather_pillow', outputName: 'Feather Pillow', outputQty: 1, durationMs: 70_000, xpReward: 198,
    ingredients: [{ category: 'products', id: 'turkey_feathers', qty: 2 }, { category: 'crafted', id: 'fabric', qty: 1 }],
  },
  llama_coat: {
    id: 'llama_coat', buildingType: 'loom', outputId: 'llama_coat', outputName: 'Llama Coat', outputQty: 1, durationMs: 90_000, xpReward: 265,
    ingredients: [{ category: 'products', id: 'llama_wool', qty: 2 }, { category: 'crafted', id: 'fabric', qty: 1 }],
  },
  peacock_fan: {
    id: 'peacock_fan', buildingType: 'loom', outputId: 'peacock_fan', outputName: 'Peacock Fan', outputQty: 1, durationMs: 85_000, xpReward: 290,
    ingredients: [{ category: 'products', id: 'peacock_feathers', qty: 2 }, { category: 'crafted', id: 'yarn', qty: 1 }],
  },
  yak_blanket: {
    id: 'yak_blanket', buildingType: 'loom', outputId: 'yak_blanket', outputName: 'Yak Blanket', outputQty: 1, durationMs: 100_000, xpReward: 320,
    ingredients: [{ category: 'products', id: 'yak_wool', qty: 2 }, { category: 'crafted', id: 'fabric', qty: 1 }],
  },
  // Artisan Kitchen
  golden_hashbrowns: {
    id: 'golden_hashbrowns', buildingType: 'kitchen', outputId: 'golden_hashbrowns', outputName: 'Golden Hashbrowns', outputQty: 1, durationMs: 35_000, xpReward: 50,
    ingredients: [{ category: 'crops', id: 'potato', qty: 2 }, { category: 'products', id: 'eggs', qty: 1 }],
  },
  sunflower_oil: {
    id: 'sunflower_oil', buildingType: 'kitchen', outputId: 'sunflower_oil', outputName: 'Sunflower Oil', outputQty: 1, durationMs: 50_000, xpReward: 95,
    ingredients: [{ category: 'crops', id: 'sunflower', qty: 1 }, { category: 'products', id: 'honey', qty: 1 }],
  },
  spicy_kimchi: {
    id: 'spicy_kimchi', buildingType: 'kitchen', outputId: 'spicy_kimchi', outputName: 'Spicy Kimchi', outputQty: 1, durationMs: 55_000, xpReward: 88,
    ingredients: [{ category: 'crops', id: 'cabbage', qty: 2 }, { category: 'crops', id: 'onion', qty: 1 }, { category: 'crops', id: 'chili', qty: 1 }],
  },
  mega_omelette: {
    id: 'mega_omelette', buildingType: 'kitchen', outputId: 'mega_omelette', outputName: 'Mega Farm Omelette', outputQty: 1, durationMs: 60_000, xpReward: 108,
    ingredients: [{ category: 'products', id: 'ostrich_egg', qty: 1 }, { category: 'crops', id: 'potato', qty: 2 }],
  },
  truffle_risotto: {
    id: 'truffle_risotto', buildingType: 'kitchen', outputId: 'truffle_risotto', outputName: 'Truffle Risotto', outputQty: 1, durationMs: 75_000, xpReward: 165,
    ingredients: [{ category: 'products', id: 'truffles', qty: 1 }, { category: 'crafted', id: 'goat_cheese', qty: 1 }],
  },
  garden_stir_fry: {
    id: 'garden_stir_fry', buildingType: 'kitchen', outputId: 'garden_stir_fry', outputName: 'Garden Stir-Fry', outputQty: 1, durationMs: 65_000, xpReward: 160,
    ingredients: [{ category: 'crops', id: 'broccoli', qty: 1 }, { category: 'crops', id: 'zucchini', qty: 1 }, { category: 'crops', id: 'radish', qty: 1 }, { category: 'crops', id: 'bell_pepper', qty: 1 }],
  },
  eggplant_parmesan: {
    id: 'eggplant_parmesan', buildingType: 'kitchen', outputId: 'eggplant_parmesan', outputName: 'Eggplant Parmesan', outputQty: 1, durationMs: 90_000, xpReward: 280,
    ingredients: [{ category: 'crops', id: 'eggplant', qty: 2 }, { category: 'crafted', id: 'cheese', qty: 1 }],
  },
  caviar_toast: {
    id: 'caviar_toast', buildingType: 'kitchen', outputId: 'caviar_toast', outputName: 'Caviar Toast', outputQty: 1, durationMs: 80_000, xpReward: 350,
    ingredients: [{ category: 'products', id: 'fresh_caviar', qty: 1 }, { category: 'crafted', id: 'bread', qty: 1 }, { category: 'products', id: 'wild_herbs', qty: 1 }],
  },
  // Ice Cream Parlor
  strawberry_gelato: {
    id: 'strawberry_gelato', buildingType: 'ice_cream_parlor', outputId: 'strawberry_gelato', outputName: 'Strawberry Gelato', outputQty: 1, durationMs: 65_000, xpReward: 205,
    ingredients: [{ category: 'products', id: 'buffalo_milk', qty: 1 }, { category: 'crafted', id: 'sugar', qty: 1 }, { category: 'crops', id: 'strawberry', qty: 1 }],
  },
  mint_cream: {
    id: 'mint_cream', buildingType: 'ice_cream_parlor', outputId: 'mint_cream', outputName: 'Mint Cream', outputQty: 1, durationMs: 55_000, xpReward: 185,
    ingredients: [{ category: 'products', id: 'buffalo_milk', qty: 1 }, { category: 'crops', id: 'mint', qty: 1 }, { category: 'crafted', id: 'sugar', qty: 1 }],
  },
  tropical_sorbet: {
    id: 'tropical_sorbet', buildingType: 'ice_cream_parlor', outputId: 'tropical_sorbet', outputName: 'Tropical Sorbet', outputQty: 1, durationMs: 60_000, xpReward: 150,
    ingredients: [{ category: 'products', id: 'milk', qty: 1 }, { category: 'products', id: 'honey', qty: 1 }, { category: 'crops', id: 'pineapple', qty: 1 }],
  },
  vanilla_gelato: {
    id: 'vanilla_gelato', buildingType: 'ice_cream_parlor', outputId: 'vanilla_gelato', outputName: 'Vanilla Gelato', outputQty: 1, durationMs: 95_000, xpReward: 380,
    ingredients: [{ category: 'crops', id: 'vanilla_orchid', qty: 1 }, { category: 'products', id: 'winter_milk', qty: 1 }, { category: 'crafted', id: 'sugar', qty: 1 }],
  },
  // Winery / Cidery
  grape_juice: {
    id: 'grape_juice', buildingType: 'winery', outputId: 'grape_juice', outputName: 'Grape Juice', outputQty: 1, durationMs: 70_000, xpReward: 155,
    ingredients: [{ category: 'crops', id: 'grape', qty: 3 }],
  },
  melon_cooler: {
    id: 'melon_cooler', buildingType: 'winery', outputId: 'melon_cooler', outputName: 'Melon Cooler', outputQty: 1, durationMs: 60_000, xpReward: 140,
    ingredients: [{ category: 'crops', id: 'watermelon', qty: 3 }],
  },
  fiery_salsa: {
    id: 'fiery_salsa', buildingType: 'winery', outputId: 'fiery_salsa', outputName: 'Fiery Salsa', outputQty: 1, durationMs: 50_000, xpReward: 94,
    ingredients: [{ category: 'crops', id: 'chili', qty: 2 }, { category: 'crops', id: 'garlic', qty: 1 }, { category: 'crops', id: 'tomato', qty: 1 }],
  },
  berry_elixir: {
    id: 'berry_elixir', buildingType: 'winery', outputId: 'berry_elixir', outputName: 'Berry Elixir', outputQty: 1, durationMs: 85_000, xpReward: 265,
    ingredients: [{ category: 'products', id: 'forest_berries', qty: 1 }, { category: 'products', id: 'wild_herbs', qty: 1 }, { category: 'products', id: 'honey', qty: 1 }],
  },
  craft_ale: {
    id: 'craft_ale', buildingType: 'winery', outputId: 'craft_ale', outputName: 'Craft Ale', outputQty: 1, durationMs: 95_000, xpReward: 295,
    ingredients: [{ category: 'crops', id: 'hops', qty: 2 }, { category: 'crops', id: 'oats', qty: 1 }],
  },
};

export const BUILDINGS: Record<BuildingType, BuildingDefinition> = {
  windmill: {
    type: 'windmill', name: 'Windmill', cost: 650, unlockLevel: 1, accentHex: '#a36e3b',
    description: 'Mills Flour, Sugar & universal Soy Feed.',
    recipes: ['flour', 'sugar', 'soy_feed'],
  },
  bakery: {
    type: 'bakery', name: 'Bakery', cost: 1_050, unlockLevel: 1, accentHex: '#c45e3c',
    description: 'Bakes Breads, Oatmeal Cookies, Pies & Sponge Cake.',
    recipes: ['bread', 'garlic_herb_bread', 'oatmeal_cookies', 'brioche_cake', 'honey_pumpkin_pie', 'grand_sponge_cake'],
  },
  dairy: {
    type: 'dairy', name: 'Dairy', cost: 1_550, unlockLevel: 2, accentHex: '#4f8ec4',
    description: 'Crafts Cheese, Winter Eggnog & Iced Lattes.',
    recipes: ['cheese', 'goat_cheese', 'winter_eggnog', 'iced_latte'],
  },
  juice_press: {
    type: 'juice_press', name: 'Juice Press', cost: 2_050, unlockLevel: 3, accentHex: '#cf3e48',
    description: 'Makes Jams, Lavender Syrup & Emu Balm.',
    recipes: ['strawberry_jam', 'blueberry_jam', 'lavender_syrup', 'emu_balm'],
  },
  loom: {
    type: 'loom', name: 'Loom & Tailor', cost: 1_800, unlockLevel: 3, accentHex: '#8d5b8c',
    description: 'Weaves Yarn, Fabric, Coats, Peacock Fans & Yak Blankets.',
    recipes: ['yarn', 'fabric', 'angora_scarf', 'cozy_sweater', 'feather_pillow', 'llama_coat', 'peacock_fan', 'yak_blanket'],
  },
  kitchen: {
    type: 'kitchen', name: 'Artisan Kitchen', cost: 2_400, unlockLevel: 4, accentHex: '#a6532e',
    description: 'Cooks Stir-Fry, Eggplant Parmesan & Caviar Toast.',
    recipes: ['golden_hashbrowns', 'sunflower_oil', 'spicy_kimchi', 'mega_omelette', 'truffle_risotto', 'garden_stir_fry', 'eggplant_parmesan', 'caviar_toast'],
  },
  ice_cream_parlor: {
    type: 'ice_cream_parlor', name: 'Ice Cream Parlor', cost: 2_900, unlockLevel: 5, accentHex: '#e06d94',
    description: 'Churns Gelato, Mint Cream, Sorbet & Vanilla Gelato.',
    recipes: ['strawberry_gelato', 'mint_cream', 'tropical_sorbet', 'vanilla_gelato'],
  },
  winery: {
    type: 'winery', name: 'Winery & Cidery', cost: 2_650, unlockLevel: 5, accentHex: '#733d8c',
    description: 'Presses Grape Juice, Berry Elixir & Craft Ale.',
    recipes: ['grape_juice', 'melon_cooler', 'fiery_salsa', 'berry_elixir', 'craft_ale'],
  },
};

export function createBuildingId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `bld_${Date.now().toString(36)}_${rand}`;
}

export function snapBuildingCoord(wx: number, wz: number): { x: number; z: number } {
  const x = Math.round(wx / BUILDING_SNAP) * BUILDING_SNAP;
  const z = Math.round(wz / BUILDING_SNAP) * BUILDING_SNAP;
  return {
    x: Math.max(YARD_BOUNDS.minX, Math.min(YARD_BOUNDS.maxX, x)),
    z: Math.max(YARD_BOUNDS.minZ, Math.min(YARD_BOUNDS.maxZ, z)),
  };
}

interface Rect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ;
}

// Permanent no-build zones matching the 32×32 world geometry
const BLOCKED_ZONES: Rect[] = [
  // 32x32 crop field ([-28.5, +28.5])
  { minX: -29.2, maxX: 29.2, minZ: -29.2, maxZ: 29.2 },
  // West Species Pen District
  {
    minX: PASTURE_BOUNDS.minX - 0.8,
    maxX: PASTURE_BOUNDS.maxX + 0.5,
    minZ: PASTURE_BOUNDS.minZ - 0.8,
    maxZ: PASTURE_BOUNDS.maxZ + 0.8,
  },
  // East Scenic Pond & wooden fishing dock
  { minX: 31.8, maxX: 46.8, minZ: -9.5, maxZ: 6.5 },
  // Main south entry dirt path & gate arch
  { minX: -2.8, maxX: 2.8, minZ: 28.5, maxZ: 48.0 },
  // Roadside Market Stall near front fence/path
  { minX: 3.2, maxX: 7.6, minZ: 42.4, maxZ: 46.2 },
  // Town Orders Notice Board near farmhouse/north path
  { minX: 4.5, maxX: 8.0, minZ: -32.4, maxZ: -29.2 },
  // North barn / farmhouse / windmill estate zone
  { minX: -54.0, maxX: 54.0, minZ: -48.0, maxZ: -29.2 },
];

export function isBuildingPlacementValid(
  x: number,
  z: number,
  existingBuildings: FarmBuilding[],
  ignoreId?: string,
): boolean {
  const rect: Rect = {
    minX: x - BUILDING_HALF,
    maxX: x + BUILDING_HALF,
    minZ: z - BUILDING_HALF,
    maxZ: z + BUILDING_HALF,
  };
  if (
    rect.minX < -30.0 ||
    rect.maxX > 50.5 ||
    rect.minZ < -29.0 ||
    rect.maxZ > 45.8
  ) {
    return false;
  }

  for (const zone of BLOCKED_ZONES) {
    if (rectsOverlap(rect, zone)) return false;
  }

  const pad = 0.35;
  for (const b of existingBuildings) {
    if (ignoreId && b.id === ignoreId) continue;
    const other: Rect = {
      minX: b.x - BUILDING_HALF - pad,
      maxX: b.x + BUILDING_HALF + pad,
      minZ: b.z - BUILDING_HALF - pad,
      maxZ: b.z + BUILDING_HALF + pad,
    };
    if (rectsOverlap(rect, other)) return false;
  }

  return true;
}

const DEFAULT_SPOT_CANDIDATES: Array<{ x: number; z: number }> = [
  { x: -6, z: 34 },
  { x: 6, z: 34 },
  { x: -12, z: 34 },
  { x: 12, z: 34 },
  { x: -18, z: 34 },
  { x: 18, z: 34 },
  { x: -6, z: 40 },
  { x: 12, z: 40 },
  { x: -12, z: 40 },
  { x: 18, z: 40 },
  { x: 36, z: 14 },
  { x: 36, z: 20 },
  { x: 36, z: -16 },
  { x: 36, z: -22 },
];

export function findDefaultBuildingSpot(existingBuildings: FarmBuilding[]): { x: number; z: number } {
  for (const candidate of DEFAULT_SPOT_CANDIDATES) {
    if (isBuildingPlacementValid(candidate.x, candidate.z, existingBuildings)) {
      return candidate;
    }
  }
  for (let z = 32; z <= 42; z += 2) {
    for (let x = -26; x <= 46; x += 2) {
      if (isBuildingPlacementValid(x, z, existingBuildings)) {
        return { x, z };
      }
    }
  }
  for (let z = -26; z <= 28; z += 2) {
    for (let x = 32; x <= 46; x += 2) {
      if (isBuildingPlacementValid(x, z, existingBuildings)) {
        return { x, z };
      }
    }
  }
  return { x: -6, z: 34 };
}

export interface ResolvedBuildingState {
  queue: BuildingQueueItem[];
  ready: CraftedItemId[];
  isCrafting: boolean;
  activeItem: BuildingQueueItem | null;
  activeProgress: number; // 0..1
  activeRemainingMs: number;
  changed: boolean;
}

export function resolveBuildingState(
  building: FarmBuilding,
  now: number = Date.now(),
): ResolvedBuildingState {
  const incomingQueue = Array.isArray(building.queue) ? building.queue : [];
  const incomingReady = Array.isArray(building.ready) ? building.ready : [];

  const queue: BuildingQueueItem[] = [];
  const ready: CraftedItemId[] = incomingReady.slice();
  let changed = false;

  for (const item of incomingQueue) {
    if (now >= item.finishAt) {
      ready.push(item.recipeId);
      changed = true;
    } else {
      queue.push(item);
    }
  }

  const activeItem = queue.length > 0 ? queue[0] : null;
  let activeProgress = 0;
  let activeRemainingMs = 0;
  if (activeItem) {
    const total = Math.max(1, activeItem.finishAt - activeItem.startedAt);
    const elapsed = Math.max(0, now - activeItem.startedAt);
    activeProgress = Math.min(1, elapsed / total);
    activeRemainingMs = Math.max(0, activeItem.finishAt - now);
  }

  return {
    queue,
    ready,
    isCrafting: activeItem !== null,
    activeItem,
    activeProgress,
    activeRemainingMs,
    changed,
  };
}

export function getIngredientName(ing: RecipeIngredient): string {
  if (ing.category === 'crops') return CROPS[ing.id].name;
  if (ing.category === 'products') return ANIMAL_PRODUCTS[ing.id].name;
  return CRAFTED_ITEMS[ing.id].name;
}

export function getIngredientCount(inventory: Inventory, ing: RecipeIngredient): number {
  if (ing.category === 'crops') return inventory.crops[ing.id] ?? 0;
  if (ing.category === 'products') return inventory.products?.[ing.id] ?? 0;
  return inventory.crafted?.[ing.id] ?? 0;
}

export function hasIngredients(inventory: Inventory, recipe: CraftingRecipe): boolean {
  return recipe.ingredients.every((ing) => getIngredientCount(inventory, ing) >= ing.qty);
}

export function consumeIngredients(inventory: Inventory, recipe: CraftingRecipe): Inventory {
  const products = { ...inventory.products };
  const crafted = { ...inventory.crafted };
  const next: Inventory = {
    seeds: { ...inventory.seeds },
    crops: { ...inventory.crops },
    products,
    crafted,
  };

  for (const ing of recipe.ingredients) {
    if (ing.category === 'crops') {
      next.crops[ing.id] = Math.max(0, (next.crops[ing.id] ?? 0) - ing.qty);
    } else if (ing.category === 'products') {
      next.products[ing.id] = Math.max(0, (next.products[ing.id] ?? 0) - ing.qty);
    } else {
      next.crafted[ing.id] = Math.max(0, (next.crafted[ing.id] ?? 0) - ing.qty);
    }
  }
  return next;
}
