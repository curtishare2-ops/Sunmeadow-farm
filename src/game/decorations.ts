import { PASTURE_BOUNDS } from './animals';
import { BUILDING_HALF, YARD_BOUNDS } from './buildings';
import { MARKET_STALL_POS } from './market';
import { NOTICE_BOARD_POS } from './quests';
import { DecorDefinition, DecorType, FarmBuilding, FarmDecoration } from './types';

export const DECOR_ORDER: DecorType[] = [
  'cobble_path',
  'dirt_path',
  'wood_fence',
  'stone_wall',
  'flower_bed',
  'hay_bale',
  'wood_bench',
  'scarecrow',
  'picnic_table',
  'street_lamp',
  'lantern_post',
  'blossom_tree',
  'flower_arch',
  'wishing_well',
  'fountain',
  'gazebo',
  'tractor',
];

export const MAX_DECORATIONS = 300;
export const DECOR_SNAP = 1.0;

export const DECORATIONS: Record<DecorType, DecorDefinition> = {
  cobble_path: {
    type: 'cobble_path', name: 'Cobblestone Path', cost: 25, halfWidth: 0.48, halfDepth: 0.48, accentHex: '#8d877c',
    description: 'Auto-connecting stone walkway tile. Drag to paint.', autoConnect: 'path', isGround: true,
  },
  dirt_path: {
    type: 'dirt_path', name: 'Dirt Path', cost: 15, halfWidth: 0.48, halfDepth: 0.48, accentHex: '#b38b59',
    description: 'Warm packed-earth lane that auto-connects. Drag to paint.', autoConnect: 'path', isGround: true,
  },
  wood_fence: {
    type: 'wood_fence', name: 'Wooden Fence', cost: 35, halfWidth: 0.46, halfDepth: 0.46, accentHex: '#9b6b3e',
    description: 'Auto-connecting split-rail fence. Drag to draw lines.', autoConnect: 'fence',
  },
  stone_wall: {
    type: 'stone_wall', name: 'Stone Wall', cost: 65, halfWidth: 0.46, halfDepth: 0.46, accentHex: '#7d8287',
    description: 'Auto-connecting garden stone wall. Drag to draw lines.', autoConnect: 'fence',
  },
  flower_bed: {
    type: 'flower_bed', name: 'Flower Bed', cost: 60, halfWidth: 0.85, halfDepth: 0.65, accentHex: '#d9536e',
    description: 'Colorful low-poly planter box bursting with blooms.',
  },
  hay_bale: {
    type: 'hay_bale', name: 'Hay Bale', cost: 50, halfWidth: 0.75, halfDepth: 0.65, accentHex: '#e2b546',
    description: 'Golden rolled straw bale tied with twine.',
  },
  wood_bench: {
    type: 'wood_bench', name: 'Wooden Bench', cost: 90, halfWidth: 0.85, halfDepth: 0.48, accentHex: '#8d5b34',
    description: 'Sturdy timber bench for resting beside your garden.',
  },
  scarecrow: {
    type: 'scarecrow', name: 'Scarecrow', cost: 120, halfWidth: 0.55, halfDepth: 0.55, accentHex: '#d98a2b',
    description: 'Friendly straw-hatted guardian watching over the fields.',
  },
  picnic_table: {
    type: 'picnic_table', name: 'Picnic Table', cost: 160, halfWidth: 1.05, halfDepth: 0.9, accentHex: '#a36b3d',
    description: 'Cozy wooden table with checkered cloth for farm feasts.',
  },
  street_lamp: {
    type: 'street_lamp', name: 'Street Lamp', cost: 140, halfWidth: 0.45, halfDepth: 0.45, accentHex: '#e7a936',
    description: 'Classic iron lantern that casts a warm glow at night.',
  },
  lantern_post: {
    type: 'lantern_post', name: 'Lantern Post', cost: 110, halfWidth: 0.45, halfDepth: 0.45, accentHex: '#f4a24a',
    description: 'Timber hanging lantern that glows softly at dusk.',
  },
  blossom_tree: {
    type: 'blossom_tree', name: 'Blossom Tree', cost: 220, halfWidth: 0.95, halfDepth: 0.95, accentHex: '#f08fb3',
    description: 'Springtime cherry blossom tree crowned with pink petals.',
  },
  flower_arch: {
    type: 'flower_arch', name: 'Flower Arch', cost: 260, halfWidth: 1.15, halfDepth: 0.55, accentHex: '#e36e98',
    description: 'Garden trellis draped with climbing roses and vines.',
  },
  wishing_well: {
    type: 'wishing_well', name: 'Wishing Well', cost: 280, halfWidth: 1.05, halfDepth: 1.05, accentHex: '#4f89a8',
    description: 'Cozy stone well with shingled roof and bucket.',
  },
  fountain: {
    type: 'fountain', name: 'Stone Fountain', cost: 420, halfWidth: 1.25, halfDepth: 1.25, accentHex: '#4ca6c9',
    description: 'Tiered courtyard fountain with gently rippling water.',
  },
  gazebo: {
    type: 'gazebo', name: 'Garden Gazebo', cost: 580, halfWidth: 1.65, halfDepth: 1.65, accentHex: '#7d9e77',
    description: 'Octagonal timber pavilion with a shingled garden roof.',
  },
  tractor: {
    type: 'tractor', name: 'Red Tractor', cost: 650, halfWidth: 1.15, halfDepth: 1.65, accentHex: '#c83b32',
    description: 'Parked classic red farm tractor with yellow rims.',
  },
};

