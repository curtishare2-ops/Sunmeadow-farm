import { Check, Clock, Plus, X } from 'lucide-react';
import {
  BUILDINGS,
  CRAFTED_ITEMS,
  getIngredientCount,
  getIngredientName,
  hasIngredients,
  MAX_QUEUE_SLOTS,
  RECIPES,
  resolveBuildingState,
} from '../game/buildings';
import { formatGrowDuration, formatRemaining } from '../game/crops';
import { FarmBuilding, PlayerProfile, RecipeIngredient } from '../game/types';
import { BuildingIcon, CraftedIcon, CropIcon, ProductIcon } from './CropIcons';

interface CraftingModalProps {
  building: FarmBuilding;
  profile: PlayerProfile;
  nowTick: number;
  onStartCraft: (buildingId: string, recipeId: FarmBuilding['ready'][number]) => void;
  onCollectAll: (buildingId: string) => void;
  onClose: () => void;
}

function IngredientIcon({ ing }: { ing: RecipeIngredient }) {
  if (ing.category === 'crops') return <CropIcon cropId={ing.id} className="w-4 h-4 shrink-0" />;
  if (ing.category === 'products') return <ProductIcon productId={ing.id} className="w-4 h-4 shrink-0" />;
  return <CraftedIcon itemId={ing.id} className="w-4 h-4 shrink-0" />;
}

