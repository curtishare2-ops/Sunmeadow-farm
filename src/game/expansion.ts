import { FarmPlot, GRID_SIZE, PLOT_SPACING } from './types';

export interface ExpansionQuadrant {
  id: string;
  label: string;
  col: number; // 0..7
  row: number; // 0..7
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  requiredLevel: number;
  coinCost: number;
  gemCost: number;
}

// 8×8 grid of 4×4 Expansion Quadrants covering the massive 32×32 mega-farm (1,024 plots!)
export const STARTER_QUAD_COL = 3;
export const STARTER_QUAD_ROW = 3;
export const STARTER_QUAD_ID = `q${STARTER_QUAD_COL}${STARTER_QUAD_ROW}`;

const DIRECTION_WORDS = ['North', 'East', 'South', 'West'];

function makeLabel(col: number, row: number): string {
  if (col === STARTER_QUAD_COL && row === STARTER_QUAD_ROW) return 'Starter Farm';
  const ns = row < 3 ? 'North' : row > 4 ? 'South' : '';
  const ew = col < 3 ? 'West' : col > 4 ? 'East' : '';
  const dist = Math.max(Math.abs(col - 3.5), Math.abs(row - 3.5));
  const tier =
    dist <= 1 ? 'Meadow' : dist <= 2 ? 'Field' : dist <= 3 ? 'Orchard' : 'Valley';
  const prefix = [ns, ew].filter(Boolean).join(' ') || DIRECTION_WORDS[(col + row) % 4];
  return `${prefix} ${tier} ${row + 1}-${col + 1}`;
}

export const EXPANSION_QUADRANTS: ExpansionQuadrant[] = (() => {
  const list: ExpansionQuadrant[] = [];
  // Steeply scaled costs from 1,500 up to 78,000+ coins so land feels rewarding & long-term
  const ringCoinCost = [0, 1_500, 3_800, 8_500, 17_500, 32_000, 52_000, 78_000];
  const ringLevel = [1, 2, 4, 6, 9, 12, 15, 18];
  const ringGems = [0, 20, 35, 55, 85, 120, 165, 220];

  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const id = `q${col}${row}`;
      const isStarter = col === STARTER_QUAD_COL && row === STARTER_QUAD_ROW;
      const manhattan = Math.abs(col - STARTER_QUAD_COL) + Math.abs(row - STARTER_QUAD_ROW);
      const ring = isStarter ? 0 : Math.min(7, Math.max(1, Math.ceil(manhattan / 1.45)));
      list.push({
        id,
        label: makeLabel(col, row),
        col,
        row,
        minX: col * 4,
        maxX: col * 4 + 3,
        minZ: row * 4,
        maxZ: row * 4 + 3,
        requiredLevel: isStarter ? 1 : ringLevel[ring],
        coinCost: isStarter ? 0 : ringCoinCost[ring] + ((col + row) % 3) * Math.round(ring * 250),
        gemCost: isStarter ? 0 : ringGems[ring],
      });
    }
  }
  return list;
})();

export function getQuadrantById(id: string): ExpansionQuadrant | undefined {
  return EXPANSION_QUADRANTS.find((q) => q.id === id);
}

export function getQuadrantForPlot(x: number, z: number): ExpansionQuadrant {
  const col = Math.min(7, Math.max(0, Math.floor(x / 4)));
  const row = Math.min(7, Math.max(0, Math.floor(z / 4)));
  return EXPANSION_QUADRANTS.find((q) => q.col === col && q.row === row)!;
}

export function isQuadrantFullyUnlocked(quadrant: ExpansionQuadrant, plots: FarmPlot[]): boolean {
  let found = 0;
  for (const p of plots) {
    if (
      p.x >= quadrant.minX &&
      p.x <= quadrant.maxX &&
      p.z >= quadrant.minZ &&
      p.z <= quadrant.maxZ
    ) {
      found += 1;
      if (!p.unlocked) return false;
    }
  }
  return found > 0;
}

export function getQuadrantLockedCount(quadrant: ExpansionQuadrant, plots: FarmPlot[]): number {
  let count = 0;
  for (const p of plots) {
    if (
      p.x >= quadrant.minX &&
      p.x <= quadrant.maxX &&
      p.z >= quadrant.minZ &&
      p.z <= quadrant.maxZ &&
      !p.unlocked
    ) {
      count += 1;
    }
  }
  return count;
}

export function getQuadrantCenterWorld(quadrant: ExpansionQuadrant): { wx: number; wz: number } {
  const cx = (quadrant.minX + quadrant.maxX) / 2;
  const cz = (quadrant.minZ + quadrant.maxZ) / 2;
  const half = (GRID_SIZE - 1) / 2;
  return {
    wx: (cx - half) * PLOT_SPACING,
    wz: (cz - half) * PLOT_SPACING,
  };
}

export function unlockQuadrantPlots(plots: FarmPlot[], quadrant: ExpansionQuadrant): FarmPlot[] {
  return plots.map((p) => {
    if (
      p.x >= quadrant.minX &&
      p.x <= quadrant.maxX &&
      p.z >= quadrant.minZ &&
      p.z <= quadrant.maxZ &&
      !p.unlocked
    ) {
      return {
        ...p,
        unlocked: true,
        state: 'empty',
        cropId: null,
        plantedAt: null,
        wateredAt: null,
        fertilized: false,
        friendWatered: false,
      };
    }
    return p;
  });
}

export function deriveUnlockedQuadrants(plots: FarmPlot[]): string[] {
  return EXPANSION_QUADRANTS.filter((q) => isQuadrantFullyUnlocked(q, plots)).map((q) => q.id);
}
