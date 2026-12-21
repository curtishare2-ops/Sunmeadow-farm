import { getInventoryQtyForItem, getMarketItemMeta } from './market';
import {
  DailyQuest,
  DailyQuestMetric,
  DailyQuestState,
  Inventory,
  MarketItemId,
  OrderRequirement,
  PlayerProfile,
  TownOrder,
} from './types';
import { getTodayDateKey } from './market';

export const NOTICE_BOARD_POS = { x: 6.2, z: -30.8 };
export const MAX_TOWN_ORDERS = 3;

const NPC_CUSTOMERS = [
  'Baker Clara',
  'Mayor Finch',
  'Chef Mateo',
  'Florist Mae',
  'Grocer Ben',
  'Miller Nora',
  'Aunt June',
  'Captain Eli',
];

interface OrderTemplate {
  title: string;
  minLevel: number;
  items: OrderRequirement[];
}

const ORDER_TEMPLATES: OrderTemplate[] = [
  {
    title: 'Morning Harvest Crate',
    minLevel: 1,
    items: [{ itemId: 'wheat', qty: 3 }],
  },
  {
    title: 'Sunny Side Basket',
    minLevel: 1,
    items: [
      { itemId: 'wheat', qty: 2 },
      { itemId: 'corn', qty: 2 },
    ],
  },
  {
    title: 'Sweet Root Stew',
    minLevel: 1,
    items: [
      { itemId: 'carrot', qty: 2 },
      { itemId: 'wheat', qty: 3 },
    ],
  },
  {
    title: 'Fresh Eggs & Grain',
    minLevel: 1,
    items: [
      { itemId: 'wheat', qty: 3 },
      { itemId: 'eggs', qty: 1 },
    ],
  },
  {
    title: 'Bakery Prep Box',
    minLevel: 1,
    items: [
      { itemId: 'wheat', qty: 2 },
      { itemId: 'bread', qty: 1 },
    ],
  },
  {
    title: 'Garden Salad Bundle',
    minLevel: 1,
    items: [
      { itemId: 'corn', qty: 2 },
      { itemId: 'carrot', qty: 2 },
    ],
  },
  {
    title: 'Berry Pie Filling',
    minLevel: 2,
    items: [
      { itemId: 'strawberry', qty: 2 },
      { itemId: 'flour', qty: 1 },
    ],
  },
  {
    title: 'Market Cheese Board',
    minLevel: 2,
    items: [
      { itemId: 'bread', qty: 1 },
      { itemId: 'cheese', qty: 1 },
    ],
  },
  {
    title: 'Farmhouse Breakfast',
    minLevel: 1,
    items: [
      { itemId: 'eggs', qty: 2 },
      { itemId: 'strawberry', qty: 1 },
    ],
  },
  {
    title: 'Village Jam Jar',
    minLevel: 2,
    items: [
      { itemId: 'strawberry_jam', qty: 1 },
      { itemId: 'flour', qty: 1 },
    ],
  },
  {
    title: 'Cozy Wool Bundle',
    minLevel: 2,
    items: [
      { itemId: 'wool', qty: 1 },
      { itemId: 'milk', qty: 1 },
    ],
  },
  {
    title: 'Chef Truffle Order',
    minLevel: 2,
    items: [
      { itemId: 'truffles', qty: 1 },
      { itemId: 'carrot', qty: 2 },
    ],
  },
  {
    title: 'Hashbrown Breakfast',
    minLevel: 2,
    items: [
      { itemId: 'potato', qty: 2 },
      { itemId: 'eggs', qty: 1 },
    ],
  },
  {
    title: 'Duck Egg Pastry Box',
    minLevel: 2,
    items: [
      { itemId: 'duck_eggs', qty: 1 },
      { itemId: 'flour', qty: 1 },
    ],
  },
  {
    title: 'Golden Hive Honey Jar',
    minLevel: 2,
    items: [
      { itemId: 'honey', qty: 1 },
      { itemId: 'bread', qty: 1 },
    ],
  },
  {
    title: 'Farm Feed Order',
    minLevel: 3,
    items: [
      { itemId: 'soy_feed', qty: 1 },
      { itemId: 'tomato', qty: 2 },
    ],
  },
  {
    title: 'Salsa Garden Crate',
    minLevel: 3,
    items: [
      { itemId: 'tomato', qty: 3 },
      { itemId: 'corn', qty: 2 },
    ],
  },
  {
    title: 'Honey Pie Crate',
    minLevel: 4,
    items: [
      { itemId: 'honey_pumpkin_pie', qty: 1 },
      { itemId: 'milk', qty: 1 },
    ],
  },
  {
    title: 'Artisan Goat Cheese Board',
    minLevel: 4,
    items: [
      { itemId: 'goat_cheese', qty: 1 },
      { itemId: 'bread', qty: 1 },
    ],
  },
  {
    title: 'Crisp Morning Plate',
    minLevel: 4,
    items: [
      { itemId: 'golden_hashbrowns', qty: 1 },
      { itemId: 'tomato', qty: 2 },
    ],
  },
  {
    title: 'Sweet Sugar Shipment',
    minLevel: 5,
    items: [
      { itemId: 'sugar', qty: 1 },
      { itemId: 'strawberry', qty: 2 },
    ],
  },
  {
    title: 'Bakery Brioche Feast',
    minLevel: 5,
    items: [
      { itemId: 'brioche_cake', qty: 1 },
      { itemId: 'honey', qty: 1 },
    ],
  },
  {
    title: 'Sunflower Oil & Honey',
    minLevel: 6,
    items: [
      { itemId: 'sunflower_oil', qty: 1 },
      { itemId: 'honey', qty: 1 },
    ],
  },
  {
    title: 'Cozy Tailor Bundle',
    minLevel: 6,
    items: [
      { itemId: 'cozy_sweater', qty: 1 },
      { itemId: 'yarn', qty: 1 },
    ],
  },
  {
    title: 'Truffle Risotto Feast',
    minLevel: 6,
    items: [
      { itemId: 'truffle_risotto', qty: 1 },
      { itemId: 'goat_milk', qty: 1 },
    ],
  },
  {
    title: 'Boutique Cotton Bolt',
    minLevel: 7,
    items: [
      { itemId: 'fabric', qty: 1 },
      { itemId: 'rich_compost', qty: 1 },
    ],
  },
  {
    title: 'Blueberry Jam Basket',
    minLevel: 8,
    items: [
      { itemId: 'blueberry_jam', qty: 1 },
      { itemId: 'bread', qty: 1 },
    ],
  },
  {
    title: 'Lavender Tea Set',
    minLevel: 9,
    items: [
      { itemId: 'lavender_syrup', qty: 1 },
      { itemId: 'brioche_cake', qty: 1 },
    ],
  },
  {
    title: 'Iced Latte Rush',
    minLevel: 10,
    items: [
      { itemId: 'iced_latte', qty: 1 },
      { itemId: 'cozy_sweater', qty: 1 },
    ],
  },
  {
    title: 'Savory Herb Basket',
    minLevel: 2,
    items: [
      { itemId: 'onion', qty: 2 },
      { itemId: 'garlic', qty: 2 },
    ],
  },
  {
    title: 'Fresh Mint & Melon',
    minLevel: 3,
    items: [
      { itemId: 'mint', qty: 2 },
      { itemId: 'watermelon', qty: 1 },
    ],
  },
  {
    title: 'Garlic Herb Bakery Box',
    minLevel: 3,
    items: [
      { itemId: 'garlic_herb_bread', qty: 1 },
      { itemId: 'cabbage', qty: 2 },
    ],
  },
  {
    title: 'Harvest Vineyard Crate',
    minLevel: 4,
    items: [
      { itemId: 'grape', qty: 3 },
      { itemId: 'pineapple', qty: 1 },
    ],
  },
  {
    title: 'Spicy Kimchi Jar',
    minLevel: 4,
    items: [
      { itemId: 'spicy_kimchi', qty: 1 },
      { itemId: 'chili', qty: 2 },
    ],
  },
  {
    title: 'Angora Winter Scarf',
    minLevel: 4,
    items: [
      { itemId: 'angora_scarf', qty: 1 },
      { itemId: 'angora_fur', qty: 1 },
    ],
  },
  {
    title: 'Feather Pillow Bundle',
    minLevel: 5,
    items: [
      { itemId: 'feather_pillow', qty: 1 },
      { itemId: 'turkey_feathers', qty: 1 },
    ],
  },
  {
    title: 'Mega Brunch Order',
    minLevel: 6,
    items: [
      { itemId: 'mega_omelette', qty: 1 },
      { itemId: 'ostrich_egg', qty: 1 },
    ],
  },
  {
    title: 'Grand Sponge Cake',
    minLevel: 6,
    items: [
      { itemId: 'grand_sponge_cake', qty: 1 },
      { itemId: 'buffalo_milk', qty: 1 },
    ],
  },
  {
    title: 'Winery Tasting Crate',
    minLevel: 6,
    items: [
      { itemId: 'grape_juice', qty: 1 },
      { itemId: 'melon_cooler', qty: 1 },
    ],
  },
  {
    title: 'Fiery Salsa Night',
    minLevel: 7,
    items: [
      { itemId: 'fiery_salsa', qty: 1 },
      { itemId: 'garlic_herb_bread', qty: 1 },
    ],
  },
  {
    title: 'Gelato Parlor Party',
    minLevel: 7,
    items: [
      { itemId: 'strawberry_gelato', qty: 1 },
      { itemId: 'mint_cream', qty: 1 },
    ],
  },
  {
    title: 'Tropical Sorbet Social',
    minLevel: 8,
    items: [
      { itemId: 'tropical_sorbet', qty: 1 },
      { itemId: 'pineapple', qty: 2 },
    ],
  },
  {
    title: 'Garden Stir-Fry Box',
    minLevel: 8,
    items: [
      { itemId: 'garden_stir_fry', qty: 1 },
      { itemId: 'radish', qty: 2 },
    ],
  },
  {
    title: 'Llama Wool Coat Order',
    minLevel: 9,
    items: [
      { itemId: 'llama_coat', qty: 1 },
      { itemId: 'spinach', qty: 2 },
    ],
  },
  {
    title: 'Peacock Gala Fan',
    minLevel: 10,
    items: [
      { itemId: 'peacock_fan', qty: 1 },
      { itemId: 'peacock_feathers', qty: 1 },
    ],
  },
  {
    title: 'Winter Eggnog Crate',
    minLevel: 10,
    items: [
      { itemId: 'winter_eggnog', qty: 1 },
      { itemId: 'goose_eggs', qty: 1 },
    ],
  },
  {
    title: 'Highland Yak Blanket',
    minLevel: 11,
    items: [
      { itemId: 'yak_blanket', qty: 1 },
      { itemId: 'yak_wool', qty: 1 },
    ],
  },
  {
    title: 'Oatmeal Cookie Tin',
    minLevel: 12,
    items: [
      { itemId: 'oatmeal_cookies', qty: 1 },
      { itemId: 'oats', qty: 2 },
    ],
  },
  {
    title: 'Restorative Emu Balm',
    minLevel: 12,
    items: [
      { itemId: 'emu_balm', qty: 1 },
      { itemId: 'zucchini', qty: 1 },
    ],
  },
  {
    title: 'Woodland Berry Elixir',
    minLevel: 14,
    items: [
      { itemId: 'berry_elixir', qty: 1 },
      { itemId: 'wild_herbs', qty: 1 },
    ],
  },
  {
    title: 'Eggplant Parmesan Supper',
    minLevel: 14,
    items: [
      { itemId: 'eggplant_parmesan', qty: 1 },
      { itemId: 'bell_pepper', qty: 2 },
    ],
  },
  {
    title: 'Harvest Craft Ale',
    minLevel: 16,
    items: [
      { itemId: 'craft_ale', qty: 1 },
      { itemId: 'hops', qty: 1 },
    ],
  },
  {
    title: 'Royal Caviar Tasting',
    minLevel: 16,
    items: [
      { itemId: 'caviar_toast', qty: 1 },
      { itemId: 'fresh_caviar', qty: 1 },
    ],
  },
  {
    title: 'Luxury Vanilla Gelato',
    minLevel: 20,
    items: [
      { itemId: 'vanilla_gelato', qty: 1 },
      { itemId: 'vanilla_orchid', qty: 1 },
    ],
  },
];

