import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { ANIMAL_ORDER, ensurePensForAnimals, MAX_ANIMALS, PRODUCT_ORDER } from '../game/animals';
import { CRAFTED_ORDER, MAX_BUILDINGS, MAX_QUEUE_SLOTS } from '../game/buildings';
import { CROP_ORDER, getPlotGrowth } from '../game/crops';
import { MAX_DECORATIONS } from '../game/decorations';
import { deriveUnlockedQuadrants } from '../game/expansion';
import { normalizeHouse } from '../game/house';
import { getTodayDateKey, MAX_RECENT_HELPERS, MAX_STALL_SLOTS } from '../game/market';
import { MAX_TOWN_ORDERS } from '../game/quests';
import { createStarterProfile, generateFriendCode, normalizeProfile } from '../game/storage';
import {
  FarmAnimal,
  FarmPlot,
  FriendCodeCard,
  FriendEntry,
  MarketListing,
  PlayerProfile,
  RecentHelper,
  TOTAL_PLOTS,
} from '../game/types';
import { auth, db, googleProvider } from './config';
import { handleFirestoreError, OperationType } from './errors';

const FRIEND_CODE_REGEX = /^[A-Z0-9]{6}$/;

function sanitizeCountMap<K extends string>(
  keys: K[],
  source: Partial<Record<K, number>> | undefined,
): Record<K, number> {
  const out = {} as Record<K, number>;
  for (const key of keys) {
    out[key] = Math.max(0, Math.round(source?.[key] ?? 0));
  }
  return out;
}

