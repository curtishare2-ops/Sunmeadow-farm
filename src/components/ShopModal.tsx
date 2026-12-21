import { Lock, Move, X } from 'lucide-react';
import { useState } from 'react';
import { ANIMAL_ORDER, ANIMALS, getPenCapacity, getPenLevel, MAX_ANIMALS } from '../game/animals';
import { BUILDING_ORDER, BUILDINGS, CRAFTED_ITEMS, MAX_BUILDINGS, RECIPES } from '../game/buildings';
import { CROP_ORDER, CROPS, formatGrowDuration } from '../game/crops';
import { DECOR_ORDER, DECORATIONS, MAX_DECORATIONS } from '../game/decorations';
import { AnimalType, BuildingType, CropId, DecorType, PlayerProfile, TOTAL_PLOTS } from '../game/types';
import { AnimalIcon, BuildingIcon, CoinIcon, CropIcon, DecorIcon } from './CropIcons';

interface ShopModalProps {
  profile: PlayerProfile;
  onBuySeed: (cropId: CropId, qty: number) => void;
  onBuyAnimal: (type: AnimalType) => void;
  onOpenPenUpgrade: (type: AnimalType) => void;
  onStartPlaceBuilding: (type: BuildingType) => void;
  onStartPlaceDecor: (type: DecorType) => void;
  onEnterDecorEditMode: () => void;
  onClose: () => void;
}