function createOrderId(): string {
  return `ord_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function generateTownOrder(level: number, existingTitles: string[] = []): TownOrder {
  const eligible = ORDER_TEMPLATES.filter((t) => t.minLevel <= Math.max(1, level));
  const pool = eligible.filter((t) => !existingTitles.includes(t.title));
  const pickFrom = pool.length > 0 ? pool : eligible;
  const template = pickFrom[Math.floor(Math.random() * pickFrom.length)];
  const npcName = NPC_CUSTOMERS[Math.floor(Math.random() * NPC_CUSTOMERS.length)];

  let baseValue = 0;
  for (const req of template.items) {
    baseValue += getMarketItemMeta(req.itemId).basePrice * req.qty;
  }
  // Generous 45% town order bonus over selling directly in the barn
  const rewardCoins = Math.max(90, Math.round((baseValue * 1.45) / 5) * 5);
  const rewardXp = Math.max(35, Math.round(baseValue * 0.38));

  return {
    id: createOrderId(),
    npcName,
    title: template.title,
    items: template.items.map((i) => ({ ...i })),
    rewardCoins,
    rewardXp,
    createdAt: Date.now(),
  };
}

export function ensureTownOrders(existing: TownOrder[] | undefined, level: number): TownOrder[] {
  const list = Array.isArray(existing) ? existing.slice(0, MAX_TOWN_ORDERS) : [];
  const usedTitles = list.map((o) => o.title);
  while (list.length < MAX_TOWN_ORDERS) {
    const next = generateTownOrder(level, usedTitles);
    list.push(next);
    usedTitles.push(next.title);
  }
  return list;
}

export function canFulfillOrder(order: TownOrder, inventory: Inventory): boolean {
  return order.items.every((req) => getInventoryQtyForItem(inventory, req.itemId) >= req.qty);
}

export function getOrderSummaryLabel(order: TownOrder): string {
  return order.items
    .map((req) => `${req.qty} ${getMarketItemMeta(req.itemId).name}`)
    .join(' + ');
}

export function buildDailyQuestsForDate(dateKey: string): DailyQuestState {
  // Always keep a lively mix of 3 approachable goals with Coins, Gems & XP
  const seed = Number(dateKey.replace(/-/g, '')) || 1;
  const alt = seed % 2;
  const quests: DailyQuest[] = [
    {
      id: `q_harvest_${dateKey}`,
      metric: 'harvest',
      title: alt === 0 ? 'Harvest 10 crops' : 'Harvest 8 crops',
      target: alt === 0 ? 10 : 8,
      progress: 0,
      rewardCoins: 180,
      rewardGems: 3,
      rewardXp: 70,
      claimed: false,
    },
    {
      id: `q_feed_${dateKey}`,
      metric: 'feed',
      title: 'Feed 3 animals',
      target: 3,
      progress: 0,
      rewardCoins: 150,
      rewardGems: 3,
      rewardXp: 60,
      claimed: false,
    },
    {
      id: `q_help_${dateKey}`,
      metric: 'help',
      title: 'Help a friend once',
      target: 1,
      progress: 0,
      rewardCoins: 160,
      rewardGems: 5,
      rewardXp: 65,
      claimed: false,
    },
  ];
  return { dateKey, quests };
}

export function ensureDailyQuests(
  existing: DailyQuestState | undefined,
  now: number = Date.now(),
): DailyQuestState {
  const today = getTodayDateKey(now);
  if (
    existing &&
    existing.dateKey === today &&
    Array.isArray(existing.quests) &&
    existing.quests.length === 3
  ) {
    return existing;
  }
  return buildDailyQuestsForDate(today);
}

export function incrementDailyQuestProgress(
  existing: DailyQuestState | undefined,
  metric: DailyQuestMetric,
  amount = 1,
  now: number = Date.now(),
): DailyQuestState {
  const current = ensureDailyQuests(existing, now);
  return {
    dateKey: current.dateKey,
    quests: current.quests.map((q) => {
      if (q.metric !== metric || q.claimed) return q;
      return {
        ...q,
        progress: Math.min(q.target, q.progress + amount),
      };
    }),
  };
}

export function countClaimableBoardItems(profile: PlayerProfile): number {
  const orders = profile.orders ?? [];
  const readyOrders = orders.filter((o) => canFulfillOrder(o, profile.inventory)).length;
  const quests = profile.dailyQuests?.quests ?? [];
  const readyQuests = quests.filter((q) => !q.claimed && q.progress >= q.target).length;
  return readyOrders + readyQuests;
}

export function formatOrderItemName(itemId: MarketItemId): string {
  return getMarketItemMeta(itemId).name;
}