function sanitizeProfilePayload(profile: PlayerProfile): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    uid: profile.uid,
    displayName: profile.displayName.slice(0, 64) || 'Farmer',
    friendCode: profile.friendCode.toUpperCase().slice(0, 6),
    coins: Math.max(0, Math.round(profile.coins)),
    gems: Math.max(0, Math.round(profile.gems)),
    xp: Math.max(0, Math.round(profile.xp)),
    level: Math.max(1, Math.min(500, Math.round(profile.level))),
    inventory: {
      seeds: sanitizeCountMap(CROP_ORDER, profile.inventory.seeds),
      crops: sanitizeCountMap(CROP_ORDER, profile.inventory.crops),
      products: sanitizeCountMap(PRODUCT_ORDER, profile.inventory.products),
      crafted: sanitizeCountMap(CRAFTED_ORDER, profile.inventory.crafted),
    },
    plots: profile.plots.slice(0, TOTAL_PLOTS).map((p) => ({
      x: p.x,
      z: p.z,
      unlocked: Boolean(p.unlocked),
      state: p.state,
      cropId: p.cropId ?? null,
      plantedAt: p.plantedAt ?? null,
      wateredAt: p.wateredAt ?? null,
      fertilized: Boolean(p.fertilized),
      friendWatered: Boolean(p.friendWatered),
    })),
    unlockedQuadrants: (profile.unlockedQuadrants ?? deriveUnlockedQuadrants(profile.plots)).slice(0, 64),
    animals: (profile.animals ?? []).slice(0, MAX_ANIMALS).map((a) => ({
      id: a.id.slice(0, 64),
      type: a.type,
      name: a.name.slice(0, 32),
      state: a.state,
      fedAt: a.fedAt ?? null,
      x: Number(a.x.toFixed(2)),
      z: Number(a.z.toFixed(2)),
    })),
    pens: (() => {
      const normalized = ensurePensForAnimals(profile.pens ?? {}, profile.animals ?? []);
      const out: Record<string, { species: string; level: number }> = {};
      for (const species of ANIMAL_ORDER) {
        const entry = normalized[species];
        if (entry) {
          out[species] = {
            species,
            level: Math.max(1, Math.min(5, Math.round(entry.level ?? 1))),
          };
        }
      }
      return out;
    })(),
    house: (() => {
      const h = normalizeHouse(profile.house);
      return {
        tier: h.tier,
        sidingColor: h.sidingColor,
        roofColor: h.roofColor,
        trimColor: h.trimColor,
        unlockedSidings: h.unlockedSidings.slice(0, 12),
        unlockedRoofs: h.unlockedRoofs.slice(0, 12),
        unlockedTrims: h.unlockedTrims.slice(0, 12),
        addons: h.addons.slice(0, 12),
      };
    })(),
    buildings: (profile.buildings ?? []).slice(0, MAX_BUILDINGS).map((b) => ({
      id: b.id.slice(0, 64),
      type: b.type,
      x: Number(b.x.toFixed(2)),
      z: Number(b.z.toFixed(2)),
      rotation: ((Math.round((b.rotation ?? 0) / 90) * 90) % 360 + 360) % 360,
      queue: (b.queue ?? []).slice(0, MAX_QUEUE_SLOTS).map((q) => ({
        recipeId: q.recipeId,
        startedAt: q.startedAt,
        finishAt: q.finishAt,
      })),
      ready: (b.ready ?? []).slice(0, 30),
    })),
    friends: (profile.friends ?? []).slice(0, 100).map((f) => ({
      uid: f.uid.slice(0, 128),
      displayName: f.displayName.slice(0, 64),
      friendCode: f.friendCode.toUpperCase().slice(0, 6),
      level: Math.max(1, Math.min(500, Math.round(f.level))),
    })),
    marketListings: (profile.marketListings ?? []).slice(0, MAX_STALL_SLOTS).map((l) => ({
      id: l.id.slice(0, 64),
      itemId: l.itemId,
      qty: Math.max(1, Math.round(l.qty)),
      price: Math.max(1, Math.round(l.price)),
      listedAt: l.listedAt,
    })),
    dailyHelps: {
      dateKey: profile.dailyHelps?.dateKey || getTodayDateKey(),
      counts: { ...(profile.dailyHelps?.counts ?? {}) },
    },
    pendingEarnings: Math.max(0, Math.round(profile.pendingEarnings ?? 0)),
    recentHelpers: (profile.recentHelpers ?? []).slice(-MAX_RECENT_HELPERS).map((h) => ({
      uid: h.uid.slice(0, 128),
      displayName: h.displayName.slice(0, 64),
      action: h.action,
      ...(h.detail ? { detail: h.detail.slice(0, 64) } : {}),
      at: h.at,
    })),
    orders: (profile.orders ?? []).slice(0, MAX_TOWN_ORDERS).map((o) => ({
      id: o.id.slice(0, 64),
      npcName: o.npcName.slice(0, 48),
      title: o.title.slice(0, 64),
      items: (o.items ?? []).slice(0, 6).map((req) => ({
        itemId: req.itemId,
        qty: Math.max(1, Math.round(req.qty)),
      })),
      rewardCoins: Math.max(0, Math.round(o.rewardCoins)),
      rewardXp: Math.max(0, Math.round(o.rewardXp)),
      createdAt: o.createdAt,
    })),
    dailyQuests: {
      dateKey: profile.dailyQuests?.dateKey || getTodayDateKey(),
      quests: (profile.dailyQuests?.quests ?? []).slice(0, 6).map((q) => ({
        id: q.id.slice(0, 64),
        metric: q.metric,
        title: q.title.slice(0, 80),
        target: Math.max(1, Math.round(q.target)),
        progress: Math.max(0, Math.round(q.progress)),
        rewardCoins: Math.max(0, Math.round(q.rewardCoins)),
        rewardGems: Math.max(0, Math.round(q.rewardGems)),
        rewardXp: Math.max(0, Math.round(q.rewardXp)),
        claimed: Boolean(q.claimed),
      })),
    },
    decorations: (profile.decorations ?? []).slice(0, MAX_DECORATIONS).map((d) => ({
      id: d.id.slice(0, 64),
      type: d.type,
      x: Number(d.x.toFixed(2)),
      z: Number(d.z.toFixed(2)),
      rotation: ((Math.round((d.rotation ?? 0) / 90) * 90) % 360 + 360) % 360,
    })),
    createdAt: profile.createdAt,
    updatedAt: Date.now(),
  };

  if (profile.photoURL && profile.photoURL.length <= 512) {
    payload.photoURL = profile.photoURL;
  }
  return payload;
}

function buildFriendCodeCard(profile: PlayerProfile): FriendCodeCard {
  const now = Date.now();
  const unlockedPlots = profile.plots.filter((p) => p.unlocked).length;
  const readyCrops = profile.plots.filter(
    (p) => p.unlocked && p.cropId && getPlotGrowth(p, now).isReady,
  ).length;

  return {
    ownerId: profile.uid,
    friendCode: profile.friendCode,
    displayName: profile.displayName.slice(0, 64) || 'Farmer',
    level: Math.max(1, Math.min(500, Math.round(profile.level))),
    unlockedPlots,
    readyCrops,
    updatedAt: now,
  };
}

