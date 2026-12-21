import {
  createEmptyProductMap,
  createStarterAnimals,
  ensurePensForAnimals,
  randomPenPoint,
} from './animals';
import { createEmptyCraftedMap } from './buildings';
import { createEmptyCropMap } from './crops';
import { deriveUnlockedQuadrants } from './expansion';
import { createDefaultHouse, normalizeHouse } from './house';
import { createMockNeighborFarms, getTodayDateKey } from './market';
import { ensureDailyQuests, ensureTownOrders } from './quests';
import { FarmPlot, FriendEntry, GRID_SIZE, PlayerProfile, TOTAL_PLOTS } from './types';

const GUEST_STORAGE_KEY = 'sunmeadow_farm_guest_v3';
const GUEST_FRIENDS_KEY = 'sunmeadow_farm_guest_friends_v1';
const GUEST_NEIGHBORS_KEY = 'sunmeadow_farm_guest_neighbors_v3';
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateFriendCode(): string {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

// Starter center 4×4 quadrant is q33 (x: 12..15, z: 12..15)
export function isCenterUnlockedPlot(x: number, z: number): boolean {
  return x >= 12 && x <= 15 && z >= 12 && z <= 15;
}

export function createStarterPlots(now: number = Date.now()): FarmPlot[] {
  const plots: FarmPlot[] = [];
  for (let z = 0; z < GRID_SIZE; z += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const unlocked = isCenterUnlockedPlot(x, z);
      const plot: FarmPlot = {
        x,
        z,
        unlocked,
        state: 'empty',
        cropId: null,
        plantedAt: null,
        wateredAt: null,
        fertilized: false,
        friendWatered: false,
      };

      if (unlocked) {
        if ((x === 12 || x === 13) && z === 12) {
          plot.state = 'ready';
          plot.cropId = 'wheat';
          plot.plantedAt = now - 18_000;
          plot.wateredAt = now - 15_000;
        } else if (x === 14 && z === 12) {
          plot.state = 'watered';
          plot.cropId = 'corn';
          plot.plantedAt = now - 16_000;
          plot.wateredAt = now - 15_000;
        } else if (x === 15 && z === 12) {
          plot.state = 'planted';
          plot.cropId = 'carrot';
          plot.plantedAt = now - 14_000;
        } else if ((x === 12 || x === 13) && z === 13) {
          plot.state = 'plowed';
        } else if (x === 14 && z === 13) {
          plot.state = 'planted';
          plot.cropId = 'wheat';
          plot.plantedAt = now - 3_000;
        } else if (x === 15 && z === 13) {
          plot.state = 'ready';
          plot.cropId = 'wheat';
          plot.plantedAt = now - 20_000;
        }
      }

      plots.push(plot);
    }
  }
  return plots;
}

function migratePlotsToMegaGrid(rawPlots: FarmPlot[] | undefined): FarmPlot[] {
  if (!Array.isArray(rawPlots) || rawPlots.length === 0) {
    return createStarterPlots();
  }
  if (rawPlots.length === TOTAL_PLOTS) {
    return rawPlots.map((p) => ({
      ...p,
      fertilized: Boolean(p.fertilized),
      friendWatered: Boolean(p.friendWatered),
    }));
  }

  // Migrate legacy 12×12 (144 plots, offset 10) or 20×20 (400 plots, offset 6) into center of 32×32!
  const fresh: FarmPlot[] = [];
  const byKey = new Map<string, FarmPlot>();
  const offset = rawPlots.length <= 144 ? 10 : rawPlots.length <= 400 ? 6 : 0;
  for (const p of rawPlots) {
    const nx = p.x + offset;
    const nz = p.z + offset;
    if (nx >= 0 && nx < GRID_SIZE && nz >= 0 && nz < GRID_SIZE) {
      byKey.set(`${nx}_${nz}`, {
        ...p,
        x: nx,
        z: nz,
        fertilized: Boolean(p.fertilized),
        friendWatered: Boolean(p.friendWatered),
      });
    }
  }
  for (let z = 0; z < GRID_SIZE; z += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const existing = byKey.get(`${x}_${z}`);
      if (existing) {
        fresh.push(existing);
      } else {
        fresh.push({
          x,
          z,
          unlocked: false,
          state: 'empty',
          cropId: null,
          plantedAt: null,
          wateredAt: null,
          fertilized: false,
          friendWatered: false,
        });
      }
    }
  }
  return fresh;
}

