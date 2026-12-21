import { Capacitor } from '@capacitor/core';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BarnModal } from './components/BarnModal';
import { BottomToolbar } from './components/BottomToolbar';
import { CraftingModal } from './components/CraftingModal';
import { DecorBar } from './components/DecorBar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingFeedbackLayer } from './components/FloatingFeedbackLayer';
import { FriendsModal, type FriendListItem } from './components/FriendsModal';
import { HouseModal } from './components/HouseModal';
import { LandExpansionModal } from './components/LandExpansionModal';
import { MarketStallModal } from './components/MarketStallModal';
import { OrdersQuestsModal } from './components/OrdersQuestsModal';
import { PenUpgradeModal } from './components/PenUpgradeModal';
import { PlacementBar } from './components/PlacementBar';
import { ShopModal } from './components/ShopModal';
import { TopHud } from './components/TopHud';
import { VisitingBanner } from './components/VisitingBanner';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { auth } from './firebase/config';
import {
  addFriendEntry,
  applyFriendHelpToCloud,
  createAccountWithEmail,
  fetchFriendFarm,
  formatAuthError,
  isAuthCancelError,
  loadFriends,
  loadOrCreateUserFarm,
  lookupFriendByCode,
  purchaseFriendListingInCloud,
  removeFriendEntry,
  saveUserFarm,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  upsertFriendCodeCard,
} from './firebase/farmService';
import {
  ANIMAL_PRODUCTS,
  ANIMALS,
  createAnimalId,
  createEmptyProductMap,
  ensurePensForAnimals,
  getAnimalProduction,
  getPenCapacity,
  getPenLevel,
  getPenNextUpgrade,
  getSpeciesCount,
  MAX_ANIMALS,
  pickAnimalName,
  PRODUCT_ORDER,
  randomPenPoint,
} from './game/animals';
import { farmAudio } from './game/audio';
import {
  BUILDINGS,
  consumeIngredients,
  CRAFTED_ITEMS,
  CRAFTED_ORDER,
  createBuildingId,
  createEmptyCraftedMap,
  hasIngredients,
  isBuildingPlacementValid,
  MAX_BUILDINGS,
  MAX_QUEUE_SLOTS,
  RECIPES,
  resolveBuildingState,
} from './game/buildings';
import {
  computeLevelFromTotalXp,
  createEmptyCropMap,
  CROP_ORDER,
  CROPS,
  formatRemaining,
  getPlotGrowth,
} from './game/crops';
import {
  createDecorId,
  DECORATIONS,
  isAutoConnectDecor,
  isDecorPlacementValid,
  MAX_DECORATIONS,
} from './game/decorations';
import {
  deriveUnlockedQuadrants,
  ExpansionQuadrant,
  getQuadrantById,
  getQuadrantForPlot,
  isQuadrantFullyUnlocked,
  unlockQuadrantPlots,
} from './game/expansion';
import {
  getHouseTierDef,
  HOUSE_ADDONS,
  HOUSE_ROOF_OPTIONS,
  HOUSE_SIDING_OPTIONS,
  HOUSE_TRIM_OPTIONS,
  normalizeHouse,
} from './game/house';
import { resolveActiveSeason } from './game/seasons';
import {
  adjustInventoryItem,
  createListingId,
  getInventoryQtyForItem,
  getMarketItemMeta,
  getRemainingHelpsToday,
  HELP_REWARD_COINS,
  HELP_REWARD_XP,
  incrementDailyHelp,
  MAX_RECENT_HELPERS,
  MAX_STALL_SLOTS,
  MOCK_NEIGHBOR_UIDS,
} from './game/market';
import {
  canFulfillOrder,
  countClaimableBoardItems,
  ensureDailyQuests,
  ensureTownOrders,
  generateTownOrder,
  incrementDailyQuestProgress,
  MAX_TOWN_ORDERS,
} from './game/quests';
import {
  createStarterProfile,
  loadGuestFriends,
  loadGuestNeighbors,
  loadGuestProfile,
  saveGuestFriends,
  saveGuestNeighbors,
  saveGuestProfile,
} from './game/storage';
import {
  AnimalProductId,
  AnimalType,
  BuildingType,
  CraftedItemId,
  CropId,
  DecorType,
  FloatingFeedback,
  FriendCodeCard,
  FriendEntry,
  HouseAddonId,
  HouseRoofColor,
  HouseSidingColor,
  HouseTrimColor,
  MarketItemId,
  ModalId,
  PlayerProfile,
  RecentHelper,
  SeasonPreference,
  SkyMode,
  ToastMessage,
  ToolId,
} from './game/types';
import {
  AnimalHoverEvent,
  BuildingHoverEvent,
  DecorPlacementStatusEvent,
  FarmSceneManager,
  PlacementStatusEvent,
  PlotHoverEvent,
  StallHoverEvent,
} from './three/FarmSceneManager';