export function isAuthCancelError(error: unknown): boolean {
  const code = (error as { code?: string })?.code ?? '';
  const message = error instanceof Error ? error.message : String(error ?? '');
  return (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request' ||
    message.includes('popup-closed-by-user') ||
    message.includes('cancelled-popup-request')
  );
}

export function formatAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  const message = error instanceof Error ? error.message : String(error ?? '');
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to Sign In.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection or play as Guest.';
    case 'auth/operation-not-allowed':
      return 'Email & Password sign-in is not enabled yet in Firebase Console. Enable it under Authentication → Sign-in method, or play as Guest.';
    default:
      if (message.includes('Native Google Sign-In')) return message;
      if (message.includes('Email & Password')) return message;
      return message || 'Sign-in failed. Please try again or play as Guest.';
  }
}

export async function signInWithGoogle(): Promise<User> {
  if (Capacitor.isNativePlatform()) {
    try {
      const result = await FirebaseAuthentication.signInWithGoogle();
      const idToken = result.credential?.idToken;
      if (!idToken) {
        throw new Error(
          "Native Google Sign-In isn't configured in this APK yet. Please use Email & Password or Play as Guest.",
        );
      }
      const credential = GoogleAuthProvider.credential(idToken);
      const userCred = await signInWithCredential(auth, credential);
      return userCred.user;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err ?? '');
      const lower = msg.toLowerCase();
      if (lower.includes('cancel') || lower.includes('dismiss') || lower.includes('12501')) {
        throw new Error('auth/popup-closed-by-user');
      }
      throw new Error(
        "Native Google Sign-In isn't configured in this APK yet. Please use Email & Password or Play as Guest.",
      );
    }
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function createAccountWithEmail(
  email: string,
  password: string,
  displayName?: string,
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = displayName?.trim().slice(0, 64);
  if (cleanName) {
    try {
      await updateProfile(result.user, { displayName: cleanName });
    } catch {
      // non-fatal; loadOrCreateUserFarm falls back to email prefix
    }
  }
  return result.user;
}

export async function signOutUser(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await FirebaseAuthentication.signOut();
    } catch {
      // ignore if native Google wasn't used
    }
  }
  await signOut(auth);
}

async function claimUniqueFriendCode(uid: string): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = generateFriendCode();
    const codeRef = doc(db, 'friendCodes', code);
    try {
      const existing = await getDoc(codeRef);
      if (!existing.exists()) {
        return code;
      }
      const data = existing.data() as FriendCodeCard;
      if (data.ownerId === uid) {
        return code;
      }
    } catch {
      return code;
    }
  }
  return generateFriendCode();
}

export async function loadOrCreateUserFarm(user: User): Promise<PlayerProfile> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = normalizeProfile(snap.data() as PlayerProfile);
      // Refresh friendCode card quietly in case it wasn't synced
      try {
        await upsertFriendCodeCard(data);
      } catch {
        // non-fatal
      }
      return data;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const friendCode = await claimUniqueFriendCode(user.uid);
  const starter = createStarterProfile(
    user.uid,
    user.displayName || user.email?.split('@')[0] || 'Farmer',
    user.photoURL ?? undefined,
    friendCode,
  );
  const payload = sanitizeProfilePayload(starter);

  try {
    await setDoc(userRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, userPath);
  }

  try {
    const cardRef = doc(db, 'friendCodes', friendCode);
    await setDoc(cardRef, buildFriendCodeCard(starter));
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `friendCodes/${friendCode}`);
  }

  return starter;
}

export async function saveUserFarm(profile: PlayerProfile): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== profile.uid) return;
  const userPath = `users/${profile.uid}`;
  const userRef = doc(db, 'users', profile.uid);
  const payload = sanitizeProfilePayload(profile);
  delete payload.uid;
  delete payload.friendCode;
  delete payload.createdAt;

  try {
    await updateDoc(userRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function upsertFriendCodeCard(profile: PlayerProfile): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== profile.uid) return;
  if (!FRIEND_CODE_REGEX.test(profile.friendCode)) return;
  const codePath = `friendCodes/${profile.friendCode}`;
  const cardRef = doc(db, 'friendCodes', profile.friendCode);
  const card = buildFriendCodeCard(profile);

  try {
    const existing = await getDoc(cardRef);
    if (existing.exists()) {
      await updateDoc(cardRef, {
        displayName: card.displayName,
        level: card.level,
        unlockedPlots: card.unlockedPlots,
        readyCrops: card.readyCrops,
        updatedAt: card.updatedAt,
      });
    } else {
      await setDoc(cardRef, card);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, codePath);
  }
}

