import {
  HouseAddonId,
  HouseConfig,
  HouseRoofColor,
  HouseSidingColor,
  HouseTrimColor,
} from './types';

export interface HouseTierDefinition {
  tier: 1 | 2 | 3 | 4 | 5;
  name: string;
  cost: number;
  requiredLevel: number;
  description: string;
}

export const HOUSE_TIERS: HouseTierDefinition[] = [
  {
    tier: 1,
    name: 'Cozy Starter Cottage',
    cost: 0,
    requiredLevel: 1,
    description: 'Warm timber farmhouse with gabled roof and glowing hearth windows.',
  },
  {
    tier: 2,
    name: 'Country Ranch Home',
    cost: 25_000,
    requiredLevel: 4,
    description: 'Wider wing, covered front stoop, side dormer, and brick chimney.',
  },
  {
    tier: 3,
    name: 'Wrap-Around Porch Farmhouse',
    cost: 75_000,
    requiredLevel: 7,
    description: 'Two full stories with a generous wrap-around porch and balcony.',
  },
  {
    tier: 4,
    name: 'Grand Victorian Homestead',
    cost: 200_000,
    requiredLevel: 11,
    description: 'Corner turret spire, twin dormer gables, bay windows, and grand steps.',
  },
  {
    tier: 5,
    name: 'Luxury Estate Manor',
    cost: 500_000,
    requiredLevel: 15,
    description: 'Symmetrical estate wings, gilded roof cupola, conservatory, and grand portico.',
  },
];

export interface ColorOption<T extends string> {
  id: T;
  name: string;
  hex: string;
  cost: number;
}

export const HOUSE_SIDING_OPTIONS: ColorOption<HouseSidingColor>[] = [
  { id: 'cream', name: 'Warm Cream', hex: '#f2e8cf', cost: 0 },
  { id: 'red', name: 'Classic Red', hex: '#b63c32', cost: 1_200 },
  { id: 'white', name: 'Barn White', hex: '#f7f5f0', cost: 1_500 },
  { id: 'sage', name: 'Sage Green', hex: '#7c9a7e', cost: 2_200 },
  { id: 'navy', name: 'Navy Blue', hex: '#385170', cost: 3_500 },
  { id: 'charcoal', name: 'Charcoal', hex: '#46494c', cost: 4_500 },
];

export const HOUSE_ROOF_OPTIONS: ColorOption<HouseRoofColor>[] = [
  { id: 'cedar', name: 'Cedar Brown', hex: '#754c33', cost: 0 },
  { id: 'terracotta', name: 'Terracotta', hex: '#b5563b', cost: 1_500 },
  { id: 'forest', name: 'Forest Green', hex: '#355c42', cost: 2_000 },
  { id: 'slate', name: 'Slate Gray', hex: '#4a525c', cost: 2_800 },
];

export const HOUSE_TRIM_OPTIONS: ColorOption<HouseTrimColor>[] = [
  { id: 'white', name: 'Crisp White', hex: '#fff8ec', cost: 0 },
  { id: 'barn_red', name: 'Barn Red', hex: '#9e2f26', cost: 800 },
  { id: 'forest', name: 'Pine Green', hex: '#2e5938', cost: 800 },
  { id: 'navy', name: 'Harbor Navy', hex: '#294263', cost: 950 },
  { id: 'gold', name: 'Estate Gold', hex: '#d4a63a', cost: 2_500 },
];

export interface HouseAddonDefinition {
  id: HouseAddonId;
  name: string;
  cost: number;
  description: string;
}

export const HOUSE_ADDONS: HouseAddonDefinition[] = [
  {
    id: 'window_boxes',
    name: 'Flower Window Boxes',
    cost: 1_800,
    description: 'Blooming cedar boxes beneath the front windows.',
  },
  {
    id: 'porch_swing',
    name: 'Porch Swing',
    cost: 3_200,
    description: 'Gently swaying wooden swing mounted by the porch.',
  },
  {
    id: 'weathervane',
    name: 'Copper Weathervane',
    cost: 4_500,
    description: 'Spinning golden rooster vane atop the roofline.',
  },
  {
    id: 'driveway_lamps',
    name: 'Driveway Lamp Posts',
    cost: 6_000,
    description: 'Twin warm-glowing iron lamps flanking the front steps.',
  },
];

export const FARMHOUSE_POS = { x: 14.0, z: -35.8 };

export function getHouseTierDef(tier: number): HouseTierDefinition {
  return HOUSE_TIERS.find((t) => t.tier === tier) ?? HOUSE_TIERS[0];
}

export function getSidingHex(id: HouseSidingColor): string {
  return HOUSE_SIDING_OPTIONS.find((o) => o.id === id)?.hex ?? '#f2e8cf';
}

export function getRoofHex(id: HouseRoofColor): string {
  return HOUSE_ROOF_OPTIONS.find((o) => o.id === id)?.hex ?? '#754c33';
}

export function getTrimHex(id: HouseTrimColor): string {
  return HOUSE_TRIM_OPTIONS.find((o) => o.id === id)?.hex ?? '#fff8ec';
}

export function createDefaultHouse(): HouseConfig {
  return {
    tier: 1,
    sidingColor: 'cream',
    roofColor: 'cedar',
    trimColor: 'white',
    unlockedSidings: ['cream'],
    unlockedRoofs: ['cedar'],
    unlockedTrims: ['white'],
    addons: [],
  };
}

export function normalizeHouse(raw?: Partial<HouseConfig> | null): HouseConfig {
  const base = createDefaultHouse();
  if (!raw) return base;
  const tier = Math.max(1, Math.min(5, Math.round(raw.tier ?? 1))) as 1 | 2 | 3 | 4 | 5;
  const sidingColor = HOUSE_SIDING_OPTIONS.some((o) => o.id === raw.sidingColor)
    ? raw.sidingColor!
    : base.sidingColor;
  const roofColor = HOUSE_ROOF_OPTIONS.some((o) => o.id === raw.roofColor)
    ? raw.roofColor!
    : base.roofColor;
  const trimColor = HOUSE_TRIM_OPTIONS.some((o) => o.id === raw.trimColor)
    ? raw.trimColor!
    : base.trimColor;
  return {
    tier,
    sidingColor,
    roofColor,
    trimColor,
    unlockedSidings: Array.from(new Set(['cream', sidingColor, ...(raw.unlockedSidings ?? [])])),
    unlockedRoofs: Array.from(new Set(['cedar', roofColor, ...(raw.unlockedRoofs ?? [])])),
    unlockedTrims: Array.from(new Set(['white', trimColor, ...(raw.unlockedTrims ?? [])])),
    addons: Array.from(new Set(raw.addons ?? [])).filter((id) =>
      HOUSE_ADDONS.some((a) => a.id === id),
    ),
  };
}