function FarmApp() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<FarmSceneManager | null>(null);

  const [sessionMode, setSessionMode] = useState<'welcome' | 'guest' | 'auth'>('welcome');
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Initial preview profile shown on the gently orbiting Welcome Screen
  const [profile, setProfile] = useState<PlayerProfile>(() =>
    createStarterProfile('preview', 'Sunmeadow Preview'),
  );
  const [friends, setFriends] = useState<FriendEntry[]>([]);
  const [guestNeighbors, setGuestNeighbors] = useState<Record<string, PlayerProfile>>(() =>
    loadGuestNeighbors(),
  );
  const [visitingFarm, setVisitingFarm] = useState<PlayerProfile | null>(null);
  const [visitingIsMock, setVisitingIsMock] = useState(false);

  const [activeTool, setActiveTool] = useState<ToolId>('select');
  const [selectedCrop, setSelectedCrop] = useState<CropId>('wheat');
  const [activeModal, setActiveModal] = useState<ModalId>('none');
  const [activeBuildingId, setActiveBuildingId] = useState<string | null>(null);
  const [activePenSpecies, setActivePenSpecies] = useState<AnimalType | null>(null);
  const [expandQuadrant, setExpandQuadrant] = useState<ExpansionQuadrant | null>(null);
  const [decorEditMode, setDecorEditMode] = useState(false);
  const [selectedDecorId, setSelectedDecorId] = useState<string | null>(null);
  const [skyMode, setSkyMode] = useState<SkyMode>('day');
  const [seasonPref, setSeasonPref] = useState<SeasonPreference>(() => {
    try {
      const saved = window.localStorage.getItem('sunmeadow_season_pref');
      if (
        saved === 'auto' ||
        saved === 'christmas' ||
        saved === 'thanksgiving' ||
        saved === 'halloween' ||
        saved === 'spring' ||
        saved === 'summer' ||
        saved === 'early_autumn' ||
        saved === 'winter'
      ) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'auto';
  });
  const activeSeason = useMemo(() => resolveActiveSeason(seasonPref), [seasonPref]);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);

  const [hoverInfo, setHoverInfo] = useState<PlotHoverEvent | null>(null);
  const [animalHoverInfo, setAnimalHoverInfo] = useState<AnimalHoverEvent | null>(null);
  const [buildingHoverInfo, setBuildingHoverInfo] = useState<BuildingHoverEvent | null>(null);
  const [stallHoverInfo, setStallHoverInfo] = useState<StallHoverEvent | null>(null);
  const [noticeBoardHover, setNoticeBoardHover] = useState<StallHoverEvent | null>(null);
  const [placementStatus, setPlacementStatus] = useState<PlacementStatusEvent>({
    active: false,
    type: null,
    x: -6,
    z: 34,
    rotation: 0,
    valid: true,
  });
  const [decorPlacementStatus, setDecorPlacementStatus] = useState<DecorPlacementStatusEvent>({
    active: false,
    type: null,
    movingId: null,
    x: -4,
    z: 32,
    rotation: 0,
    valid: true,
    paintMode: false,
  });
  const [feedbackItems, setFeedbackItems] = useState<FloatingFeedback[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  const feedbackIdRef = useRef(1);
  const toastIdRef = useRef(1);
  const saveTimerRef = useRef<number | null>(null);
  const cardTimerRef = useRef<number | null>(null);

  // Mutable refs so isolated Three.js listeners always read fresh React state
  const stateRef = useRef({
    profile,
    activeTool,
    selectedCrop,
    sessionMode,
    activeModal,
    placementActive: placementStatus.active,
    decorPlacementActive: decorPlacementStatus.active,
    decorEditMode,
    visitingFarm,
    visitingIsMock,
    guestNeighbors,
  });
  stateRef.current = {
    profile,
    activeTool,
    selectedCrop,
    sessionMode,
    activeModal,
    placementActive: placementStatus.active,
    decorPlacementActive: decorPlacementStatus.active,
    decorEditMode,
    visitingFarm,
    visitingIsMock,
    guestNeighbors,
  };

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = toastIdRef.current++;
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2600);
  }, []);

  const spawnFeedback = useCallback(
    (
      screenX: number,
      screenY: number,
      text: string,
      color: FloatingFeedback['color'],
      subtext?: string,
    ) => {
      const id = feedbackIdRef.current++;
      setFeedbackItems((prev) => [...prev.slice(-14), { id, text, subtext, color, screenX, screenY }]);
      window.setTimeout(() => {
        setFeedbackItems((prev) => prev.filter((item) => item.id !== id));
      }, 1300);
    },
    [],
  );

  // Persist farm state cleanly (immediate option for livestock purchases/feeds/collections)
  const scheduleSave = useCallback((nextProfile: PlayerProfile, mode: 'guest' | 'auth', immediate = false) => {
    if (mode === 'guest') {
      saveGuestProfile(nextProfile);
      return;
    }
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    if (immediate) {
      void saveUserFarm(nextProfile).catch((err) => {
        console.error('Failed saving farm:', err);
      });
    } else {
      saveTimerRef.current = window.setTimeout(() => {
        saveTimerRef.current = null;
        void saveUserFarm(nextProfile).catch((err) => {
          console.error('Failed saving farm:', err);
        });
      }, 1050);
    }

    if (cardTimerRef.current !== null) {
      window.clearTimeout(cardTimerRef.current);
    }
    cardTimerRef.current = window.setTimeout(() => {
      cardTimerRef.current = null;
      void upsertFriendCodeCard(nextProfile).catch(() => {});
    }, 4500);
  }, []);

  const commitProfile = useCallback(
    (updater: (prev: PlayerProfile) => PlayerProfile, immediate = false) => {
      setProfile((prev) => {
        const next = updater(prev);
        const mode = stateRef.current.sessionMode;
        if (mode === 'guest' || mode === 'auth') {
          scheduleSave(next, mode, immediate);
        }
        return next;
      });
    },
    [scheduleSave],
  );

  // Open Roadside Market Stall modal (own or currently visited friend's stall)
  const handleStallClick = useCallback(() => {
    const {
      sessionMode: mode,
      activeModal: modal,
      placementActive,
      decorPlacementActive,
      decorEditMode: editingDecor,
    } = stateRef.current;
    if (mode === 'welcome' || modal !== 'none' || placementActive || decorPlacementActive || editingDecor) return;
    farmAudio.playClick();
    setActiveModal('stall');
  }, []);

  // Open Town Orders & Daily Quests modal when Notice Board is clicked
  const handleNoticeBoardClick = useCallback(() => {
    const {
      sessionMode: mode,
      activeModal: modal,
      placementActive,
      decorPlacementActive,
      decorEditMode: editingDecor,
      visitingFarm: visiting,
    } = stateRef.current;
    if (mode === 'welcome' || modal !== 'none' || placementActive || decorPlacementActive || editingDecor) return;
    if (visiting) {
      farmAudio.playClick();
      showToast('Return home to check your Town Orders & Daily Quests.', 'info');
      return;
    }
    farmAudio.playClick();
    setActiveModal('orders');
  }, [showToast]);

  // Open My Farmhouse upgrade/customization modal
  const handleHouseClick = useCallback(() => {
    const {
      sessionMode: mode,
      activeModal: modal,
      placementActive,
      decorPlacementActive,
      decorEditMode: editingDecor,
      visitingFarm: visiting,
    } = stateRef.current;
    if (mode === 'welcome' || modal !== 'none' || placementActive || decorPlacementActive || editingDecor) return;
    if (visiting) {
      farmAudio.playClick();
      showToast(`Admiring ${visiting.displayName}'s farmhouse!`, 'info');
      return;
    }
    farmAudio.playClick();
    setActiveModal('house');
  }, [showToast]);

  // Open dedicated Species Pen upgrade modal
  const handlePenClick = useCallback(
    (species: AnimalType) => {
      const {
        sessionMode: mode,
        activeModal: modal,
        placementActive,
        decorPlacementActive,
        decorEditMode: editingDecor,
        visitingFarm: visiting,
      } = stateRef.current;
      if (mode === 'welcome' || modal !== 'none' || placementActive || decorPlacementActive || editingDecor) return;
      if (visiting) {
        farmAudio.playClick();
        showToast(`${visiting.displayName}'s ${ANIMALS[species].name} Pen`, 'info');
        return;
      }
      farmAudio.playClick();
      setActivePenSpecies(species);
      setActiveModal('pen');
    },
    [showToast],
  );

  // Open Land Expansion modal when a "FOR SALE" signpost is clicked
  const handleExpansionSignClick = useCallback(
    (quadrantId: string) => {
      const {
        profile: cur,
        sessionMode: mode,
        activeModal: modal,
        placementActive,
        decorPlacementActive,
        decorEditMode: editingDecor,
        visitingFarm: visiting,
      } = stateRef.current;
      if (mode === 'welcome' || modal !== 'none' || placementActive || decorPlacementActive || editingDecor) return;
      if (visiting) return;
      const quadrant = getQuadrantById(quadrantId);
      if (!quadrant || isQuadrantFullyUnlocked(quadrant, cur.plots)) return;
      farmAudio.playClick();
      setExpandQuadrant(quadrant);
      setActiveModal('expand');
    },
    [],
  );

  // Select a placed decoration while in Move / Store mode
  const handleDecorClick = useCallback((decorId: string) => {
    const { sessionMode: mode, decorEditMode: editingDecor, decorPlacementActive } = stateRef.current;
    if (mode === 'welcome' || !editingDecor || decorPlacementActive) return;
    farmAudio.playClick();
    setSelectedDecorId(decorId);
  }, []);

  // Continuous drag-paint / multi-place handler for decorations, paths, fences, and walls
  const handleDecorPaintAt = useCallback(
    (type: DecorType, x: number, z: number, rotation: number) => {
      const { profile: cur, sessionMode: mode, visitingFarm: visiting } = stateRef.current;
      if (mode === 'welcome' || visiting) return;
      const def = DECORATIONS[type];
      const currentDecor = cur.decorations ?? [];
      if (currentDecor.length >= MAX_DECORATIONS) {
        farmAudio.playError();
        showToast('Decoration limit reached!', 'warning');
        return;
      }
      if (cur.coins < def.cost) {
        farmAudio.playError();
        showToast(`Need ${def.cost.toLocaleString()} coins for more ${def.name}.`, 'warning');
        return;
      }
      const finalRot = isAutoConnectDecor(type) ? 0 : rotation;
      if (
        !isDecorPlacementValid(
          type,
          x,
          z,
          finalRot,
          cur.buildings ?? [],
          currentDecor,
        )
      ) {
        return;
      }

      const newDecor = {
        id: createDecorId(),
        type,
        x,
        z,
        rotation: finalRot,
      };
      const nextDecor = [...currentDecor, newDecor];
      const now = Date.now();
      stateRef.current.profile = {
        ...cur,
        coins: cur.coins - def.cost,
        decorations: nextDecor,
        updatedAt: now,
      };
      farmAudio.playDecorPlace();
      sceneRef.current?.syncDecorations(nextDecor);

      commitProfile(
        (prev) => {
          const prevDecor = prev.decorations ?? [];
          if (
            prevDecor.length >= MAX_DECORATIONS ||
            prev.coins < def.cost ||
            !isDecorPlacementValid(type, x, z, finalRot, prev.buildings ?? [], prevDecor)
          ) {
            return prev;
          }
          return {
            ...prev,
            coins: prev.coins - def.cost,
            decorations: [...prevDecor, newDecor],
            updatedAt: now,
          };
        },
        false,
      );
    },
    [commitProfile, showToast],
  );

  // Open compact Crafting modal when a placed building is tapped (read-only when visiting)
  const handleBuildingClick = useCallback(
    (buildingId: string) => {
      const {
        sessionMode: mode,
        activeModal: modal,
        placementActive,
        decorPlacementActive,
        decorEditMode: editingDecor,
        visitingFarm: visiting,
      } = stateRef.current;
      if (mode === 'welcome' || modal !== 'none' || placementActive || decorPlacementActive || editingDecor) return;
      if (visiting) {
        const b = (visiting.buildings ?? []).find((item) => item.id === buildingId);
        const label = b ? BUILDINGS[b.type].name : 'Building';
        farmAudio.playClick();
        showToast(`${label} belongs to ${visiting.displayName} (read-only).`, 'info');
        return;
      }
      farmAudio.playClick();
      setActiveBuildingId(buildingId);
      setActiveModal('crafting');
    },
    [showToast],
  );

  // Handle crisp animal interaction (Feed / Collect / Neighbor Help) from Three.js raycaster
  const handleAnimalClick = useCallback(
    (animalId: string, screenPos: { x: number; y: number }) => {
      const {
        profile: cur,
        sessionMode: mode,
        activeModal: modal,
        placementActive,
        decorPlacementActive,
        decorEditMode: editingDecor,
        visitingFarm: visiting,
        visitingIsMock: isMock,
      } = stateRef.current;
      if (mode === 'welcome' || modal !== 'none' || placementActive || decorPlacementActive || editingDecor) return;

      // Neighbor Visit Mode: can feed hungry animals (up to 5 helps/day per friend)
      if (visiting) {
        const vAnimals = visiting.animals ?? [];
        const vIdx = vAnimals.findIndex((a) => a.id === animalId);
        if (vIdx === -1) return;
        const vAnimal = vAnimals[vIdx];
        const vDef = ANIMALS[vAnimal.type];
        const now = Date.now();
        const vProd = getAnimalProduction(vAnimal, now, visiting.plots);

        if (vProd.state === 'hungry' && vDef.feedQty > 0) {
          const remaining = getRemainingHelpsToday(cur.dailyHelps, visiting.uid, now);
          if (remaining <= 0) {
            farmAudio.playError();
            spawnFeedback(screenPos.x, screenPos.y, '5/5 helps used', 'info');
            showToast(`You reached today's help limit for ${visiting.displayName}.`, 'warning');
            return;
          }

          const nextAnimals = vAnimals.slice();
          nextAnimals[vIdx] = { ...vAnimal, state: 'producing', fedAt: now };
          const helperEntry: RecentHelper = {
            uid: cur.uid,
            displayName: cur.displayName,
            action: 'feed',
            detail: vAnimal.name,
            at: now,
          };
          const nextRecentHelpers = [...(visiting.recentHelpers ?? []), helperEntry].slice(
            -MAX_RECENT_HELPERS,
          );
          const nextVisiting: PlayerProfile = {
            ...visiting,
            animals: nextAnimals,
            recentHelpers: nextRecentHelpers,
            updatedAt: now,
          };

          setVisitingFarm(nextVisiting);
          if (isMock) {
            setGuestNeighbors((prev) => {
              const next = { ...prev, [visiting.uid]: nextVisiting };
              saveGuestNeighbors(next);
              return next;
            });
          } else {
            void applyFriendHelpToCloud(visiting.uid, {
              animals: nextAnimals,
              recentHelpers: nextRecentHelpers,
            }).catch((err) => {
              console.error('Failed saving neighbor feed help:', err);
              showToast('Could not sync help to cloud.', 'warning');
            });
          }

          farmAudio.playHelp();
          sceneRef.current?.spawnAnimalBurst(animalId, 'feed');
          spawnFeedback(
            screenPos.x,
            screenPos.y,
            `Fed ${vAnimal.name}!`,
            'gold',
            `+${HELP_REWARD_COINS}c · +${HELP_REWARD_XP} XP`,
          );

          const prevLevel = computeLevelFromTotalXp(cur.xp).level;
          const nextLevel = computeLevelFromTotalXp(cur.xp + HELP_REWARD_XP).level;
          if (nextLevel > prevLevel) {
            window.setTimeout(() => farmAudio.playLevelUp(), 180);
            showToast(`Level ${nextLevel} reached!`, 'success');
          }

          commitProfile((prev) => {
            const nextXp = prev.xp + HELP_REWARD_XP;
            return {
              ...prev,
              coins: prev.coins + HELP_REWARD_COINS,
              xp: nextXp,
              level: computeLevelFromTotalXp(nextXp).level,
              dailyHelps: incrementDailyHelp(prev.dailyHelps, visiting.uid, now),
              dailyQuests: incrementDailyQuestProgress(prev.dailyQuests, 'help', 1, now),
              updatedAt: now,
            };
          }, true);
          return;
        }

        farmAudio.playClick();
        if (vProd.isReady) {
          showToast(`${vAnimal.name}'s ${vDef.productName} is ready for ${visiting.displayName}.`, 'info');
        } else {
          spawnFeedback(
            screenPos.x,
            screenPos.y,
            formatRemaining(vProd.remainingMs),
            'info',
            `${vAnimal.name} · ${vDef.productName}`,
          );
        }
        return;
      }

      const animals = cur.animals ?? [];
      const idx = animals.findIndex((a) => a.id === animalId);
      if (idx === -1) return;

      const animal = animals[idx];
      const def = ANIMALS[animal.type];
      const now = Date.now();
      const prod = getAnimalProduction(animal, now, cur.plots);

      // 1. Ready -> Collect product + XP only (Strict Economy: sell in Barn / Stall / Orders for Coins!)
      if (prod.isReady) {
        const isGolden = sceneRef.current?.isGoldenHour() ?? false;
        const yieldQty = isGolden ? 2 : 1;
        const isPassive = def.feedQty === 0;
        farmAudio.playAnimalCollect();
        window.setTimeout(() => farmAudio.playAnimalCue(animal.type), 120);
        sceneRef.current?.spawnAnimalBurst(animalId, 'collect');
        spawnFeedback(
          screenPos.x,
          screenPos.y,
          `+${yieldQty} ${def.productName}`,
          'gold',
          isGolden
            ? `+${def.collectXp} XP · Golden Hour!`
            : `+${def.collectXp} XP`,
        );

        const prevLevel = computeLevelFromTotalXp(cur.xp).level;
        const nextLevel = computeLevelFromTotalXp(cur.xp + def.collectXp).level;
        if (nextLevel > prevLevel) {
          window.setTimeout(() => farmAudio.playLevelUp(), 180);
          showToast(`Level ${nextLevel} reached!`, 'success');
        }

        commitProfile((prev) => {
          const nextAnimals = (prev.animals ?? []).slice();
          nextAnimals[idx] = isPassive
            ? { ...animal, state: 'producing', fedAt: now }
            : { ...animal, state: 'hungry', fedAt: null };
          const nextXp = prev.xp + def.collectXp;
          const curProducts = { ...createEmptyProductMap(), ...(prev.inventory.products ?? {}) };
          return {
            ...prev,
            xp: nextXp,
            level: computeLevelFromTotalXp(nextXp).level,
            inventory: {
              ...prev.inventory,
              products: {
                ...curProducts,
                [def.productId]: (curProducts[def.productId] ?? 0) + yieldQty,
              },
            },
            animals: nextAnimals,
            updatedAt: now,
          };
        }, true);
        return;
      }

      // 2. Hungry -> Feed preferred crop (feedQty), universal 1× Soy Feed, or fallback crop (feedQty)
      if (prod.state === 'hungry' && def.feedQty > 0) {
        const preferred = def.preferredCrop;
        const needed = def.feedQty;
        const soyFeedOwned = cur.inventory.crafted?.soy_feed ?? 0;

        let cropToUse: CropId | null = null;
        let useSoyFeed = false;

        if ((cur.inventory.crops[preferred] ?? 0) >= needed) {
          cropToUse = preferred;
        } else if (soyFeedOwned >= 1) {
          useSoyFeed = true;
        } else {
          for (const candidate of CROP_ORDER) {
            if ((cur.inventory.crops[candidate] ?? 0) >= needed) {
              cropToUse = candidate;
              break;
            }
          }
        }

        if (!cropToUse && !useSoyFeed) {
          farmAudio.playError();
          spawnFeedback(
            screenPos.x,
            screenPos.y,
            `Need ${needed} ${CROPS[preferred].name}`,
            'info',
            'or 1 Soy Feed',
          );
          showToast(
            `Need ${needed}× ${CROPS[preferred].name} (or 1× Soy Feed from the Windmill) to feed ${animal.name}.`,
            'warning',
          );
          return;
        }

        farmAudio.playFeed();
        window.setTimeout(() => farmAudio.playAnimalCue(animal.type), 140);
        sceneRef.current?.spawnAnimalBurst(animalId, 'feed');
        const usedLabel = useSoyFeed ? 'Soy Feed' : `${needed}× ${CROPS[cropToUse!].name}`;
        spawnFeedback(
          screenPos.x,
          screenPos.y,
          `Fed ${usedLabel}!`,
          'xp',
          `${def.productName} in ${formatRemaining(def.productionMs)}`,
        );

        commitProfile((prev) => {
          const nextAnimals = (prev.animals ?? []).slice();
          nextAnimals[idx] = { ...animal, state: 'producing', fedAt: now };
          if (useSoyFeed) {
            const curCrafted = { ...createEmptyCraftedMap(), ...(prev.inventory.crafted ?? {}) };
            return {
              ...prev,
              inventory: {
                ...prev.inventory,
                crafted: {
                  ...curCrafted,
                  soy_feed: Math.max(0, (curCrafted.soy_feed ?? 0) - 1),
                },
              },
              animals: nextAnimals,
              dailyQuests: incrementDailyQuestProgress(prev.dailyQuests, 'feed', 1, now),
              updatedAt: now,
            };
          }
          return {
            ...prev,
            inventory: {
              ...prev.inventory,
              crops: {
                ...prev.inventory.crops,
                [cropToUse!]: Math.max(0, (prev.inventory.crops[cropToUse!] ?? 0) - needed),
              },
            },
            animals: nextAnimals,
            dailyQuests: incrementDailyQuestProgress(prev.dailyQuests, 'feed', 1, now),
            updatedAt: now,
          };
        }, true);
        return;
      }

      // 3. Producing -> Show live remaining countdown (with bee boost hint)
      farmAudio.playClick();
      spawnFeedback(
        screenPos.x,
        screenPos.y,
        formatRemaining(prod.remainingMs),
        'info',
        prod.beeBoosted
          ? `${animal.name} · Boosted +25%!`
          : `${animal.name} · ${def.productName}`,
      );
    },
    [commitProfile, showToast, spawnFeedback],
  );

  // Handle crisp plot interaction from Three.js raycaster
  const handlePlotClick = useCallback(
    (x: number, z: number, screenPos: { x: number; y: number }) => {
      const {
        profile: cur,
        activeTool: tool,
        selectedCrop: cropToPlant,
        sessionMode: mode,
        activeModal: modal,
        placementActive,
        decorPlacementActive,
        decorEditMode: editingDecor,
        visitingFarm: visiting,
        visitingIsMock: isMock,
      } = stateRef.current;
      if (mode === 'welcome' || modal !== 'none' || placementActive || decorPlacementActive || editingDecor) return;

      // Neighbor Visit Mode: read-only except watering dry planted crops (up to 5 helps/day)
      if (visiting) {
        const vIdx = visiting.plots.findIndex((p) => p.x === x && p.z === z);
        if (vIdx === -1) return;
        const vPlot = visiting.plots[vIdx];
        const now = Date.now();

        if (vPlot.unlocked && vPlot.cropId && vPlot.state === 'planted' && !vPlot.wateredAt) {
          const remaining = getRemainingHelpsToday(cur.dailyHelps, visiting.uid, now);
          if (remaining <= 0) {
            farmAudio.playError();
            spawnFeedback(screenPos.x, screenPos.y, '5/5 helps used', 'info');
            showToast(`You reached today's help limit for ${visiting.displayName}.`, 'warning');
            return;
          }

          const nextPlots = visiting.plots.slice();
          nextPlots[vIdx] = { ...vPlot, state: 'watered', wateredAt: now, friendWatered: true };
          const helperEntry: RecentHelper = {
            uid: cur.uid,
            displayName: cur.displayName,
            action: 'water',
            detail: CROPS[vPlot.cropId].name,
            at: now,
          };
          const nextRecentHelpers = [...(visiting.recentHelpers ?? []), helperEntry].slice(
            -MAX_RECENT_HELPERS,
          );
          const nextVisiting: PlayerProfile = {
            ...visiting,
            plots: nextPlots,
            recentHelpers: nextRecentHelpers,
            updatedAt: now,
          };

          setVisitingFarm(nextVisiting);
          if (isMock) {
            setGuestNeighbors((prev) => {
              const next = { ...prev, [visiting.uid]: nextVisiting };
              saveGuestNeighbors(next);
              return next;
            });
          } else {
            void applyFriendHelpToCloud(visiting.uid, {
              plots: nextPlots,
              recentHelpers: nextRecentHelpers,
            }).catch((err) => {
              console.error('Failed saving neighbor water help:', err);
              showToast('Could not sync help to cloud.', 'warning');
            });
          }

          farmAudio.playHelp();
          sceneRef.current?.spawnBurst(x, z, 'water');
          spawnFeedback(
            screenPos.x,
            screenPos.y,
            'Watered! +25% speed',
            'gold',
            `+${HELP_REWARD_COINS}c · +${HELP_REWARD_XP} XP`,
          );

          const prevLevel = computeLevelFromTotalXp(cur.xp).level;
          const nextLevel = computeLevelFromTotalXp(cur.xp + HELP_REWARD_XP).level;
          if (nextLevel > prevLevel) {
            window.setTimeout(() => farmAudio.playLevelUp(), 180);
            showToast(`Level ${nextLevel} reached!`, 'success');
          }

          commitProfile((prev) => {
            const nextXp = prev.xp + HELP_REWARD_XP;
            return {
              ...prev,
              coins: prev.coins + HELP_REWARD_COINS,
              xp: nextXp,
              level: computeLevelFromTotalXp(nextXp).level,
              dailyHelps: incrementDailyHelp(prev.dailyHelps, visiting.uid, now),
              dailyQuests: incrementDailyQuestProgress(prev.dailyQuests, 'help', 1, now),
              updatedAt: now,
            };
          }, true);
          return;
        }

        farmAudio.playClick();
        showToast('Tap dry planted crops or hungry animals to help this neighbor!', 'info');
        return;
      }

      const idx = cur.plots.findIndex((p) => p.x === x && p.z === z);
      if (idx === -1) return;
      const plot = cur.plots[idx];
      const now = Date.now();
      const growth = getPlotGrowth(plot, now);

      // 1. Locked plot -> open 4x4 Land Expansion modal for its quadrant
      if (!plot.unlocked) {
        const quadrant = getQuadrantForPlot(x, z);
        farmAudio.playClick();
        setExpandQuadrant(quadrant);
        setActiveModal('expand');
        return;
      }

      // 2. Harvest ready crops regardless of active tool (+1 bonus if friend-watered, composted, or Golden Hour)
      if (plot.cropId && growth.isReady) {
        const def = CROPS[plot.cropId];
        const bonusReasons: string[] = [];
        if (plot.friendWatered) bonusReasons.push('Friend Bonus');
        if (plot.fertilized) bonusReasons.push('Compost');
        if (sceneRef.current?.isGoldenHour()) bonusReasons.push('Golden Hour');
        const yieldQty = bonusReasons.length > 0 ? 2 : 1;

        farmAudio.playHarvest();
        sceneRef.current?.spawnBurst(x, z, 'harvest');
        spawnFeedback(
          screenPos.x,
          screenPos.y,
          `+${yieldQty} ${def.name}`,
          'gold',
          bonusReasons.length > 0
            ? `+${def.xpReward} XP · ${bonusReasons[0]}!`
            : `+${def.xpReward} XP`,
        );

        const prevLevel = computeLevelFromTotalXp(cur.xp).level;
        const nextLevel = computeLevelFromTotalXp(cur.xp + def.xpReward).level;
        if (nextLevel > prevLevel) {
          window.setTimeout(() => farmAudio.playLevelUp(), 180);
          showToast(`Level ${nextLevel} reached!`, 'success');
        }

        commitProfile((prev) => {
          const nextPlots = prev.plots.slice();
          nextPlots[idx] = {
            ...plot,
            state: 'plowed',
            cropId: null,
            plantedAt: null,
            wateredAt: null,
            fertilized: false,
            friendWatered: false,
          };
          const nextXp = prev.xp + def.xpReward;
          return {
            ...prev,
            xp: nextXp,
            level: computeLevelFromTotalXp(nextXp).level,
            inventory: {
              ...prev.inventory,
              crops: {
                ...prev.inventory.crops,
                [plot.cropId!]: (prev.inventory.crops[plot.cropId!] ?? 0) + yieldQty,
              },
            },
            plots: nextPlots,
            dailyQuests: incrementDailyQuestProgress(prev.dailyQuests, 'harvest', 1, now),
            updatedAt: now,
          };
        });
        return;
      }

      // 3. Tool-specific actions (with smart fallback on 'select')
      if (tool === 'plow' || (tool === 'select' && plot.state === 'empty')) {
        if (plot.state === 'empty') {
          farmAudio.playPlow();
          sceneRef.current?.spawnBurst(x, z, 'soil');
          spawnFeedback(screenPos.x, screenPos.y, 'Plowed', 'info', '+2 XP');
          commitProfile((prev) => {
            const nextPlots = prev.plots.slice();
            nextPlots[idx] = {
              ...plot,
              state: 'plowed',
              cropId: null,
              plantedAt: null,
              wateredAt: null,
              fertilized: false,
              friendWatered: false,
            };
            const nextXp = prev.xp + 2;
            return {
              ...prev,
              xp: nextXp,
              level: computeLevelFromTotalXp(nextXp).level,
              plots: nextPlots,
              updatedAt: now,
            };
          });
        } else {
          showToast('This plot is already plowed.', 'info');
        }
        return;
      }

      if (tool === 'plant' || (tool === 'select' && plot.state === 'plowed')) {
        if (plot.state === 'empty') {
          farmAudio.playError();
          showToast('Plow this plot first before planting.', 'warning');
          return;
        }
        if (plot.cropId) {
          showToast('A crop is already growing here.', 'info');
          return;
        }
        const seedsOwned = cur.inventory.seeds[cropToPlant] ?? 0;
        const def = CROPS[cropToPlant];
        if (seedsOwned < 1) {
          farmAudio.playError();
          spawnFeedback(screenPos.x, screenPos.y, 'No seeds', 'info');
          showToast(`Out of ${def.name} seeds — visit the Shop!`, 'warning');
          return;
        }
        farmAudio.playPlant();
        sceneRef.current?.spawnBurst(x, z, 'plant');
        spawnFeedback(screenPos.x, screenPos.y, `${def.name} planted`, 'xp');
        commitProfile((prev) => {
          const nextPlots = prev.plots.slice();
          nextPlots[idx] = { ...plot, state: 'planted', cropId: cropToPlant, plantedAt: now, wateredAt: null };
          return {
            ...prev,
            inventory: {
              ...prev.inventory,
              seeds: {
                ...prev.inventory.seeds,
                [cropToPlant]: Math.max(0, (prev.inventory.seeds[cropToPlant] ?? 0) - 1),
              },
            },
            plots: nextPlots,
            updatedAt: now,
          };
        });
        return;
      }

      if (tool === 'compost') {
        if (!plot.cropId || (plot.state !== 'planted' && plot.state !== 'watered')) {
          showToast('Plant a crop first to fertilize it with Compost.', 'info');
          return;
        }
        if (plot.fertilized) {
          showToast('This crop already has Compost applied!', 'info');
          return;
        }
        const compostOwned = cur.inventory.products?.rich_compost ?? 0;
        const heavyCompostOwned = cur.inventory.products?.saddle_oil ?? 0;
        if (compostOwned < 1 && heavyCompostOwned < 1) {
          farmAudio.playError();
          spawnFeedback(screenPos.x, screenPos.y, 'No Compost', 'info', 'Raise a Pony or Donkey!');
          showToast('No Compost in your Barn — raise a Pony or Donkey to produce it.', 'warning');
          return;
        }
        const useHeavy = compostOwned < 1;
        farmAudio.playCompost();
        sceneRef.current?.spawnBurst(x, z, 'plant');
        spawnFeedback(
          screenPos.x,
          screenPos.y,
          useHeavy ? 'Heavy Compost!' : 'Composted!',
          'xp',
          '2× speed · +1 yield',
        );
        commitProfile((prev) => {
          const nextPlots = prev.plots.slice();
          nextPlots[idx] = { ...plot, fertilized: true };
          const curProducts = { ...createEmptyProductMap(), ...(prev.inventory.products ?? {}) };
          const productKey: AnimalProductId = useHeavy ? 'saddle_oil' : 'rich_compost';
          return {
            ...prev,
            inventory: {
              ...prev.inventory,
              products: {
                ...curProducts,
                [productKey]: Math.max(0, (curProducts[productKey] ?? 0) - 1),
              },
            },
            plots: nextPlots,
            updatedAt: now,
          };
        });
        return;
      }

      if (tool === 'water' || (tool === 'select' && plot.state === 'planted' && plot.cropId)) {
        if (plot.cropId && plot.state === 'planted' && !plot.wateredAt) {
          farmAudio.playWater();
          sceneRef.current?.spawnBurst(x, z, 'water');
          spawnFeedback(screenPos.x, screenPos.y, 'Watered! +25% speed', 'water');
          commitProfile((prev) => {
            const nextPlots = prev.plots.slice();
            nextPlots[idx] = { ...plot, state: 'watered', wateredAt: now };
            return { ...prev, plots: nextPlots, updatedAt: now };
          });
        } else if (!plot.cropId) {
          showToast('Plant a crop first to water it.', 'info');
        } else {
          showToast(`${CROPS[plot.cropId].name}: ${formatRemaining(growth.remainingMs)} left.`, 'info');
        }
        return;
      }

      // Select tool on already-watered growing crop
      if (plot.cropId) {
        farmAudio.playClick();
        spawnFeedback(screenPos.x, screenPos.y, formatRemaining(growth.remainingMs), 'info', CROPS[plot.cropId].name);
      }
    },
    [commitProfile, showToast, spawnFeedback],
  );

  const displayFarm = visitingFarm ?? profile;

  // Unlock procedural Web Audio on first user interaction
  useEffect(() => {
    const unlock = () => farmAudio.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  // Mount isolated Three.js canvas once
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;
    const manager = new FarmSceneManager(host, {
      onPlotClick: (x, z, pos) => handlePlotClick(x, z, pos),
      onPlotHover: (info) => setHoverInfo(info),
      onAnimalClick: (animalId, pos) => handleAnimalClick(animalId, pos),
      onAnimalHover: (info) => setAnimalHoverInfo(info),
      onBuildingClick: (buildingId) => handleBuildingClick(buildingId),
      onBuildingHover: (info) => setBuildingHoverInfo(info),
      onStallClick: () => handleStallClick(),
      onStallHover: (info) => setStallHoverInfo(info),
      onNoticeBoardClick: () => handleNoticeBoardClick(),
      onNoticeBoardHover: (info) => setNoticeBoardHover(info),
      onHouseClick: () => handleHouseClick(),
      onPenClick: (species) => handlePenClick(species),
      onExpansionSignClick: (quadrantId) => handleExpansionSignClick(quadrantId),
      onDecorClick: (decorId) => handleDecorClick(decorId),
      onDecorPaintAt: (type, x, z, rotation) => handleDecorPaintAt(type, x, z, rotation),
      onPlacementChange: (status) => setPlacementStatus(status),
      onDecorPlacementChange: (status) => setDecorPlacementStatus(status),
    });
    sceneRef.current = manager;
    const now = Date.now();
    const initial = stateRef.current.visitingFarm ?? stateRef.current.profile;
    manager.syncPlots(initial.plots, now);
    manager.syncPens(ensurePensForAnimals(initial.pens ?? {}, initial.animals ?? []), initial.animals ?? []);
    manager.syncAnimals(initial.animals ?? [], now);
    manager.syncHouse(normalizeHouse(initial.house));
    manager.syncBuildings(initial.buildings ?? [], now);
    manager.syncDecorations(initial.decorations ?? []);
    manager.syncExpansionSigns(initial.plots, Boolean(stateRef.current.visitingFarm));
    manager.syncNoticeBoard(
      stateRef.current.visitingFarm ? 0 : countClaimableBoardItems(stateRef.current.profile),
    );
    manager.syncMarketStall(
      initial.marketListings?.length ?? 0,
      (initial.pendingEarnings ?? 0) > 0,
      Boolean(stateRef.current.visitingFarm),
    );
    manager.setSeason(resolveActiveSeason(seasonPref));
    manager.setSkyMode('day');

    return () => {
      manager.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    handlePlotClick,
    handleAnimalClick,
    handleBuildingClick,
    handleStallClick,
    handleNoticeBoardClick,
    handleHouseClick,
    handlePenClick,
    handleExpansionSignClick,
    handleDecorClick,
    handleDecorPaintAt,
  ]);

  // Sync plots, pens, animals, house, crafting buildings, decorations, signs, notice board, and market stall to Three.js
  useEffect(() => {
    const syncedPens = ensurePensForAnimals(displayFarm.pens ?? {}, displayFarm.animals ?? []);
    sceneRef.current?.syncPlots(displayFarm.plots, nowTick);
    sceneRef.current?.syncPens(syncedPens, displayFarm.animals ?? []);
    sceneRef.current?.syncAnimals(displayFarm.animals ?? [], nowTick);
    sceneRef.current?.syncHouse(normalizeHouse(displayFarm.house));
    sceneRef.current?.syncBuildings(displayFarm.buildings ?? [], nowTick);
    sceneRef.current?.syncDecorations(displayFarm.decorations ?? []);
    sceneRef.current?.syncExpansionSigns(displayFarm.plots, Boolean(visitingFarm));
    sceneRef.current?.syncNoticeBoard(visitingFarm ? 0 : countClaimableBoardItems(profile));
    sceneRef.current?.syncMarketStall(
      displayFarm.marketListings?.length ?? 0,
      (displayFarm.pendingEarnings ?? 0) > 0,
      Boolean(visitingFarm),
    );
  }, [
    displayFarm.plots,
    displayFarm.pens,
    displayFarm.animals,
    displayFarm.house,
    displayFarm.buildings,
    displayFarm.decorations,
    displayFarm.marketListings,
    displayFarm.pendingEarnings,
    profile,
    visitingFarm,
    nowTick,
  ]);

  useEffect(() => {
    sceneRef.current?.setSkyMode(skyMode);
  }, [skyMode]);

  useEffect(() => {
    sceneRef.current?.setSeason(activeSeason);
  }, [activeSeason]);

  useEffect(() => {
    sceneRef.current?.setActiveTool(activeTool);
  }, [activeTool]);

  useEffect(() => {
    sceneRef.current?.setWelcomeMode(sessionMode === 'welcome');
  }, [sessionMode]);

  // Real-time timestamp ticker for crops and animal production
  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 500);
    return () => window.clearInterval(id);
  }, []);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (user) {
        setAuthLoading(true);
        setAuthError(null);
        try {
          const loaded = await loadOrCreateUserFarm(user);
          setProfile(loaded);
          setSessionMode('auth');
          const loadedFriends = await loadFriends(user.uid);
          setFriends(loadedFriends);
        } catch (err) {
          console.error('Failed loading Firebase user farm:', err);
          setAuthError('Could not load your cloud farm. You can still play as a Guest.');
        } finally {
          setAuthLoading(false);
        }
      }
    });
    return unsub;
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stateRef.current.sessionMode === 'welcome') return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        if (stateRef.current.decorPlacementActive) {
          sceneRef.current?.cancelDecorPlacement();
        } else if (stateRef.current.decorEditMode) {
          setDecorEditMode(false);
          setSelectedDecorId(null);
          sceneRef.current?.setDecorEditMode(false);
        } else if (stateRef.current.placementActive) {
          sceneRef.current?.cancelPlacement();
        } else if (stateRef.current.activeModal !== 'none') {
          setActiveModal('none');
          setActiveBuildingId(null);
          setActivePenSpecies(null);
          setExpandQuadrant(null);
        } else if (stateRef.current.visitingFarm) {
          setVisitingFarm(null);
          setVisitingIsMock(false);
          sceneRef.current?.resetCamera();
        }
      } else if (e.key === '1') {
        setActiveTool('select');
      } else if (e.key === '2') {
        setActiveTool('plow');
      } else if (e.key === '3') {
        setActiveTool('plant');
      } else if (e.key === '4') {
        setActiveTool('water');
      } else if (e.key === '5') {
        setActiveTool('compost');
      } else if (e.key === 'r' || e.key === 'R') {
        if (stateRef.current.decorPlacementActive) {
          farmAudio.playClick();
          sceneRef.current?.rotateDecorPlacement();
        } else if (stateRef.current.placementActive) {
          farmAudio.playClick();
          sceneRef.current?.rotatePlacement();
        } else {
          sceneRef.current?.resetCamera();
        }
      } else if (e.key === 'm' || e.key === 'M') {
        setMuted(farmAudio.toggleMute());
      } else if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
      if (cardTimerRef.current !== null) window.clearTimeout(cardTimerRef.current);
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    farmAudio.playClick();
    try {
      await signInWithGoogle();
    } catch (err) {
      if (!isAuthCancelError(err)) {
        const message = formatAuthError(err);
        setAuthError(message);
        if (stateRef.current.sessionMode !== 'welcome') {
          showToast(message, 'warning');
        }
      }
      setAuthLoading(false);
    }
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    farmAudio.playClick();
    try {
      await signInWithEmail(email, password);
    } catch (err) {
      setAuthError(formatAuthError(err));
      setAuthLoading(false);
    }
  };

  const handleEmailSignUp = async (email: string, password: string, displayName?: string) => {
    setAuthLoading(true);
    setAuthError(null);
    farmAudio.playClick();
    try {
      await createAccountWithEmail(email, password, displayName);
    } catch (err) {
      setAuthError(formatAuthError(err));
      setAuthLoading(false);
    }
  };

  const handlePlayGuest = () => {
    farmAudio.playClick();
    const guest = loadGuestProfile();
    setProfile(guest);
    setFriends(loadGuestFriends());
    setGuestNeighbors(loadGuestNeighbors());
    setVisitingFarm(null);
    setVisitingIsMock(false);
    setSessionMode('guest');
    showToast('Playing as Guest · Progress saves locally', 'info');
  };

  const handleAuthAction = async () => {
    if (sessionMode === 'guest') {
      if (Capacitor.isNativePlatform()) {
        farmAudio.playClick();
        setAuthError(null);
        setSessionMode('welcome');
        return;
      }
      await handleGoogleSignIn();
      return;
    }
    if (authUser) {
      farmAudio.playClick();
      await signOutUser();
      setSessionMode('welcome');
      setActiveModal('none');
      setActivePenSpecies(null);
      setExpandQuadrant(null);
      setDecorEditMode(false);
      setSelectedDecorId(null);
      sceneRef.current?.cancelDecorPlacement();
      sceneRef.current?.setDecorEditMode(false);
      setVisitingFarm(null);
      setVisitingIsMock(false);
      setFriends([]);
    }
  };

  const handleCopyFriendCode = () => {
    navigator.clipboard?.writeText(profile.friendCode).catch(() => {});
    farmAudio.playClick();
    showToast(`Copied Friend Code: ${profile.friendCode}`, 'success');
  };

  const handleBuySeed = (cropId: CropId, qty: number) => {
    const def = CROPS[cropId];
    if (profile.level < def.unlockLevel) {
      farmAudio.playError();
      showToast(`Reach Level ${def.unlockLevel} to unlock ${def.name} seeds.`, 'warning');
      return;
    }
    const total = def.seedCost * qty;
    if (profile.coins < total) {
      farmAudio.playError();
      return;
    }
    farmAudio.playCoin();
    commitProfile((prev) => ({
      ...prev,
      coins: prev.coins - total,
      inventory: {
        ...prev.inventory,
        seeds: {
          ...prev.inventory.seeds,
          [cropId]: (prev.inventory.seeds[cropId] ?? 0) + qty,
        },
      },
      updatedAt: Date.now(),
    }));
    showToast(`Bought ${qty}× ${def.name} seed${qty > 1 ? 's' : ''}`, 'success');
  };

  const handleBuyAnimal = (type: AnimalType) => {
    const def = ANIMALS[type];
    if (profile.level < def.unlockLevel) {
      farmAudio.playError();
      showToast(`Reach Level ${def.unlockLevel} to unlock ${def.name}.`, 'warning');
      return;
    }
    const currentAnimals = profile.animals ?? [];
    if (currentAnimals.length >= MAX_ANIMALS) {
      farmAudio.playError();
      showToast('Your farm has reached the maximum livestock limit!', 'warning');
      return;
    }
    const curPens = ensurePensForAnimals(profile.pens ?? {}, currentAnimals);
    const penLevel = getPenLevel(curPens, type);
    const cap = getPenCapacity(penLevel);
    const existingSameType = getSpeciesCount(currentAnimals, type);
    if (existingSameType >= cap) {
      farmAudio.playError();
      setActivePenSpecies(type);
      setActiveModal('pen');
      showToast(`${def.name} Pen is full (${existingSameType}/${cap}) — upgrade to hold more!`, 'warning');
      return;
    }
    if (profile.coins < def.cost) {
      farmAudio.playError();
      showToast(`You need ${def.cost.toLocaleString()} coins for a ${def.name}.`, 'warning');
      return;
    }

    const pos = randomPenPoint(type, penLevel);
    const now = Date.now();
    const isPassive = def.feedQty === 0;
    const newAnimal = {
      id: createAnimalId(),
      type,
      name: pickAnimalName(type, existingSameType),
      state: isPassive ? ('producing' as const) : ('hungry' as const),
      fedAt: isPassive ? now : null,
      x: pos.x,
      z: pos.z,
    };

    farmAudio.playUnlock();
    commitProfile(
      (prev) => {
        const nextAnimals = [...(prev.animals ?? []), newAnimal];
        const prevPens = ensurePensForAnimals(prev.pens ?? {}, nextAnimals);
        return {
          ...prev,
          coins: prev.coins - def.cost,
          animals: nextAnimals,
          pens: {
            ...prevPens,
            [type]: prevPens[type] ?? { species: type, level: 1 },
          },
          updatedAt: Date.now(),
        };
      },
      true,
    );
    window.setTimeout(() => {
      sceneRef.current?.spawnAnimalBurst(newAnimal.id, 'buy');
    }, 60);
    showToast(`${newAnimal.name} (${def.name}) moved into the ${def.name} Pen!`, 'success');
  };

  const handleChangeSeasonPref = (pref: SeasonPreference) => {
    farmAudio.playClick();
    setSeasonPref(pref);
    try {
      window.localStorage.setItem('sunmeadow_season_pref', pref);
    } catch {
      // ignore storage errors
    }
    const resolved = resolveActiveSeason(pref);
    showToast(
      pref === 'auto' ? `Season: Auto (${resolved.label})` : `Season preview: ${resolved.label}`,
      'info',
    );
  };

  const handleUpgradePen = (species: AnimalType) => {
    const def = ANIMALS[species];
    const curPens = ensurePensForAnimals(profile.pens ?? {}, profile.animals ?? []);
    const level = getPenLevel(curPens, species);
    const nextTier = getPenNextUpgrade(level);
    if (!nextTier) return;
    if (profile.coins < nextTier.upgradeCost) {
      farmAudio.playError();
      showToast(`You need ${nextTier.upgradeCost.toLocaleString()} coins to upgrade this pen.`, 'warning');
      return;
    }

    farmAudio.playExpand();
    commitProfile(
      (prev) => {
        const prevPens = ensurePensForAnimals(prev.pens ?? {}, prev.animals ?? []);
        const prevLevel = getPenLevel(prevPens, species);
        const target = getPenNextUpgrade(prevLevel);
        if (!target || prev.coins < target.upgradeCost) return prev;
        return {
          ...prev,
          coins: prev.coins - target.upgradeCost,
          pens: {
            ...prevPens,
            [species]: { species, level: target.level },
          },
          updatedAt: Date.now(),
        };
      },
      true,
    );
    showToast(
      `${def.name} Pen upgraded to Lv.${nextTier.level} (Cap ${nextTier.capacity})!`,
      'success',
    );
  };

  const handleUpgradeHouseTier = (tier: 2 | 3 | 4 | 5) => {
    const curHouse = normalizeHouse(profile.house);
    if (tier !== curHouse.tier + 1) return;
    const def = getHouseTierDef(tier);
    if (profile.level < def.requiredLevel) {
      farmAudio.playError();
      showToast(`Reach Level ${def.requiredLevel} to build the ${def.name}.`, 'warning');
      return;
    }
    if (profile.coins < def.cost) {
      farmAudio.playError();
      showToast(`You need ${def.cost.toLocaleString()} coins for the ${def.name}.`, 'warning');
      return;
    }

    farmAudio.playExpand();
    window.setTimeout(() => farmAudio.playLevelUp(), 160);
    commitProfile(
      (prev) => {
        const prevHouse = normalizeHouse(prev.house);
        if (tier !== prevHouse.tier + 1 || prev.coins < def.cost) return prev;
        return {
          ...prev,
          coins: prev.coins - def.cost,
          house: {
            ...prevHouse,
            tier,
          },
          updatedAt: Date.now(),
        };
      },
      true,
    );
    showToast(`Upgraded to ${def.name}!`, 'success');
  };

  const handleSelectHouseColor = (
    part: 'siding' | 'roof' | 'trim',
    colorId: HouseSidingColor | HouseRoofColor | HouseTrimColor,
  ) => {
    const curHouse = normalizeHouse(profile.house);
    if (part === 'siding') {
      const id = colorId as HouseSidingColor;
      const opt = HOUSE_SIDING_OPTIONS.find((o) => o.id === id);
      if (!opt) return;
      const owned = curHouse.unlockedSidings.includes(id);
      if (!owned && profile.coins < opt.cost) {
        farmAudio.playError();
        showToast(`You need ${opt.cost.toLocaleString()} coins for ${opt.name}.`, 'warning');
        return;
      }
      farmAudio.playDecorPlace();
      commitProfile(
        (prev) => {
          const prevHouse = normalizeHouse(prev.house);
          const alreadyOwned = prevHouse.unlockedSidings.includes(id);
          if (!alreadyOwned && prev.coins < opt.cost) return prev;
          return {
            ...prev,
            coins: alreadyOwned ? prev.coins : prev.coins - opt.cost,
            house: {
              ...prevHouse,
              sidingColor: id,
              unlockedSidings: alreadyOwned
                ? prevHouse.unlockedSidings
                : [...prevHouse.unlockedSidings, id],
            },
            updatedAt: Date.now(),
          };
        },
        true,
      );
      showToast(`Applied ${opt.name} siding!`, 'success');
    } else if (part === 'roof') {
      const id = colorId as HouseRoofColor;
      const opt = HOUSE_ROOF_OPTIONS.find((o) => o.id === id);
      if (!opt) return;
      const owned = curHouse.unlockedRoofs.includes(id);
      if (!owned && profile.coins < opt.cost) {
        farmAudio.playError();
        showToast(`You need ${opt.cost.toLocaleString()} coins for ${opt.name}.`, 'warning');
        return;
      }
      farmAudio.playDecorPlace();
      commitProfile(
        (prev) => {
          const prevHouse = normalizeHouse(prev.house);
          const alreadyOwned = prevHouse.unlockedRoofs.includes(id);
          if (!alreadyOwned && prev.coins < opt.cost) return prev;
          return {
            ...prev,
            coins: alreadyOwned ? prev.coins : prev.coins - opt.cost,
            house: {
              ...prevHouse,
              roofColor: id,
              unlockedRoofs: alreadyOwned
                ? prevHouse.unlockedRoofs
                : [...prevHouse.unlockedRoofs, id],
            },
            updatedAt: Date.now(),
          };
        },
        true,
      );
      showToast(`Applied ${opt.name} roof!`, 'success');
    } else {
      const id = colorId as HouseTrimColor;
      const opt = HOUSE_TRIM_OPTIONS.find((o) => o.id === id);
      if (!opt) return;
      const owned = curHouse.unlockedTrims.includes(id);
      if (!owned && profile.coins < opt.cost) {
        farmAudio.playError();
        showToast(`You need ${opt.cost.toLocaleString()} coins for ${opt.name}.`, 'warning');
        return;
      }
      farmAudio.playDecorPlace();
      commitProfile(
        (prev) => {
          const prevHouse = normalizeHouse(prev.house);
          const alreadyOwned = prevHouse.unlockedTrims.includes(id);
          if (!alreadyOwned && prev.coins < opt.cost) return prev;
          return {
            ...prev,
            coins: alreadyOwned ? prev.coins : prev.coins - opt.cost,
            house: {
              ...prevHouse,
              trimColor: id,
              unlockedTrims: alreadyOwned
                ? prevHouse.unlockedTrims
                : [...prevHouse.unlockedTrims, id],
            },
            updatedAt: Date.now(),
          };
        },
        true,
      );
      showToast(`Applied ${opt.name} trim!`, 'success');
    }
  };

  const handleBuyHouseAddon = (addonId: HouseAddonId) => {
    const addon = HOUSE_ADDONS.find((a) => a.id === addonId);
    if (!addon) return;
    const curHouse = normalizeHouse(profile.house);
    if (curHouse.addons.includes(addonId)) return;
    if (profile.coins < addon.cost) {
      farmAudio.playError();
      showToast(`You need ${addon.cost.toLocaleString()} coins for ${addon.name}.`, 'warning');
      return;
    }

    farmAudio.playUnlock();
    commitProfile(
      (prev) => {
        const prevHouse = normalizeHouse(prev.house);
        if (prevHouse.addons.includes(addonId) || prev.coins < addon.cost) return prev;
        return {
          ...prev,
          coins: prev.coins - addon.cost,
          house: {
            ...prevHouse,
            addons: [...prevHouse.addons, addonId],
          },
          updatedAt: Date.now(),
        };
      },
      true,
    );
    showToast(`Added ${addon.name} to your farmhouse!`, 'success');
  };

  const handleSellCrop = (cropId: CropId, qty: number) => {
    const owned = profile.inventory.crops[cropId] ?? 0;
    const sellQty = Math.min(owned, qty);
    if (sellQty <= 0) return;
    const earned = sellQty * CROPS[cropId].sellPrice;
    farmAudio.playCoin();
    commitProfile((prev) => ({
      ...prev,
      coins: prev.coins + earned,
      inventory: {
        ...prev.inventory,
        crops: {
          ...prev.inventory.crops,
          [cropId]: Math.max(0, (prev.inventory.crops[cropId] ?? 0) - sellQty),
        },
      },
      updatedAt: Date.now(),
    }));
    showToast(`Sold ${sellQty}× ${CROPS[cropId].name} for ${earned} coins`, 'success');
  };

  const handleSellAllCrops = () => {
    const earned = CROP_ORDER.reduce(
      (sum, id) => sum + (profile.inventory.crops[id] ?? 0) * CROPS[id].sellPrice,
      0,
    );
    if (earned <= 0) return;
    farmAudio.playCoin();
    commitProfile((prev) => ({
      ...prev,
      coins: prev.coins + earned,
      inventory: {
        ...prev.inventory,
        crops: createEmptyCropMap(),
      },
      updatedAt: Date.now(),
    }));
    showToast(`Sold all crops for ${earned.toLocaleString()} coins!`, 'success');
  };

  const handleSellProduct = (productId: AnimalProductId, qty: number) => {
    const products = { ...createEmptyProductMap(), ...(profile.inventory.products ?? {}) };
    const owned = products[productId] ?? 0;
    const sellQty = Math.min(owned, qty);
    if (sellQty <= 0) return;
    const earned = sellQty * ANIMAL_PRODUCTS[productId].sellPrice;
    farmAudio.playCoin();
    commitProfile((prev) => {
      const curProducts = { ...createEmptyProductMap(), ...(prev.inventory.products ?? {}) };
      return {
        ...prev,
        coins: prev.coins + earned,
        inventory: {
          ...prev.inventory,
          products: {
            ...curProducts,
            [productId]: Math.max(0, (curProducts[productId] ?? 0) - sellQty),
          },
        },
        updatedAt: Date.now(),
      };
    }, true);
    showToast(`Sold ${sellQty}× ${ANIMAL_PRODUCTS[productId].name} for ${earned.toLocaleString()} coins`, 'success');
  };

  const handleSellAllProducts = () => {
    const products = { ...createEmptyProductMap(), ...(profile.inventory.products ?? {}) };
    const earned = PRODUCT_ORDER.reduce(
      (sum, id) => sum + (products[id] ?? 0) * ANIMAL_PRODUCTS[id].sellPrice,
      0,
    );
    if (earned <= 0) return;
    farmAudio.playCoin();
    commitProfile(
      (prev) => ({
        ...prev,
        coins: prev.coins + earned,
        inventory: {
          ...prev.inventory,
          products: createEmptyProductMap(),
        },
        updatedAt: Date.now(),
      }),
      true,
    );
    showToast(`Sold all animal goods for ${earned.toLocaleString()} coins!`, 'success');
  };

  const handleCycleSkyMode = () => {
    farmAudio.playClick();
    setSkyMode((prev) => {
      const next: SkyMode = prev === 'day' ? 'golden' : prev === 'golden' ? 'auto' : 'day';
      const label =
        next === 'day' ? 'Sunny Day' : next === 'golden' ? 'Golden Hour' : 'Auto Day/Night Cycle';
      showToast(`Sky: ${label}`, 'info');
      return next;
    });
  };

  const handleUnlockQuadrant = (quadrant: ExpansionQuadrant, method: 'coins' | 'gems') => {
    if (isQuadrantFullyUnlocked(quadrant, profile.plots)) return;
    if (method === 'coins') {
      if (profile.level < quadrant.requiredLevel) {
        farmAudio.playError();
        showToast(`Requires Level ${quadrant.requiredLevel} to unlock with coins.`, 'warning');
        return;
      }
      if (profile.coins < quadrant.coinCost) {
        farmAudio.playError();
        showToast(`You need ${quadrant.coinCost.toLocaleString()} coins.`, 'warning');
        return;
      }
    } else if (profile.gems < quadrant.gemCost) {
      farmAudio.playError();
      showToast(`You need ${quadrant.gemCost} gems.`, 'warning');
      return;
    }

    const now = Date.now();
    const xpBonus = 50;
    const prevLevel = computeLevelFromTotalXp(profile.xp).level;
    const nextLevel = computeLevelFromTotalXp(profile.xp + xpBonus).level;

    farmAudio.playExpand();
    sceneRef.current?.spawnQuadrantUnlockBurst(quadrant.id);
    setActiveModal('none');
    setExpandQuadrant(null);

    if (nextLevel > prevLevel) {
      window.setTimeout(() => farmAudio.playLevelUp(), 200);
      showToast(`Unlocked ${quadrant.label}! Level ${nextLevel}!`, 'success');
    } else {
      showToast(`Unlocked ${quadrant.label}! +${xpBonus} XP`, 'success');
    }

    commitProfile(
      (prev) => {
        const nextXp = prev.xp + xpBonus;
        const nextPlots = unlockQuadrantPlots(prev.plots, quadrant);
        return {
          ...prev,
          coins: method === 'coins' ? prev.coins - quadrant.coinCost : prev.coins,
          gems: method === 'gems' ? prev.gems - quadrant.gemCost : prev.gems,
          xp: nextXp,
          level: computeLevelFromTotalXp(nextXp).level,
          plots: nextPlots,
          unlockedQuadrants: deriveUnlockedQuadrants(nextPlots),
          updatedAt: now,
        };
      },
      true,
    );
  };

  const handleFulfillOrder = (orderId: string) => {
    const orders = ensureTownOrders(profile.orders, profile.level);
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    if (!canFulfillOrder(order, profile.inventory)) {
      farmAudio.playError();
      showToast('Gather the required items first.', 'warning');
      return;
    }

    const now = Date.now();
    const prevLevel = computeLevelFromTotalXp(profile.xp).level;
    const nextLevel = computeLevelFromTotalXp(profile.xp + order.rewardXp).level;
    farmAudio.playOrderComplete();
    if (nextLevel > prevLevel) {
      window.setTimeout(() => farmAudio.playLevelUp(), 200);
      showToast(`Order delivered! +${order.rewardCoins}c · Level ${nextLevel}!`, 'success');
    } else {
      showToast(`Order delivered! +${order.rewardCoins.toLocaleString()}c · +${order.rewardXp} XP`, 'success');
    }

    commitProfile(
      (prev) => {
        const curOrders = ensureTownOrders(prev.orders, prev.level);
        const target = curOrders.find((o) => o.id === orderId);
        if (!target || !canFulfillOrder(target, prev.inventory)) return prev;

        let nextInventory = prev.inventory;
        for (const req of target.items) {
          nextInventory = adjustInventoryItem(nextInventory, req.itemId, -req.qty);
        }
        const remaining = curOrders.filter((o) => o.id !== orderId);
        const nextXp = prev.xp + target.rewardXp;
        const nextLvl = computeLevelFromTotalXp(nextXp).level;
        const usedTitles = remaining.map((o) => o.title);
        while (remaining.length < MAX_TOWN_ORDERS) {
          const fresh = generateTownOrder(nextLvl, usedTitles);
          remaining.push(fresh);
          usedTitles.push(fresh.title);
        }
        return {
          ...prev,
          coins: prev.coins + target.rewardCoins,
          xp: nextXp,
          level: nextLvl,
          inventory: nextInventory,
          orders: remaining,
          updatedAt: now,
        };
      },
      true,
    );
  };

  const handleClaimQuest = (questId: string) => {
    const dailyState = ensureDailyQuests(profile.dailyQuests);
    const quest = dailyState.quests.find((q) => q.id === questId);
    if (!quest || quest.claimed || quest.progress < quest.target) return;

    const now = Date.now();
    const prevLevel = computeLevelFromTotalXp(profile.xp).level;
    const nextLevel = computeLevelFromTotalXp(profile.xp + quest.rewardXp).level;
    farmAudio.playOrderComplete();
    if (nextLevel > prevLevel) {
      window.setTimeout(() => farmAudio.playLevelUp(), 200);
    }
    showToast(
      `Quest complete! +${quest.rewardCoins}c · +${quest.rewardGems} gems · +${quest.rewardXp} XP`,
      'success',
    );

    commitProfile(
      (prev) => {
        const curDaily = ensureDailyQuests(prev.dailyQuests, now);
        const target = curDaily.quests.find((q) => q.id === questId);
        if (!target || target.claimed || target.progress < target.target) return prev;
        const nextXp = prev.xp + target.rewardXp;
        return {
          ...prev,
          coins: prev.coins + target.rewardCoins,
          gems: prev.gems + target.rewardGems,
          xp: nextXp,
          level: computeLevelFromTotalXp(nextXp).level,
          dailyQuests: {
            dateKey: curDaily.dateKey,
            quests: curDaily.quests.map((q) => (q.id === questId ? { ...q, claimed: true } : q)),
          },
          updatedAt: now,
        };
      },
      true,
    );
  };

  const handleStartPlaceDecor = (type: DecorType) => {
    const def = DECORATIONS[type];
    const currentDecor = profile.decorations ?? [];
    if (currentDecor.length >= MAX_DECORATIONS) {
      farmAudio.playError();
      showToast('Decoration limit reached!', 'warning');
      return;
    }
    if (profile.coins < def.cost) {
      farmAudio.playError();
      showToast(`You need ${def.cost.toLocaleString()} coins for a ${def.name}.`, 'warning');
      return;
    }
    farmAudio.playClick();
    setActiveModal('none');
    setDecorEditMode(false);
    setSelectedDecorId(null);
    sceneRef.current?.setDecorEditMode(false);
    sceneRef.current?.enterDecorPlacementMode(type, profile.buildings ?? [], currentDecor);
    showToast(
      isAutoConnectDecor(type)
        ? `Drag to paint ${def.name}, or tap Done when finished`
        : `Tap tiles to place ${def.name}, or tap Done when finished`,
      'info',
    );
  };

  const handleEnterDecorEditMode = () => {
    farmAudio.playClick();
    setActiveModal('none');
    sceneRef.current?.cancelPlacement();
    sceneRef.current?.cancelDecorPlacement();
    setSelectedDecorId(null);
    setDecorEditMode(true);
    sceneRef.current?.setDecorEditMode(true);
    showToast('Tap any placed decoration to Move or Remove', 'info');
  };

  const handleConfirmPlaceDecor = () => {
    const manager = sceneRef.current;
    if (!manager) return;
    const status = manager.getDecorPlacementState();
    if (!status.active || !status.type) return;

    const def = DECORATIONS[status.type];
    const currentDecor = profile.decorations ?? [];
    const isMoving = Boolean(status.movingId);

    if (!isMoving && currentDecor.length >= MAX_DECORATIONS) {
      farmAudio.playError();
      return;
    }
    if (!isMoving && profile.coins < def.cost) {
      farmAudio.playError();
      showToast(`You need ${def.cost.toLocaleString()} coins.`, 'warning');
      return;
    }
    const finalRot = !isMoving && isAutoConnectDecor(status.type) ? 0 : status.rotation;
    if (
      !isDecorPlacementValid(
        status.type,
        status.x,
        status.z,
        finalRot,
        profile.buildings ?? [],
        currentDecor,
        status.movingId ?? undefined,
      )
    ) {
      farmAudio.playError();
      showToast('That spot is blocked — move to an open green tile.', 'warning');
      return;
    }

    const now = Date.now();
    if (isMoving && status.movingId) {
      manager.cancelDecorPlacement();
      farmAudio.playDecorPlace();
      commitProfile(
        (prev) => ({
          ...prev,
          decorations: (prev.decorations ?? []).map((d) =>
            d.id === status.movingId
              ? { ...d, x: status.x, z: status.z, rotation: status.rotation }
              : d,
          ),
          updatedAt: now,
        }),
        true,
      );
      showToast(`Moved ${def.name}!`, 'success');
      return;
    }

    // Continuous multi-place mode: keep placement mode active until user taps Done
    handleDecorPaintAt(status.type, status.x, status.z, finalRot);
  };

  const handleMoveSelectedDecor = () => {
    if (!selectedDecorId) return;
    const target = (profile.decorations ?? []).find((d) => d.id === selectedDecorId);
    if (!target) return;
    farmAudio.playClick();
    setSelectedDecorId(null);
    sceneRef.current?.enterDecorPlacementMode(
      target.type,
      profile.buildings ?? [],
      profile.decorations ?? [],
      target.id,
    );
  };

  const handleStoreSelectedDecor = () => {
    if (!selectedDecorId) return;
    const target = (profile.decorations ?? []).find((d) => d.id === selectedDecorId);
    if (!target) return;
    const def = DECORATIONS[target.type];
    const refund = Math.round(def.cost * 0.5);
    farmAudio.playCoin();
    setSelectedDecorId(null);
    commitProfile(
      (prev) => ({
        ...prev,
        coins: prev.coins + refund,
        decorations: (prev.decorations ?? []).filter((d) => d.id !== target.id),
        updatedAt: Date.now(),
      }),
      true,
    );
    showToast(`Removed ${def.name} (+${refund}c refund)`, 'info');
  };

  const handleDoneDecorEdit = () => {
    farmAudio.playClick();
    setDecorEditMode(false);
    setSelectedDecorId(null);
    sceneRef.current?.setDecorEditMode(false);
  };

  const handleStartPlaceBuilding = (type: BuildingType) => {
    const def = BUILDINGS[type];
    const reqLevel = def.unlockLevel ?? 1;
    if (profile.level < reqLevel) {
      farmAudio.playError();
      showToast(`Reach Level ${reqLevel} to unlock ${def.name}.`, 'warning');
      return;
    }
    const current = profile.buildings ?? [];
    if (current.length >= MAX_BUILDINGS) {
      farmAudio.playError();
      showToast('You have reached the maximum number of buildings.', 'warning');
      return;
    }
    if (profile.coins < def.cost) {
      farmAudio.playError();
      showToast(`You need ${def.cost.toLocaleString()} coins for a ${def.name}.`, 'warning');
      return;
    }
    farmAudio.playClick();
    setActiveModal('none');
    setDecorEditMode(false);
    setSelectedDecorId(null);
    sceneRef.current?.setDecorEditMode(false);
    sceneRef.current?.cancelDecorPlacement();
    sceneRef.current?.enterPlacementMode(type, current);
    showToast(`Tap an open grass tile to place your ${def.name}`, 'info');
  };

  const handleConfirmPlaceBuilding = () => {
    const manager = sceneRef.current;
    if (!manager) return;
    const status = manager.getPlacementState();
    if (!status.active || !status.type) return;

    const def = BUILDINGS[status.type];
    const current = profile.buildings ?? [];
    if (current.length >= MAX_BUILDINGS) {
      farmAudio.playError();
      return;
    }
    if (profile.coins < def.cost) {
      farmAudio.playError();
      showToast(`You need ${def.cost.toLocaleString()} coins.`, 'warning');
      return;
    }
    if (!isBuildingPlacementValid(status.x, status.z, current)) {
      farmAudio.playError();
      showToast('That spot is blocked — move to an open green tile.', 'warning');
      return;
    }

    const newBuilding = {
      id: createBuildingId(),
      type: status.type,
      x: status.x,
      z: status.z,
      rotation: status.rotation,
      queue: [],
      ready: [],
    };

    manager.cancelPlacement();
    farmAudio.playPlaceBuilding();
    commitProfile(
      (prev) => ({
        ...prev,
        coins: prev.coins - def.cost,
        buildings: [...(prev.buildings ?? []), newBuilding],
        updatedAt: Date.now(),
      }),
      true,
    );
    window.setTimeout(() => {
      sceneRef.current?.spawnBuildingBurst(newBuilding.id, 'place');
    }, 60);
    showToast(`${def.name} placed! Tap it to start crafting.`, 'success');
  };

  const handleStartCraft = (buildingId: string, recipeId: CraftedItemId) => {
    const recipe = RECIPES[recipeId];
    const curBuildings = profile.buildings ?? [];
    const idx = curBuildings.findIndex((b) => b.id === buildingId);
    if (idx === -1) return;

    const now = Date.now();
    const resolved = resolveBuildingState(curBuildings[idx], now);
    if (resolved.queue.length >= MAX_QUEUE_SLOTS) {
      farmAudio.playError();
      showToast('Production queue is full (3/3).', 'warning');
      return;
    }
    if (!hasIngredients(profile.inventory, recipe)) {
      farmAudio.playError();
      showToast(`Missing ingredients for ${recipe.outputName}.`, 'warning');
      return;
    }

    const lastFinish =
      resolved.queue.length > 0
        ? resolved.queue[resolved.queue.length - 1].finishAt
        : now;
    const startedAt = Math.max(now, lastFinish);
    const finishAt = startedAt + recipe.durationMs;

    farmAudio.playCraftStart();
    sceneRef.current?.spawnBuildingBurst(buildingId, 'craft');

    commitProfile(
      (prev) => {
        const list = (prev.buildings ?? []).slice();
        const bIdx = list.findIndex((b) => b.id === buildingId);
        if (bIdx === -1) return prev;
        const freshResolved = resolveBuildingState(list[bIdx], now);
        if (freshResolved.queue.length >= MAX_QUEUE_SLOTS) return prev;
        list[bIdx] = {
          ...list[bIdx],
          queue: [...freshResolved.queue, { recipeId, startedAt, finishAt }],
          ready: freshResolved.ready,
        };
        return {
          ...prev,
          inventory: consumeIngredients(prev.inventory, recipe),
          buildings: list,
          updatedAt: now,
        };
      },
      true,
    );
    showToast(`Queued ${recipe.outputName}!`, 'success');
  };

  const handleCollectBuilding = (buildingId: string) => {
    const curBuildings = profile.buildings ?? [];
    const idx = curBuildings.findIndex((b) => b.id === buildingId);
    if (idx === -1) return;

    const now = Date.now();
    const resolved = resolveBuildingState(curBuildings[idx], now);
    if (resolved.ready.length === 0) return;

    const counts: Partial<Record<CraftedItemId, number>> = {};
    let totalXp = 0;
    for (const itemId of resolved.ready) {
      counts[itemId] = (counts[itemId] ?? 0) + 1;
      totalXp += CRAFTED_ITEMS[itemId].xpReward;
    }

    const firstId = resolved.ready[0];
    const headline =
      resolved.ready.length === 1
        ? `+${CRAFTED_ITEMS[firstId].name}`
        : `+${resolved.ready.length} Goods`;

    const screenPos = sceneRef.current?.projectBuildingToScreen(buildingId) ?? {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    };

    farmAudio.playCraftCollect();
    sceneRef.current?.spawnBuildingBurst(buildingId, 'collect');
    spawnFeedback(screenPos.x, screenPos.y, headline, 'gold', `+${totalXp} XP`);

    const prevLevel = computeLevelFromTotalXp(profile.xp).level;
    const nextLevel = computeLevelFromTotalXp(profile.xp + totalXp).level;
    if (nextLevel > prevLevel) {
      window.setTimeout(() => farmAudio.playLevelUp(), 180);
      showToast(`Level ${nextLevel} reached!`, 'success');
    }

    commitProfile(
      (prev) => {
        const list = (prev.buildings ?? []).slice();
        const bIdx = list.findIndex((b) => b.id === buildingId);
        if (bIdx === -1) return prev;
        const freshResolved = resolveBuildingState(list[bIdx], now);
        list[bIdx] = {
          ...list[bIdx],
          queue: freshResolved.queue,
          ready: [],
        };
        const curCrafted = { ...createEmptyCraftedMap(), ...(prev.inventory.crafted ?? {}) };
        const nextCrafted = { ...curCrafted };
        for (const itemId of freshResolved.ready) {
          nextCrafted[itemId] = (nextCrafted[itemId] ?? 0) + 1;
        }
        const nextXp = prev.xp + freshResolved.ready.reduce((s, id) => s + CRAFTED_ITEMS[id].xpReward, 0);
        return {
          ...prev,
          xp: nextXp,
          level: computeLevelFromTotalXp(nextXp).level,
          inventory: {
            ...prev.inventory,
            crafted: nextCrafted,
          },
          buildings: list,
          updatedAt: now,
        };
      },
      true,
    );
  };

  const handleSellCrafted = (itemId: CraftedItemId, qty: number) => {
    const crafted = { ...createEmptyCraftedMap(), ...(profile.inventory.crafted ?? {}) };
    const owned = crafted[itemId] ?? 0;
    const sellQty = Math.min(owned, qty);
    if (sellQty <= 0) return;
    const earned = sellQty * CRAFTED_ITEMS[itemId].sellPrice;
    farmAudio.playCoin();
    commitProfile(
      (prev) => {
        const curCrafted = { ...createEmptyCraftedMap(), ...(prev.inventory.crafted ?? {}) };
        return {
          ...prev,
          coins: prev.coins + earned,
          inventory: {
            ...prev.inventory,
            crafted: {
              ...curCrafted,
              [itemId]: Math.max(0, (curCrafted[itemId] ?? 0) - sellQty),
            },
          },
          updatedAt: Date.now(),
        };
      },
      true,
    );
    showToast(`Sold ${sellQty}× ${CRAFTED_ITEMS[itemId].name} for ${earned.toLocaleString()} coins`, 'success');
  };

  const handleSellAllCrafted = () => {
    const crafted = { ...createEmptyCraftedMap(), ...(profile.inventory.crafted ?? {}) };
    const earned = CRAFTED_ORDER.reduce(
      (sum, id) => sum + (crafted[id] ?? 0) * CRAFTED_ITEMS[id].sellPrice,
      0,
    );
    if (earned <= 0) return;
    farmAudio.playCoin();
    commitProfile(
      (prev) => ({
        ...prev,
        coins: prev.coins + earned,
        inventory: {
          ...prev.inventory,
          crafted: createEmptyCraftedMap(),
        },
        updatedAt: Date.now(),
      }),
      true,
    );
    showToast(`Sold all crafted goods for ${earned.toLocaleString()} coins!`, 'success');
  };

  const handleAddFriend = async (card: FriendCodeCard) => {
    const profileFriend = {
      uid: card.ownerId,
      displayName: card.displayName.slice(0, 64),
      friendCode: card.friendCode,
      level: Math.max(1, Math.min(500, Math.round(card.level))),
    };

    if (sessionMode === 'auth' && authUser) {
      const entry = await addFriendEntry(authUser.uid, card);
      setFriends((prev) => [...prev.filter((f) => f.friendUid !== entry.friendUid), entry]);
      commitProfile(
        (prev) => ({
          ...prev,
          friends: [...(prev.friends ?? []).filter((f) => f.uid !== profileFriend.uid), profileFriend],
          updatedAt: Date.now(),
        }),
        true,
      );
      showToast(`Added ${entry.displayName}!`, 'success');
    } else {
      const entry: FriendEntry = {
        friendUid: card.ownerId,
        friendCode: card.friendCode,
        displayName: card.displayName,
        level: card.level,
        addedAt: Date.now(),
      };
      setFriends((prev) => {
        const next = [...prev.filter((f) => f.friendUid !== entry.friendUid), entry];
        saveGuestFriends(next);
        return next;
      });
      commitProfile(
        (prev) => ({
          ...prev,
          friends: [...(prev.friends ?? []).filter((f) => f.uid !== profileFriend.uid), profileFriend],
          updatedAt: Date.now(),
        }),
        true,
      );
    }
  };

  const handleRemoveFriend = async (friendUid: string) => {
    if (sessionMode === 'auth' && authUser) {
      await removeFriendEntry(authUser.uid, friendUid);
    }
    setFriends((prev) => {
      const next = prev.filter((f) => f.friendUid !== friendUid);
      if (sessionMode === 'guest') saveGuestFriends(next);
      return next;
    });
    commitProfile(
      (prev) => ({
        ...prev,
        friends: (prev.friends ?? []).filter((f) => f.uid !== friendUid),
        updatedAt: Date.now(),
      }),
      true,
    );
    showToast('Friend removed', 'info');
  };

  const handleVisitFriend = async (friendUid: string, isMock?: boolean) => {
    farmAudio.playClick();
    sceneRef.current?.cancelPlacement();
    sceneRef.current?.cancelDecorPlacement();
    setDecorEditMode(false);
    setSelectedDecorId(null);
    sceneRef.current?.setDecorEditMode(false);
    setExpandQuadrant(null);

    const treatAsMock =
      Boolean(isMock) || (MOCK_NEIGHBOR_UIDS as readonly string[]).includes(friendUid);

    if (treatAsMock) {
      const map =
        Object.keys(guestNeighbors).length > 0 ? guestNeighbors : loadGuestNeighbors();
      const target = map[friendUid];
      if (!target) {
        showToast('Could not load sample neighbor farm.', 'warning');
        return;
      }
      setVisitingFarm(target);
      setVisitingIsMock(true);
      setActiveModal('none');
      setActiveBuildingId(null);
      sceneRef.current?.resetCamera();
      showToast(`Visiting ${target.displayName}'s Farm`, 'success');
      return;
    }

    try {
      const cloudFarm = await fetchFriendFarm(friendUid);
      if (!cloudFarm) {
        farmAudio.playError();
        showToast('Could not find this friend farm.', 'warning');
        return;
      }
      setVisitingFarm(cloudFarm);
      setVisitingIsMock(false);
      setActiveModal('none');
      setActiveBuildingId(null);
      sceneRef.current?.resetCamera();
      showToast(`Visiting ${cloudFarm.displayName}'s Farm`, 'success');
    } catch (err) {
      console.error('Failed loading friend farm:', err);
      farmAudio.playError();
      showToast('Unable to visit friend farm right now.', 'error');
    }
  };

  const handleReturnHome = () => {
    farmAudio.playClick();
    setVisitingFarm(null);
    setVisitingIsMock(false);
    setActiveModal('none');
    setActiveBuildingId(null);
    sceneRef.current?.resetCamera();
  };

  // Roadside Market Stall handlers
  const handleCreateListing = (itemId: MarketItemId, qty: number, price: number) => {
    if (visitingFarm) return;
    const currentListings = profile.marketListings ?? [];
    if (currentListings.length >= MAX_STALL_SLOTS) {
      farmAudio.playError();
      showToast(`All ${MAX_STALL_SLOTS} stall slots are full!`, 'warning');
      return;
    }
    const owned = getInventoryQtyForItem(profile.inventory, itemId);
    const safeQty = Math.max(1, Math.min(qty, owned));
    if (owned < 1) {
      farmAudio.playError();
      showToast('Not enough items in your Barn.', 'warning');
      return;
    }
    const safePrice = Math.max(1, Math.min(100_000, Math.round(price)));
    const meta = getMarketItemMeta(itemId);
    const listing = {
      id: createListingId(),
      itemId,
      qty: safeQty,
      price: safePrice,
      listedAt: Date.now(),
    };

    farmAudio.playCoin();
    commitProfile(
      (prev) => ({
        ...prev,
        inventory: adjustInventoryItem(prev.inventory, itemId, -safeQty),
        marketListings: [...(prev.marketListings ?? []), listing].slice(0, MAX_STALL_SLOTS),
        updatedAt: Date.now(),
      }),
      true,
    );
    showToast(`Listed ${safeQty}× ${meta.name} for ${safePrice.toLocaleString()}c`, 'success');
  };

  const handleCancelListing = (listingId: string) => {
    if (visitingFarm) return;
    const listing = (profile.marketListings ?? []).find((l) => l.id === listingId);
    if (!listing) return;
    const meta = getMarketItemMeta(listing.itemId);
    farmAudio.playClick();
    commitProfile(
      (prev) => ({
        ...prev,
        inventory: adjustInventoryItem(prev.inventory, listing.itemId, listing.qty),
        marketListings: (prev.marketListings ?? []).filter((l) => l.id !== listingId),
        updatedAt: Date.now(),
      }),
      true,
    );
    showToast(`Returned ${listing.qty}× ${meta.name} to Barn`, 'info');
  };

  const handleClaimEarnings = () => {
    const earnings = profile.pendingEarnings ?? 0;
    if (earnings <= 0) return;
    farmAudio.playCoin();
    commitProfile(
      (prev) => ({
        ...prev,
        coins: prev.coins + (prev.pendingEarnings ?? 0),
        pendingEarnings: 0,
        updatedAt: Date.now(),
      }),
      true,
    );
    showToast(`Collected ${earnings.toLocaleString()} Coins from stall sales!`, 'success');
  };

  const handleBuyListing = (listingId: string) => {
    if (!visitingFarm) return;
    const listings = visitingFarm.marketListings ?? [];
    const listing = listings.find((l) => l.id === listingId);
    if (!listing) return;
    if (profile.coins < listing.price) {
      farmAudio.playError();
      showToast(`You need ${listing.price.toLocaleString()} coins to buy this.`, 'warning');
      return;
    }

    const now = Date.now();
    const meta = getMarketItemMeta(listing.itemId);
    const nextListings = listings.filter((l) => l.id !== listingId);
    const nextPendingEarnings = (visitingFarm.pendingEarnings ?? 0) + listing.price;
    const helperEntry: RecentHelper = {
      uid: profile.uid,
      displayName: profile.displayName,
      action: 'buy',
      detail: `${listing.qty}× ${meta.name}`,
      at: now,
    };
    const nextRecentHelpers = [...(visitingFarm.recentHelpers ?? []), helperEntry].slice(
      -MAX_RECENT_HELPERS,
    );
    const nextVisiting: PlayerProfile = {
      ...visitingFarm,
      marketListings: nextListings,
      pendingEarnings: nextPendingEarnings,
      recentHelpers: nextRecentHelpers,
      updatedAt: now,
    };

    setVisitingFarm(nextVisiting);
    if (visitingIsMock) {
      setGuestNeighbors((prev) => {
        const next = { ...prev, [visitingFarm.uid]: nextVisiting };
        saveGuestNeighbors(next);
        return next;
      });
    } else {
      void purchaseFriendListingInCloud(
        visitingFarm.uid,
        nextListings,
        nextPendingEarnings,
        nextRecentHelpers,
      ).catch((err) => {
        console.error('Failed completing market purchase:', err);
        showToast('Could not sync purchase with cloud.', 'warning');
      });
    }

    farmAudio.playMarketBuy();
    commitProfile(
      (prev) => ({
        ...prev,
        coins: prev.coins - listing.price,
        inventory: adjustInventoryItem(prev.inventory, listing.itemId, listing.qty),
        updatedAt: now,
      }),
      true,
    );
    showToast(`Bought ${listing.qty}× ${meta.name} for ${listing.price.toLocaleString()}c!`, 'success');
  };

  const friendListItems = useMemo<FriendListItem[]>(() => {
    if (sessionMode === 'guest') {
      return MOCK_NEIGHBOR_UIDS.map((uid) => guestNeighbors[uid])
        .filter((f): f is PlayerProfile => Boolean(f))
        .map((farm) => {
          const unlockedPlots = farm.plots.filter((p) => p.unlocked).length;
          const animalCount = (farm.animals ?? []).length;
          const stallCount = (farm.marketListings ?? []).length;
          return {
            uid: farm.uid,
            displayName: farm.displayName,
            friendCode: farm.friendCode,
            level: farm.level,
            isMock: true,
            summary: `${unlockedPlots} plots · ${animalCount} animals · ${stallCount} stall items`,
          };
        });
    }

    // Merge profile.friends array with any legacy subcollection friends
    const byUid = new Map<string, FriendListItem>();
    for (const f of friends) {
      byUid.set(f.friendUid, {
        uid: f.friendUid,
        displayName: f.displayName,
        friendCode: f.friendCode,
        level: f.level,
      });
    }
    for (const f of profile.friends ?? []) {
      byUid.set(f.uid, {
        uid: f.uid,
        displayName: f.displayName,
        friendCode: f.friendCode,
        level: f.level,
      });
    }
    return Array.from(byUid.values());
  }, [sessionMode, guestNeighbors, friends, profile.friends]);

  const readyCount = useMemo(() => {
    const readyCrops = profile.plots.filter(
      (p) => p.unlocked && p.cropId && getPlotGrowth(p, nowTick).isReady,
    ).length;
    const readyAnimals = (profile.animals ?? []).filter(
      (a) => getAnimalProduction(a, nowTick, profile.plots).isReady,
    ).length;
    const readyCrafted = (profile.buildings ?? []).reduce(
      (sum, b) => sum + resolveBuildingState(b, nowTick).ready.length,
      0,
    );
    return readyCrops + readyAnimals + readyCrafted;
  }, [profile.plots, profile.animals, profile.buildings, nowTick]);

  const claimableBoardCount = useMemo(() => countClaimableBoardItems(profile), [profile]);

  const selectedDecor = useMemo(() => {
    if (!selectedDecorId) return null;
    return (profile.decorations ?? []).find((d) => d.id === selectedDecorId) ?? null;
  }, [selectedDecorId, profile.decorations]);

  // Hover tooltip (board, stall, animals & buildings take priority over plots; hidden during placement/edit)
  const hoverTooltip = useMemo(() => {
    if (
      sessionMode === 'welcome' ||
      activeModal !== 'none' ||
      placementStatus.active ||
      decorPlacementStatus.active ||
      decorEditMode
    ) {
      return null;
    }

    if (noticeBoardHover) {
      return {
        x: noticeBoardHover.screenX,
        y: noticeBoardHover.screenY,
        text: visitingFarm
          ? 'Town Orders Board (return home to view yours)'
          : claimableBoardCount > 0
            ? `Orders & Quests Board · ${claimableBoardCount} ready to claim!`
            : 'Orders & Quests Board · Tap to view',
        accent: claimableBoardCount > 0 && !visitingFarm ? '#9e6416' : '#5b3f24',
      };
    }

    if (stallHoverInfo) {
      const listingCount = displayFarm.marketListings?.length ?? 0;
      const pending = displayFarm.pendingEarnings ?? 0;
      if (visitingFarm) {
        return {
          x: stallHoverInfo.screenX,
          y: stallHoverInfo.screenY,
          text: `${visitingFarm.displayName}'s Stall · ${listingCount} item${listingCount === 1 ? '' : 's'} for sale`,
          accent: '#8f5d00',
        };
      }
      return {
        x: stallHoverInfo.screenX,
        y: stallHoverInfo.screenY,
        text:
          pending > 0
            ? `My Market Stall · ${pending.toLocaleString()}c ready to claim!`
            : `My Market Stall · ${listingCount}/${MAX_STALL_SLOTS} listed`,
        accent: '#8f5d00',
      };
    }

    if (animalHoverInfo) {
      const animal = (displayFarm.animals ?? []).find((a) => a.id === animalHoverInfo.animalId);
      if (animal) {
        const def = ANIMALS[animal.type];
        const prod = getAnimalProduction(animal, nowTick, displayFarm.plots);
        if (visitingFarm) {
          if (prod.state === 'hungry' && def.feedQty > 0) {
            return {
              x: animalHoverInfo.screenX,
              y: animalHoverInfo.screenY,
              text: `${animal.name} (${def.name}) · Hungry — Tap to help (+25c · +15 XP)`,
              accent: '#2c7a3b',
            };
          }
          if (prod.isReady) {
            return {
              x: animalHoverInfo.screenX,
              y: animalHoverInfo.screenY,
              text: `${animal.name} (${def.name}) · ${def.productName} ready for ${visitingFarm.displayName}`,
              accent: '#8f5d00',
            };
          }
          return {
            x: animalHoverInfo.screenX,
            y: animalHoverInfo.screenY,
            text: `${animal.name} (${def.name}) · ${def.productName} in ${formatRemaining(prod.remainingMs)}`,
            accent: '#295725',
          };
        }
        if (prod.isReady) {
          return {
            x: animalHoverInfo.screenX,
            y: animalHoverInfo.screenY,
            text: `${animal.name} (${def.name}) · Ready! Collect ${def.productName}`,
            accent: '#8f5d00',
          };
        }
        if (prod.state === 'hungry' && def.feedQty > 0) {
          const feedLabel = `${def.feedQty}× ${CROPS[def.preferredCrop].name}`;
          return {
            x: animalHoverInfo.screenX,
            y: animalHoverInfo.screenY,
            text: `${animal.name} (${def.name}) · Hungry — Feed ${feedLabel} (or Soy Feed)`,
            accent: '#7a4d22',
          };
        }
        return {
          x: animalHoverInfo.screenX,
          y: animalHoverInfo.screenY,
          text: `${animal.name} (${def.name}) · ${def.productName} in ${formatRemaining(prod.remainingMs)}${prod.beeBoosted ? ' (Flower Boost +25%)' : ''}`,
          accent: '#295725',
        };
      }
    }

    if (buildingHoverInfo) {
      const b = (displayFarm.buildings ?? []).find((item) => item.id === buildingHoverInfo.buildingId);
      if (b) {
        const def = BUILDINGS[b.type];
        const resolved = resolveBuildingState(b, nowTick);
        if (visitingFarm) {
          return {
            x: buildingHoverInfo.screenX,
            y: buildingHoverInfo.screenY,
            text: `${def.name} · ${visitingFarm.displayName}'s building`,
            accent: '#5a3c20',
          };
        }
        if (resolved.ready.length > 0) {
          return {
            x: buildingHoverInfo.screenX,
            y: buildingHoverInfo.screenY,
            text: `${def.name} · ${resolved.ready.length} ready to collect!`,
            accent: '#8f5d00',
          };
        }
        if (resolved.activeItem) {
          const item = CRAFTED_ITEMS[resolved.activeItem.recipeId];
          return {
            x: buildingHoverInfo.screenX,
            y: buildingHoverInfo.screenY,
            text: `${def.name} · ${item.name} in ${formatRemaining(resolved.activeRemainingMs)}`,
            accent: '#295725',
          };
        }
        return {
          x: buildingHoverInfo.screenX,
          y: buildingHoverInfo.screenY,
          text: `${def.name} · Tap to craft`,
          accent: '#5a3c20',
        };
      }
    }

    if (!hoverInfo) return null;
    const plot = displayFarm.plots.find((p) => p.x === hoverInfo.x && p.z === hoverInfo.z);
    if (!plot) return null;
    if (visitingFarm) {
      if (plot.unlocked && plot.cropId && plot.state === 'planted' && !plot.wateredAt) {
        return {
          x: hoverInfo.screenX,
          y: hoverInfo.screenY,
          text: `${CROPS[plot.cropId].name} · Tap to water (+25c · +15 XP)`,
          accent: '#1b6d96',
        };
      }
      if (plot.unlocked && plot.cropId) {
        const g = getPlotGrowth(plot, nowTick);
        return {
          x: hoverInfo.screenX,
          y: hoverInfo.screenY,
          text: g.isReady
            ? `${CROPS[plot.cropId].name} · Ready for ${visitingFarm.displayName}`
            : `${CROPS[plot.cropId].name} · ${formatRemaining(g.remainingMs)}`,
          accent: '#4a5f32',
        };
      }
      return null;
    }
    if (!plot.unlocked) {
      const quad = getQuadrantForPlot(plot.x, plot.z);
      return {
        x: hoverInfo.screenX,
        y: hoverInfo.screenY,
        text: `${quad.label} · ${quad.coinCost.toLocaleString()}c (Lv.${quad.requiredLevel})`,
        accent: '#6d5434',
      };
    }
    if (plot.cropId) {
      const g = getPlotGrowth(plot, nowTick);
      const name = CROPS[plot.cropId].name;
      if (g.isReady) {
        return {
          x: hoverInfo.screenX,
          y: hoverInfo.screenY,
          text: `${name} · Ready to harvest!`,
          accent: '#8f5d00',
        };
      }
      const tags: string[] = [];
      if (plot.wateredAt) tags.push(plot.friendWatered ? 'friend-watered' : 'watered');
      if (plot.fertilized) tags.push('composted');
      return {
        x: hoverInfo.screenX,
        y: hoverInfo.screenY,
        text: `${name} · ${formatRemaining(g.remainingMs)}${tags.length ? ` (${tags.join(', ')})` : ''}`,
        accent: '#295725',
      };
    }
    if (plot.state === 'plowed') {
      return {
        x: hoverInfo.screenX,
        y: hoverInfo.screenY,
        text: 'Plowed · Ready to plant',
        accent: '#5a3618',
      };
    }
    return {
      x: hoverInfo.screenX,
      y: hoverInfo.screenY,
      text: 'Empty meadow · Click to plow',
      accent: '#4a5f32',
    };
  }, [
    noticeBoardHover,
    claimableBoardCount,
    stallHoverInfo,
    animalHoverInfo,
    buildingHoverInfo,
    hoverInfo,
    sessionMode,
    activeModal,
    placementStatus.active,
    decorPlacementStatus.active,
    decorEditMode,
    visitingFarm,
    displayFarm.animals,
    displayFarm.buildings,
    displayFarm.marketListings,
    displayFarm.pendingEarnings,
    displayFarm.plots,
    nowTick,
  ]);

  const activeBuilding = useMemo(() => {
    if (!activeBuildingId) return null;
    return (profile.buildings ?? []).find((b) => b.id === activeBuildingId) ?? null;
  }, [activeBuildingId, profile.buildings]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#cce7f6]">
      {/* Isolated full-bleed Three.js canvas host */}
      <div
        ref={canvasHostRef}
        className="fixed inset-0 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {sessionMode === 'welcome' ? (
        <WelcomeOverlay
          loading={authLoading}
          error={authError}
          onGoogleSignIn={handleGoogleSignIn}
          onEmailSignIn={handleEmailSignIn}
          onEmailSignUp={handleEmailSignUp}
          onPlayGuest={handlePlayGuest}
          onClearError={() => setAuthError(null)}
        />
      ) : (
        <>
          <TopHud
            profile={profile}
            isGuest={sessionMode === 'guest'}
            muted={muted}
            musicMuted={musicMuted}
            skyMode={skyMode}
            seasonPref={seasonPref}
            activeSeason={activeSeason}
            onChangeSeasonPref={handleChangeSeasonPref}
            onCycleSkyMode={handleCycleSkyMode}
            onCopyFriendCode={handleCopyFriendCode}
            onToggleMute={() => setMuted(farmAudio.toggleMute())}
            onToggleMusicMute={() => setMusicMuted(farmAudio.toggleMusicMute())}
            onResetCamera={() => sceneRef.current?.resetCamera()}
            onAuthAction={handleAuthAction}
          />

          {visitingFarm && (
            <VisitingBanner
              friendName={visitingFarm.displayName}
              friendLevel={visitingFarm.level}
              helpsRemaining={getRemainingHelpsToday(profile.dailyHelps, visitingFarm.uid, nowTick)}
              listingCount={visitingFarm.marketListings?.length ?? 0}
              onOpenStall={() => {
                farmAudio.playClick();
                setActiveModal('stall');
              }}
              onReturnHome={handleReturnHome}
            />
          )}

          {!visitingFarm &&
            (decorPlacementStatus.active || decorEditMode ? (
              <DecorBar
                placement={decorPlacementStatus}
                editMode={decorEditMode}
                selectedDecor={selectedDecor}
                coins={profile.coins}
                onRotate={() => {
                  farmAudio.playClick();
                  sceneRef.current?.rotateDecorPlacement();
                }}
                onConfirm={handleConfirmPlaceDecor}
                onTogglePaintMode={() => {
                  farmAudio.playClick();
                  sceneRef.current?.setDecorPaintMode(!decorPlacementStatus.paintMode);
                }}
                onCancelPlacement={() => {
                  farmAudio.playClick();
                  sceneRef.current?.cancelDecorPlacement();
                }}
                onMoveSelected={handleMoveSelectedDecor}
                onStoreSelected={handleStoreSelectedDecor}
                onDoneEdit={handleDoneDecorEdit}
              />
            ) : placementStatus.active ? (
              <PlacementBar
                status={placementStatus}
                coins={profile.coins}
                onRotate={() => {
                  farmAudio.playClick();
                  sceneRef.current?.rotatePlacement();
                }}
                onConfirm={handleConfirmPlaceBuilding}
                onCancel={() => {
                  farmAudio.playClick();
                  sceneRef.current?.cancelPlacement();
                }}
              />
            ) : (
              <BottomToolbar
                activeTool={activeTool}
                selectedCrop={selectedCrop}
                inventory={profile.inventory}
                playerLevel={profile.level}
                readyCount={readyCount}
                stallBadge={profile.pendingEarnings ?? 0}
                ordersBadge={claimableBoardCount}
                collapsed={dockCollapsed}
                onToggleCollapsed={() => setDockCollapsed((c) => !c)}
                onSelectTool={(t) => {
                  farmAudio.playClick();
                  setActiveTool(t);
                }}
                onSelectCrop={(c) => {
                  farmAudio.playClick();
                  setSelectedCrop(c);
                }}
                onOpenModal={(m) => {
                  farmAudio.playClick();
                  setActiveModal(m);
                }}
              />
            ))}

          {/* Plot, Animal & Building hover tooltip */}
          {hoverTooltip && (
            <div
              className="pointer-events-none fixed z-20 -translate-x-1/2 -translate-y-full rounded-lg border border-[#d6c3a1] bg-[#fffaf0]/95 px-2.5 py-1 text-[12px] font-semibold shadow-sm whitespace-nowrap"
              style={{
                left: `${hoverTooltip.x}px`,
                top: `${hoverTooltip.y - 14}px`,
                color: hoverTooltip.accent,
              }}
            >
              {hoverTooltip.text}
            </div>
          )}

          {/* Projected floating feedback badges */}
          <FloatingFeedbackLayer items={feedbackItems} />

          {/* Modals */}
          {activeModal === 'shop' && (
            <ShopModal
              profile={profile}
              onBuySeed={handleBuySeed}
              onBuyAnimal={handleBuyAnimal}
              onOpenPenUpgrade={(species) => {
                farmAudio.playClick();
                setActivePenSpecies(species);
                setActiveModal('pen');
              }}
              onStartPlaceBuilding={handleStartPlaceBuilding}
              onStartPlaceDecor={handleStartPlaceDecor}
              onEnterDecorEditMode={handleEnterDecorEditMode}
              onClose={() => setActiveModal('none')}
            />
          )}
          {activeModal === 'house' && (
            <HouseModal
              profile={profile}
              onUpgradeTier={handleUpgradeHouseTier}
              onSelectColor={handleSelectHouseColor}
              onBuyAddon={handleBuyHouseAddon}
              onClose={() => setActiveModal('none')}
            />
          )}
          {activeModal === 'pen' && activePenSpecies && (
            <PenUpgradeModal
              profile={profile}
              species={activePenSpecies}
              onUpgradePen={handleUpgradePen}
              onClose={() => {
                setActiveModal('none');
                setActivePenSpecies(null);
              }}
            />
          )}
          {activeModal === 'orders' && (
            <OrdersQuestsModal
              profile={profile}
              onFulfillOrder={handleFulfillOrder}
              onClaimQuest={handleClaimQuest}
              onClose={() => setActiveModal('none')}
            />
          )}
          {activeModal === 'expand' && expandQuadrant && (
            <LandExpansionModal
              quadrant={expandQuadrant}
              profile={profile}
              onUnlockWithCoins={(q) => handleUnlockQuadrant(q, 'coins')}
              onUnlockWithGems={(q) => handleUnlockQuadrant(q, 'gems')}
              onClose={() => {
                setActiveModal('none');
                setExpandQuadrant(null);
              }}
            />
          )}
          {activeModal === 'barn' && (
            <BarnModal
              profile={profile}
              onSellCrop={handleSellCrop}
              onSellAllCrops={handleSellAllCrops}
              onSellProduct={handleSellProduct}
              onSellAllProducts={handleSellAllProducts}
              onSellCrafted={handleSellCrafted}
              onSellAllCrafted={handleSellAllCrafted}
              onSelectSeedToPlant={(cropId) => {
                setSelectedCrop(cropId);
                setActiveTool('plant');
              }}
              onClose={() => setActiveModal('none')}
            />
          )}
          {activeModal === 'crafting' && activeBuilding && (
            <CraftingModal
              building={activeBuilding}
              profile={profile}
              nowTick={nowTick}
              onStartCraft={handleStartCraft}
              onCollectAll={handleCollectBuilding}
              onClose={() => {
                setActiveModal('none');
                setActiveBuildingId(null);
              }}
            />
          )}
          {activeModal === 'stall' && (
            <MarketStallModal
              mode={visitingFarm ? 'friend' : 'own'}
              farm={visitingFarm ?? profile}
              viewerCoins={profile.coins}
              viewerProfile={profile}
              onCreateListing={handleCreateListing}
              onCancelListing={handleCancelListing}
              onClaimEarnings={handleClaimEarnings}
              onBuyListing={handleBuyListing}
              onClose={() => setActiveModal('none')}
            />
          )}
          {activeModal === 'friends' && (
            <FriendsModal
              profile={profile}
              isGuest={sessionMode === 'guest'}
              friends={friendListItems}
              onCopyFriendCode={handleCopyFriendCode}
              onLookupFriend={lookupFriendByCode}
              onAddFriend={handleAddFriend}
              onRemoveFriend={handleRemoveFriend}
              onVisitFriend={handleVisitFriend}
              onRequestGoogleSignIn={handleGoogleSignIn}
              onClose={() => setActiveModal('none')}
            />
          )}
        </>
      )}

      {/* Toast notifications */}
      {toast && (
        <div
          key={toast.id}
          className={`pointer-events-none fixed left-1/2 top-[76px] z-50 rounded-xl border px-4 py-2 text-[13px] font-semibold shadow-md whitespace-nowrap animate-toast-slide ${
            toast.tone === 'success'
              ? 'border-[#86ba7c] bg-[#eef8e9] text-[#234d20]'
              : toast.tone === 'warning'
                ? 'border-[#dfb360] bg-[#fff4d6] text-[#6d4506]'
                : toast.tone === 'error'
                  ? 'border-[#df9b93] bg-[#fdf0ee] text-[#8d2a20]'
                  : 'border-[#d4c2a1] bg-[#fffaf0] text-[#3a2819]'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FarmApp />
    </ErrorBoundary>
  );
}