export interface AutoConnectMask {
  n: boolean;
  s: boolean;
  e: boolean;
  w: boolean;
}

export function getAutoConnectMask(
  type: DecorType,
  x: number,
  z: number,
  existingDecor: FarmDecoration[],
): AutoConnectMask {
  const group = DECORATIONS[type].autoConnect;
  if (!group) return { n: false, s: false, e: false, w: false };
  const mask: AutoConnectMask = { n: false, s: false, e: false, w: false };
  for (const d of existingDecor) {
    if (DECORATIONS[d.type].autoConnect !== group) continue;
    const dx = Math.round((d.x - x) / DECOR_SNAP);
    const dz = Math.round((d.z - z) / DECOR_SNAP);
    if (dx === 0 && dz === -1) mask.n = true;
    else if (dx === 0 && dz === 1) mask.s = true;
    else if (dx === 1 && dz === 0) mask.e = true;
    else if (dx === -1 && dz === 0) mask.w = true;
  }
  return mask;
}

export function isAutoConnectDecor(type: DecorType): boolean {
  return Boolean(DECORATIONS[type].autoConnect);
}

export function createDecorId(): string {
  return `dec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function snapDecorCoord(wx: number, wz: number): { x: number; z: number } {
  const x = Math.round(wx / DECOR_SNAP) * DECOR_SNAP;
  const z = Math.round(wz / DECOR_SNAP) * DECOR_SNAP;
  return {
    x: Math.max(-29.0, Math.min(50.0, x)),
    z: Math.max(-28.0, Math.min(45.0, z)),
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

function getDecorFootprint(type: DecorType, x: number, z: number, rotation: number): Rect {
  const def = DECORATIONS[type];
  const rotated = ((Math.round(rotation / 90) % 2) + 2) % 2 === 1;
  const hw = rotated ? def.halfDepth : def.halfWidth;
  const hd = rotated ? def.halfWidth : def.halfDepth;
  return {
    minX: x - hw,
    maxX: x + hw,
    minZ: z - hd,
    maxZ: z + hd,
  };
}

const DECOR_BLOCKED_ZONES: Rect[] = [
  // 32x32 crop field
  { minX: -29.0, maxX: 29.0, minZ: -29.0, maxZ: 29.0 },
  // West Species Pen District
  {
    minX: PASTURE_BOUNDS.minX - 0.5,
    maxX: PASTURE_BOUNDS.maxX + 0.3,
    minZ: PASTURE_BOUNDS.minZ - 0.5,
    maxZ: PASTURE_BOUNDS.maxZ + 0.5,
  },
  // East Scenic Pond
  { minX: 31.8, maxX: 46.8, minZ: -9.5, maxZ: 6.5 },
  // Roadside Market Stall
  {
    minX: MARKET_STALL_POS.x - 1.9,
    maxX: MARKET_STALL_POS.x + 2.0,
    minZ: MARKET_STALL_POS.z - 1.6,
    maxZ: MARKET_STALL_POS.z + 1.8,
  },
  // Notice Board
  {
    minX: NOTICE_BOARD_POS.x - 1.3,
    maxX: NOTICE_BOARD_POS.x + 1.3,
    minZ: NOTICE_BOARD_POS.z - 1.1,
    maxZ: NOTICE_BOARD_POS.z + 1.1,
  },
  // Barn, windmill, farmhouse, seasonal pine footprints
  { minX: -23.0, maxX: -6.0, minZ: -44.0, maxZ: -30.0 },
  { minX: -4.5, maxX: 4.5, minZ: -43.5, maxZ: -32.0 },
  { minX: 7.5, maxX: 20.5, minZ: -43.5, maxZ: -29.8 },
  { minX: 21.0, maxX: 26.5, minZ: -38.0, maxZ: -32.0 },
];

export function isDecorPlacementValid(
  type: DecorType,
  x: number,
  z: number,
  rotation: number,
  existingBuildings: FarmBuilding[],
  existingDecor: FarmDecoration[],
  ignoreId?: string,
): boolean {
  const rect = getDecorFootprint(type, x, z, rotation);
  if (
    rect.minX < YARD_BOUNDS.minX - 1.5 ||
    rect.maxX > YARD_BOUNDS.maxX + 2.5 ||
    rect.minZ < -28.5 ||
    rect.maxZ > YARD_BOUNDS.maxZ + 2.0
  ) {
    return false;
  }

  for (const zone of DECOR_BLOCKED_ZONES) {
    if (rectsOverlap(rect, zone)) return false;
  }

  const def = DECORATIONS[type];
  for (const b of existingBuildings) {
    if (def.isGround) {
      const inner: Rect = {
        minX: b.x - BUILDING_HALF + 0.1,
        maxX: b.x + BUILDING_HALF - 0.1,
        minZ: b.z - BUILDING_HALF + 0.1,
        maxZ: b.z + BUILDING_HALF - 0.1,
      };
      if (rectsOverlap(rect, inner)) return false;
    } else {
      const other: Rect = {
        minX: b.x - BUILDING_HALF - 0.1,
        maxX: b.x + BUILDING_HALF + 0.1,
        minZ: b.z - BUILDING_HALF - 0.1,
        maxZ: b.z + BUILDING_HALF + 0.1,
      };
      if (rectsOverlap(rect, other)) return false;
    }
  }

  for (const d of existingDecor) {
    if (ignoreId && d.id === ignoreId) continue;
    const otherDef = DECORATIONS[d.type];
    if (def.isGround && !otherDef.isGround) continue;
    if (!def.isGround && otherDef.isGround) continue;
    if (def.autoConnect && otherDef.autoConnect === def.autoConnect) {
      if (Math.abs(d.x - x) < 0.25 && Math.abs(d.z - z) < 0.25) return false;
      continue;
    }
    const other = getDecorFootprint(d.type, d.x, d.z, d.rotation);
    const shrunk: Rect = {
      minX: other.minX + 0.12,
      maxX: other.maxX - 0.12,
      minZ: other.minZ + 0.12,
      maxZ: other.maxZ - 0.12,
    };
    if (rectsOverlap(rect, shrunk)) return false;
  }

  return true;
}

export function findDefaultDecorSpot(
  type: DecorType,
  existingBuildings: FarmBuilding[],
  existingDecor: FarmDecoration[],
): { x: number; z: number } {
  const candidates = [
    { x: -4, z: 32 },
    { x: 4, z: 32 },
    { x: -8, z: 32 },
    { x: 8, z: 32 },
    { x: -12, z: 32 },
    { x: 12, z: 32 },
    { x: 0, z: 32 },
    { x: 0, z: 35 },
    { x: 34, z: 16 },
    { x: 34, z: -18 },
  ];
  for (const c of candidates) {
    if (isDecorPlacementValid(type, c.x, c.z, 0, existingBuildings, existingDecor)) {
      return c;
    }
  }
  for (let z = 30; z <= 42; z += 1) {
    for (let x = -26; x <= 44; x += 2) {
      if (isDecorPlacementValid(type, x, z, 0, existingBuildings, existingDecor)) {
        return { x, z };
      }
    }
  }
  return { x: -4, z: 32 };
}