export function normalizeProfile(raw: PlayerProfile): PlayerProfile {
  const plots = migratePlotsToMegaGrid(raw.plots);
  const derivedQuads = deriveUnlockedQuadrants(plots);
  const validRawQuads = Array.isArray(raw.unlockedQuadrants)
    ? raw.unlockedQuadrants.filter((q) => /^q[0-7][0-7]$/.test(q))
    : [];
  const unlockedQuadrants = Array.from(new Set([...validRawQuads, ...derivedQuads]));

  const rawAnimals = Array.isArray(raw.animals) ? raw.animals : createStarterAnimals();
  const pens = ensurePensForAnimals(raw.pens, rawAnimals);
  // Ensure every animal spawns inside its dedicated species pen (migrates old shared-pasture coords cleanly)
  const animals = rawAnimals.map((a) => {
    const penLevel = pens[a.type]?.level ?? 1;
    const pos = randomPenPoint(a.type, penLevel);
    const inWestRange = a.x >= -53 && a.x <= -30.5 && a.z >= -28 && a.z <= 28;
    if (inWestRange) return a;
    return { ...a, x: pos.x, z: pos.z };
  });

  return {
    ...raw,
    inventory: {
      seeds: { ...createEmptyCropMap(), ...(raw.inventory?.seeds ?? {}) },
      crops: { ...createEmptyCropMap(), ...(raw.inventory?.crops ?? {}) },
      products: { ...createEmptyProductMap(), ...(raw.inventory?.products ?? {}) },
      crafted: { ...createEmptyCraftedMap(), ...(raw.inventory?.crafted ?? {}) },
    },
    plots,
    unlockedQuadrants,
    animals,
    pens,
    house: normalizeHouse(raw.house),
    buildings: Array.isArray(raw.buildings)
      ? raw.buildings.map((b) => ({
          ...b,
          queue: Array.isArray(b.queue) ? b.queue : [],
          ready: Array.isArray(b.ready) ? b.ready : [],
          rotation: typeof b.rotation === 'number' ? b.rotation : 0,
        }))
      : [],
    friends: Array.isArray(raw.friends) ? raw.friends : [],
    marketListings: Array.isArray(raw.marketListings) ? raw.marketListings : [],
    dailyHelps:
      raw.dailyHelps && typeof raw.dailyHelps.dateKey === 'string' && raw.dailyHelps.counts
        ? raw.dailyHelps
        : { dateKey: getTodayDateKey(), counts: {} },
    pendingEarnings: typeof raw.pendingEarnings === 'number' ? Math.max(0, Math.round(raw.pendingEarnings)) : 0,
    recentHelpers: Array.isArray(raw.recentHelpers) ? raw.recentHelpers : [],
    orders: ensureTownOrders(raw.orders, raw.level ?? 1),
    dailyQuests: ensureDailyQuests(raw.dailyQuests),
    decorations: Array.isArray(raw.decorations) ? raw.decorations : [],
  };
}

export function createStarterProfile(
  uid: string,
  displayName: string,
  photoURL?: string,
  friendCode: string = generateFriendCode(),
): PlayerProfile {
  const now = Date.now();
  const plots = createStarterPlots(now);
  const animals = createStarterAnimals();
  const profile: PlayerProfile = {
    uid,
    displayName: (displayName || 'Farmer').slice(0, 64),
    friendCode,
    coins: 500,
    gems: 20,
    xp: 0,
    level: 1,
    inventory: {
      seeds: {
        ...createEmptyCropMap(),
        wheat: 8,
        corn: 4,
        carrot: 2,
        strawberry: 1,
      },
      crops: {
        ...createEmptyCropMap(),
        wheat: 2,
      },
      products: createEmptyProductMap(),
      crafted: createEmptyCraftedMap(),
    },
    plots,
    unlockedQuadrants: deriveUnlockedQuadrants(plots),
    animals,
    pens: ensurePensForAnimals(undefined, animals),
    house: createDefaultHouse(),
    buildings: [],
    friends: [],
    marketListings: [],
    dailyHelps: { dateKey: getTodayDateKey(now), counts: {} },
    pendingEarnings: 0,
    recentHelpers: [],
    orders: ensureTownOrders([], 1),
    dailyQuests: ensureDailyQuests(undefined, now),
    decorations: [],
    createdAt: now,
    updatedAt: now,
  };
  if (photoURL && photoURL.length <= 512) {
    profile.photoURL = photoURL;
  }
  return profile;
}

export function loadGuestProfile(): PlayerProfile {
  try {
    const raw =
      localStorage.getItem(GUEST_STORAGE_KEY) ||
      localStorage.getItem('sunmeadow_farm_guest_v2') ||
      localStorage.getItem('sunmeadow_farm_guest_v1');
    if (raw) {
      const parsed = JSON.parse(raw) as PlayerProfile;
      if (parsed && Array.isArray(parsed.plots)) {
        const migrated = normalizeProfile(parsed);
        saveGuestProfile(migrated);
        return migrated;
      }
    }
  } catch {
    // ignore corrupt localStorage
  }
  const fresh = createStarterProfile('guest_local', 'Guest Farmer');
  saveGuestProfile(fresh);
  return fresh;
}

export function saveGuestProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage quota errors
  }
}

export function loadGuestFriends(): FriendEntry[] {
  try {
    const raw = localStorage.getItem(GUEST_FRIENDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FriendEntry[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveGuestFriends(friends: FriendEntry[]): void {
  try {
    localStorage.setItem(GUEST_FRIENDS_KEY, JSON.stringify(friends));
  } catch {
    // ignore
  }
}

export function loadGuestNeighbors(): Record<string, PlayerProfile> {
  try {
    const raw = localStorage.getItem(GUEST_NEIGHBORS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, PlayerProfile>;
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        const out: Record<string, PlayerProfile> = {};
        for (const [k, v] of Object.entries(parsed)) {
          out[k] = normalizeProfile(v);
        }
        return out;
      }
    }
  } catch {
    // ignore
  }
  const fresh = createMockNeighborFarms();
  saveGuestNeighbors(fresh);
  return fresh;
}

export function saveGuestNeighbors(neighbors: Record<string, PlayerProfile>): void {
  try {
    localStorage.setItem(GUEST_NEIGHBORS_KEY, JSON.stringify(neighbors));
  } catch {
    // ignore
  }
}