export function CraftingModal({
  building,
  profile,
  nowTick,
  onStartCraft,
  onCollectAll,
  onClose,
}: CraftingModalProps) {
  const def = BUILDINGS[building.type];
  const resolved = resolveBuildingState(building, nowTick);
  const queueFull = resolved.queue.length >= MAX_QUEUE_SLOTS;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#281f14]/45 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${def.name} Crafting`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] max-h-[86vh] flex flex-col rounded-2xl border border-[#cfb994] bg-[#fffaf0] shadow-[0_24px_64px_rgba(32,24,14,0.34)] overflow-hidden animate-modal-pop"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5d8bf] px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#dfd0b4] bg-[#fffcf4] shrink-0">
              <BuildingIcon type={building.type} className="w-8 h-8" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-[21px] font-bold text-[#3a2819] leading-tight">
                {def.name}
              </h2>
              <p className="text-[12px] text-[#786552] mt-0.5">
                {resolved.isCrafting
                  ? `Crafting · ${resolved.queue.length}/${MAX_QUEUE_SLOTS} slots used`
                  : resolved.ready.length > 0
                    ? `${resolved.ready.length} finished item${resolved.ready.length > 1 ? 's' : ''} ready!`
                    : 'Idle · Tap Craft to start a batch'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close crafting"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6a5642] transition-colors hover:bg-[#efe3cb] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-4">
          {/* Ready Goods Collection Tray */}
          {resolved.ready.length > 0 && (
            <div className="rounded-xl border border-[#e0b857] bg-[#fff5d1] p-3.5">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#8c5a09]">
                  Ready to Collect ({resolved.ready.length})
                </span>
                <button
                  type="button"
                  onClick={() => onCollectAll(building.id)}
                  className="flex items-center gap-1 rounded-lg bg-[#d3951d] px-3 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-[#bd8214] cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5" />
                  Collect All
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {resolved.ready.map((itemId, idx) => {
                  const item = CRAFTED_ITEMS[itemId];
                  return (
                    <button
                      key={`${itemId}_${idx}`}
                      type="button"
                      onClick={() => onCollectAll(building.id)}
                      className="flex items-center gap-1.5 rounded-lg border border-[#d6ab45] bg-[#fffcf0] px-2.5 py-1.5 text-[12px] font-bold text-[#4a3208] shadow-sm hover:bg-[#ffefb8] cursor-pointer"
                    >
                      <CraftedIcon itemId={itemId} className="w-5 h-5" />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3-Slot Production Queue */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#786552]">
                Production Queue
              </h3>
              <span className="text-[11px] font-bold text-[#786552] font-mono-nums">
                {resolved.queue.length}/{MAX_QUEUE_SLOTS}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((slotIdx) => {
                const entry = resolved.queue[slotIdx];
                if (!entry) {
                  return (
                    <div
                      key={slotIdx}
                      className="flex h-[84px] flex-col items-center justify-center rounded-xl border border-dashed border-[#d6c5a7] bg-[#f8f1e2] text-[#a08d74]"
                    >
                      <Plus className="w-4 h-4 mb-1 opacity-60" />
                      <span className="text-[11px] font-semibold">Empty</span>
                    </div>
                  );
                }

                const item = CRAFTED_ITEMS[entry.recipeId];
                const isActive = slotIdx === 0;
                const progressPct = isActive ? Math.round(resolved.activeProgress * 100) : 0;
                const label = isActive ? formatRemaining(resolved.activeRemainingMs) : 'Queued';

                return (
                  <div
                    key={`${entry.startedAt}_${slotIdx}`}
                    className={`flex h-[84px] flex-col items-center justify-between rounded-xl border p-2 ${
                      isActive
                        ? 'border-[#549443] bg-[#edf7e6]'
                        : 'border-[#dfd0b4] bg-[#fdf6e6]'
                    }`}
                  >
                    <CraftedIcon itemId={entry.recipeId} className="w-7 h-7" />
                    <div className="w-full text-center">
                      <div className="text-[10px] font-bold text-[#3a2819] truncate">
                        {item.name}
                      </div>
                      <div className="mt-0.5 flex items-center justify-center gap-0.5 text-[10px] font-bold text-[#2f6f3c] font-mono-nums">
                        <Clock className="w-2.5 h-2.5" />
                        <span>{label}</span>
                      </div>
                      {isActive && (
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#cde2c4]">
                          <div
                            className="h-full rounded-full bg-[#3f8548] transition-all duration-300"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recipes */}
          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#786552] mb-2">
              Recipes
            </h3>
            <div className="space-y-2.5">
              {def.recipes.map((recipeId) => {
                const recipe = RECIPES[recipeId];
                const output = CRAFTED_ITEMS[recipe.outputId];
                const canAfford = hasIngredients(profile.inventory, recipe);
                const canCraft = canAfford && !queueFull;

                return (
                  <div
                    key={recipeId}
                    className="rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#dfd0b4] bg-[#fffcf4] shrink-0">
                          <CraftedIcon itemId={recipe.outputId} className="w-8 h-8" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-[15px] font-bold text-[#3a2819]">
                            {recipe.outputName}
                          </h4>
                          <p className="text-[11px] text-[#6d5b47] mt-0.5 font-mono-nums">
                            {formatGrowDuration(recipe.durationMs)} · Sells {output.sellPrice}c · +{recipe.xpReward} XP
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canCraft}
                        onClick={() => onStartCraft(building.id, recipeId)}
                        className="min-h-[38px] rounded-lg border border-[#3a7b42] bg-[#3f8548] px-4 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {queueFull ? 'Full' : 'Craft'}
                      </button>
                    </div>

                    {/* Ingredients */}
                    <div className="mt-2.5 flex flex-wrap gap-2 border-t border-[#e8dcc4] pt-2.5">
                      {recipe.ingredients.map((ing) => {
                        const owned = getIngredientCount(profile.inventory, ing);
                        const enough = owned >= ing.qty;
                        return (
                          <div
                            key={`${ing.category}_${ing.id}`}
                            className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold font-mono-nums ${
                              enough
                                ? 'border-[#b9d4ac] bg-[#eef7e8] text-[#285422]'
                                : 'border-[#e3b9b3] bg-[#fdf0ee] text-[#963026]'
                            }`}
                          >
                            <IngredientIcon ing={ing} />
                            <span>{getIngredientName(ing)}</span>
                            <span>
                              {owned}/{ing.qty}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