export function ShopModal({
  profile,
  onBuySeed,
  onBuyAnimal,
  onOpenPenUpgrade,
  onStartPlaceBuilding,
  onStartPlaceDecor,
  onEnterDecorEditMode,
  onClose,
}: ShopModalProps) {
  const [tab, setTab] = useState<'seeds' | 'animals' | 'buildings' | 'decor'>('seeds');
  const unlockedCount = profile.plots.filter((p) => p.unlocked).length;
  const animalCount = profile.animals?.length ?? 0;
  const buildingCount = profile.buildings?.length ?? 0;
  const decorCount = profile.decorations?.length ?? 0;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#281f14]/45 p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Farm Shop"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[700px] max-h-[82vh] flex flex-col rounded-2xl border border-[#cfb994] bg-[#fffaf0] shadow-[0_24px_64px_rgba(32,24,14,0.34)] overflow-hidden animate-modal-pop"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#e5d8bf] px-4 sm:px-5 py-3.5 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-[#3a2819] leading-tight">
              Farm Shop
            </h2>
            <p className="text-[11px] sm:text-[12px] text-[#786552] mt-0.5 truncate">
              {tab === 'seeds'
                ? `${unlockedCount}/${TOTAL_PLOTS} plots unlocked · Harvests go to Barn`
                : tab === 'animals'
                  ? `${animalCount}/${MAX_ANIMALS} animals · Collect goods for your Barn`
                  : tab === 'buildings'
                    ? `${buildingCount}/${MAX_BUILDINGS} buildings · Craft goods to sell for Coins`
                    : `${decorCount}/${MAX_DECORATIONS} decorations · Paths & fences auto-connect`}
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 text-[13px] sm:text-[14px] font-bold text-[#3a2819] font-mono-nums">
              <CoinIcon className="w-4 h-4 shrink-0" />
              <span>{profile.coins.toLocaleString()}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shop"
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg text-[#6a5642] transition-colors hover:bg-[#efe3cb] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Tabs — full wrap / zero horizontal overflow */}
        <div className="px-4 sm:px-5 pt-3 pb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#efe5d0] shrink-0">
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#efe5d0] p-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setTab('seeds')}
              className={`rounded-lg px-2 sm:px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap text-center ${
                tab === 'seeds'
                  ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                  : 'text-[#6c5945] hover:text-[#3a2819]'
              }`}
            >
              Seeds
            </button>
            <button
              type="button"
              onClick={() => setTab('animals')}
              className={`rounded-lg px-2 sm:px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap text-center ${
                tab === 'animals'
                  ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                  : 'text-[#6c5945] hover:text-[#3a2819]'
              }`}
            >
              Animals
            </button>
            <button
              type="button"
              onClick={() => setTab('buildings')}
              className={`rounded-lg px-2 sm:px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap text-center ${
                tab === 'buildings'
                  ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                  : 'text-[#6c5945] hover:text-[#3a2819]'
              }`}
            >
              Buildings
            </button>
            <button
              type="button"
              onClick={() => setTab('decor')}
              className={`rounded-lg px-2 sm:px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap text-center ${
                tab === 'decor'
                  ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                  : 'text-[#6c5945] hover:text-[#3a2819]'
              }`}
            >
              Decor
            </button>
          </div>
          {tab === 'decor' && decorCount > 0 && (
            <button
              type="button"
              onClick={onEnterDecorEditMode}
              className="flex items-center gap-1 rounded-lg border border-[#c9b38b] bg-[#f4ead4] px-2.5 py-1.5 text-[12px] font-bold text-[#493624] hover:bg-[#e9dcc0] cursor-pointer whitespace-nowrap"
            >
              <Move className="w-3.5 h-3.5" />
              <span>Move / Store</span>
            </button>
          )}
        </div>

        {/* Responsive Compact Catalog Grid */}
        <div className="overflow-y-auto overflow-x-hidden p-3 sm:p-4 max-h-[65vh]">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {tab === 'seeds'
              ? CROP_ORDER.map((cropId) => {
                  const def = CROPS[cropId];
                  const locked = profile.level < def.unlockLevel;
                  const ownedSeeds = profile.inventory.seeds[cropId] ?? 0;
                  const canBuy1 = !locked && profile.coins >= def.seedCost;
                  const canBuy5 = !locked && profile.coins >= def.seedCost * 5;

                  return (
                    <div
                      key={cropId}
                      className={`flex flex-col justify-between gap-2 rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-2.5 min-w-0 ${
                        locked ? 'opacity-70' : ''
                      }`}
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#dfd0b4] bg-[#fffcf4] shrink-0">
                          <CropIcon cropId={cropId} className="w-7 h-7" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[13px] font-bold text-[#3a2819] truncate leading-tight">
                            {def.name}
                          </h3>
                          <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                            {locked ? (
                              <span className="inline-flex items-center gap-0.5 rounded bg-[#e8dcc5] px-1 py-0.5 text-[10px] font-bold text-[#6e563b]">
                                <Lock className="w-2.5 h-2.5" />
                                Lv.{def.unlockLevel}
                              </span>
                            ) : (
                              <span className="text-[11px] text-[#7a6854] font-mono-nums">
                                Own {ownedSeeds}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-[11px] text-[#6d5b47] leading-snug">
                        <span>{formatGrowDuration(def.growMs)}</span>
                        <span className="mx-1">·</span>
                        <span>Sell {def.sellPrice}c</span>
                        <span className="mx-1">·</span>
                        <span>+{def.xpReward} XP</span>
                      </div>

                      <div className="flex items-center gap-1.5 pt-0.5">
                        <button
                          type="button"
                          disabled={!canBuy1}
                          onClick={() => onBuySeed(cropId, 1)}
                          className="flex-1 min-h-[34px] rounded-lg border border-[#3a7b42] bg-[#3f8548] px-2 py-1 text-[11px] font-bold text-white transition-colors hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer font-mono-nums whitespace-nowrap"
                        >
                          {locked ? `Lv.${def.unlockLevel}` : `+1 · ${def.seedCost}c`}
                        </button>
                        {!locked && (
                          <button
                            type="button"
                            disabled={!canBuy5}
                            onClick={() => onBuySeed(cropId, 5)}
                            className="min-h-[34px] rounded-lg border border-[#c9b38b] bg-[#f4ead4] px-2 py-1 text-[11px] font-bold text-[#493624] transition-colors hover:bg-[#eae0c7] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer font-mono-nums whitespace-nowrap"
                          >
                            +5
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              : tab === 'animals'
                ? ANIMAL_ORDER.map((type) => {
                    const def = ANIMALS[type];
                    const locked = profile.level < def.unlockLevel;
                    const owned = (profile.animals ?? []).filter((a) => a.type === type).length;
                    const penLevel = getPenLevel(profile.pens ?? {}, type);
                    const penCap = getPenCapacity(penLevel);
                    const penFull = owned >= penCap;
                    const canAfford = !locked && !penFull && profile.coins >= def.cost && animalCount < MAX_ANIMALS;
                    const preferredName = CROPS[def.preferredCrop].name;
                    const feedText =
                      def.feedQty === 0
                        ? 'Passive · No feed'
                        : `${def.feedQty} ${preferredName} / Soy Feed`;

                    return (
                      <div
                        key={type}
                        className={`flex flex-col justify-between gap-2 rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-2.5 min-w-0 ${
                          locked ? 'opacity-70' : ''
                        }`}
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#dfd0b4] bg-[#fffcf4] shrink-0">
                            <AnimalIcon type={type} className="w-8 h-8" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-[13px] font-bold text-[#3a2819] truncate leading-tight">
                              {def.name}
                            </h3>
                            <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
                              {locked ? (
                                <span className="inline-flex items-center gap-0.5 rounded bg-[#e8dcc5] px-1 py-0.5 text-[10px] font-bold text-[#6e563b]">
                                  <Lock className="w-2.5 h-2.5" />
                                  Lv.{def.unlockLevel}
                                </span>
                              ) : (
                                <span className={`text-[11px] font-mono-nums ${penFull ? 'font-bold text-[#b54728]' : 'text-[#7a6854]'}`}>
                                  Pen {owned}/{penCap} · Lv.{penLevel}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-[11px] text-[#6d5b47] leading-snug">
                          <div className="truncate">{feedText}</div>
                          <div className="truncate">
                            {def.productName} · {formatGrowDuration(def.productionMs)} · +{def.collectXp} XP
                          </div>
                        </div>

                        {!locked && penFull ? (
                          <button
                            type="button"
                            onClick={() => onOpenPenUpgrade(type)}
                            className="w-full min-h-[34px] rounded-lg border border-[#b55a2b] bg-[#d46f32] px-2 py-1 text-[11px] font-bold text-white transition-colors hover:bg-[#b95a22] cursor-pointer whitespace-nowrap"
                          >
                            Pen Full — Upgrade
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyAnimal(type)}
                            className="w-full min-h-[34px] rounded-lg border border-[#3a7b42] bg-[#3f8548] px-2 py-1 text-[11px] font-bold text-white transition-colors hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer font-mono-nums whitespace-nowrap"
                          >
                            {locked ? `Lv.${def.unlockLevel}` : `Buy · ${def.cost.toLocaleString()}c`}
                          </button>
                        )}
                      </div>
                    );
                  })
                : tab === 'buildings'
                  ? BUILDING_ORDER.map((type) => {
                      const def = BUILDINGS[type];
                      const reqLevel = def.unlockLevel ?? 1;
                      const locked = profile.level < reqLevel;
                      const owned = (profile.buildings ?? []).filter((b) => b.type === type).length;
                      const canAfford = !locked && profile.coins >= def.cost && buildingCount < MAX_BUILDINGS;
                      const primaryRecipe = RECIPES[def.recipes[0]];
                      const output = CRAFTED_ITEMS[primaryRecipe.outputId];

                      return (
                        <div
                          key={type}
                          className={`flex flex-col justify-between gap-2 rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-2.5 min-w-0 ${
                            locked ? 'opacity-70' : ''
                          }`}
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#dfd0b4] bg-[#fffcf4] shrink-0">
                              <BuildingIcon type={type} className="w-8 h-8" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h3 className="text-[13px] font-bold text-[#3a2819] truncate leading-tight">
                                {def.name}
                              </h3>
                              <div className="mt-0.5">
                                {locked ? (
                                  <span className="inline-flex items-center gap-0.5 rounded bg-[#e8dcc5] px-1 py-0.5 text-[10px] font-bold text-[#6e563b]">
                                    <Lock className="w-2.5 h-2.5" />
                                    Lv.{reqLevel}
                                  </span>
                                ) : (
                                  <span className="text-[11px] text-[#7a6854] font-mono-nums">
                                    Placed {owned}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="text-[11px] text-[#6d5b47] leading-snug line-clamp-2">
                            {def.recipes.length} recipes · from {output.sellPrice}c · {def.description}
                          </div>

                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onStartPlaceBuilding(type)}
                            className="w-full min-h-[34px] rounded-lg border border-[#3a7b42] bg-[#3f8548] px-2 py-1 text-[11px] font-bold text-white transition-colors hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer font-mono-nums whitespace-nowrap"
                          >
                            {locked ? `Lv.${reqLevel}` : `Place · ${def.cost.toLocaleString()}c`}
                          </button>
                        </div>
                      );
                    })
                  : DECOR_ORDER.map((type) => {
                      const def = DECORATIONS[type];
                      const owned = (profile.decorations ?? []).filter((d) => d.type === type).length;
                      const canAfford = profile.coins >= def.cost && decorCount < MAX_DECORATIONS;

                      return (
                        <div
                          key={type}
                          className="flex flex-col justify-between gap-2 rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-2.5 min-w-0"
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#dfd0b4] bg-[#fffcf4] shrink-0">
                              <DecorIcon type={type} className="w-8 h-8" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h3 className="text-[13px] font-bold text-[#3a2819] truncate leading-tight">
                                {def.name}
                              </h3>
                              <span className="text-[11px] text-[#7a6854] font-mono-nums">
                                Own {owned}
                              </span>
                            </div>
                          </div>

                          <p className="text-[11px] text-[#6d5b47] leading-snug line-clamp-2">
                            {def.description}
                          </p>

                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onStartPlaceDecor(type)}
                            className="w-full min-h-[34px] rounded-lg border border-[#3a7b42] bg-[#3f8548] px-2 py-1 text-[11px] font-bold text-white transition-colors hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer font-mono-nums whitespace-nowrap"
                          >
                            Place · {def.cost.toLocaleString()}c
                          </button>
                        </div>
                      );
                    })}
          </div>
        </div>
      </div>
    </div>
  );
}