export async function lookupFriendByCode(rawCode: string): Promise<FriendCodeCard | null> {
  const code = rawCode.trim().toUpperCase();
  if (!FRIEND_CODE_REGEX.test(code)) {
    throw new Error('Friend code must be 6 letters or numbers.');
  }
  const codePath = `friendCodes/${code}`;
  try {
    const snap = await getDoc(doc(db, 'friendCodes', code));
    if (!snap.exists()) return null;
    return snap.data() as FriendCodeCard;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, codePath);
  }
}

export async function loadFriends(uid: string): Promise<FriendEntry[]> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return [];
  const path = `users/${uid}/friends`;
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as FriendEntry);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addFriendEntry(uid: string, card: FriendCodeCard): Promise<FriendEntry> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) {
    throw new Error('Sign in with Google to save friends.');
  }
  const entry: FriendEntry = {
    friendUid: card.ownerId,
    friendCode: card.friendCode,
    displayName: card.displayName.slice(0, 64),
    level: Math.max(1, Math.min(500, Math.round(card.level))),
    addedAt: Date.now(),
  };
  const path = `users/${uid}/friends/${card.ownerId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'friends', card.ownerId), entry);
    return entry;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeFriendEntry(uid: string, friendUid: string): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return;
  const path = `users/${uid}/friends/${friendUid}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'friends', friendUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchFriendFarm(friendUid: string): Promise<PlayerProfile | null> {
  if (!auth.currentUser) return null;
  const path = `users/${friendUid}`;
  try {
    const snap = await getDoc(doc(db, 'users', friendUid));
    if (!snap.exists()) return null;
    return normalizeProfile(snap.data() as PlayerProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function applyFriendHelpToCloud(
  friendUid: string,
  payload: {
    plots?: FarmPlot[];
    animals?: FarmAnimal[];
    recentHelpers: RecentHelper[];
  },
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid === friendUid) return;
  const path = `users/${friendUid}`;
  const updateBody: Record<string, unknown> = {
    recentHelpers: payload.recentHelpers.slice(-MAX_RECENT_HELPERS).map((h) => ({
      uid: h.uid.slice(0, 128),
      displayName: h.displayName.slice(0, 64),
      action: h.action,
      ...(h.detail ? { detail: h.detail.slice(0, 64) } : {}),
      at: h.at,
    })),
    updatedAt: Date.now(),
  };
  if (payload.plots) {
    updateBody.plots = payload.plots.slice(0, TOTAL_PLOTS).map((p) => ({
      x: p.x,
      z: p.z,
      unlocked: Boolean(p.unlocked),
      state: p.state,
      cropId: p.cropId ?? null,
      plantedAt: p.plantedAt ?? null,
      wateredAt: p.wateredAt ?? null,
      fertilized: Boolean(p.fertilized),
      friendWatered: Boolean(p.friendWatered),
    }));
  }
  if (payload.animals) {
    updateBody.animals = payload.animals.slice(0, MAX_ANIMALS).map((a) => ({
      id: a.id.slice(0, 64),
      type: a.type,
      name: a.name.slice(0, 32),
      state: a.state,
      fedAt: a.fedAt ?? null,
      x: Number(a.x.toFixed(2)),
      z: Number(a.z.toFixed(2)),
    }));
  }
  try {
    await updateDoc(doc(db, 'users', friendUid), updateBody);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function purchaseFriendListingInCloud(
  friendUid: string,
  nextListings: MarketListing[],
  nextPendingEarnings: number,
  nextRecentHelpers: RecentHelper[],
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid === friendUid) return;
  const path = `users/${friendUid}`;
  try {
    await updateDoc(doc(db, 'users', friendUid), {
      marketListings: nextListings.slice(0, MAX_STALL_SLOTS).map((l) => ({
        id: l.id.slice(0, 64),
        itemId: l.itemId,
        qty: Math.max(1, Math.round(l.qty)),
        price: Math.max(1, Math.round(l.price)),
        listedAt: l.listedAt,
      })),
      pendingEarnings: Math.max(0, Math.round(nextPendingEarnings)),
      recentHelpers: nextRecentHelpers.slice(-MAX_RECENT_HELPERS).map((h) => ({
        uid: h.uid.slice(0, 128),
        displayName: h.displayName.slice(0, 64),
        action: h.action,
        ...(h.detail ? { detail: h.detail.slice(0, 64) } : {}),
        at: h.at,
      })),
      updatedAt: Date.now(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
