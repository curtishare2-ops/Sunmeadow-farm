import { X } from 'lucide-react';
import { useState } from 'react';
import { ANIMAL_PRODUCTS, ANIMALS, createEmptyProductMap, PRODUCT_ORDER } from '../game/animals';
import { BUILDINGS, CRAFTED_ITEMS, CRAFTED_ORDER, createEmptyCraftedMap } from '../game/buildings';
import { CROP_ORDER, CROPS, formatGrowDuration } from '../game/crops';
import { AnimalProductId, CraftedItemId, CropId, PlayerProfile } from '../game/types';
import { CoinIcon, CraftedIcon, CropIcon, ProductIcon } from './CropIcons';

interface BarnModalProps {
  profile: PlayerProfile;
  onSellCrop: (cropId: CropId, qty: number) => void;
  onSellAllCrops: () => void;
  onSellProduct: (productId: AnimalProductId, qty: number) => void;
  onSellAllProducts: () => void;
  onSellCrafted: (itemId: CraftedItemId, qty: number) => void;
  onSellAllCrafted: () => void;
  onSelectSeedToPlant: (cropId: CropId) => void;
  onClose: () => void;
}

export function BarnModal({
  profile,
  onSellCrop,
  onSellAllCrops,
  onSellProduct,
  onSellAllProducts,
  onSellCrafted,
  onSellAllCrafted,
  onSelectSeedToPlant,
  onClose,
}: BarnModalProps) {
  const [tab, setTab] = useState<'crops' | 'products' | 'crafted' | 'seeds'>('crops');

  const totalCropCount = CROP_ORDER.reduce(
    (sum, id) => sum + (profile.inventory.crops[id] ?? 0),
    0,
  );
  const totalCropValue = CROP_ORDER.reduce(
    (sum, id) => sum + (profile.inventory.crops[id] ?? 0) * CROPS[id].sellPrice,
    0,
  );

  const products = { ...createEmptyProductMap(), ...(profile.inventory.products ?? {}) };
  const totalProductCount = PRODUCT_ORDER.reduce(
    (sum, id) => sum + (products[id] ?? 0),
    0,
  );
  const totalProductValue = PRODUCT_ORDER.reduce(
    (sum, id) => sum + (products[id] ?? 0) * ANIMAL_PRODUCTS[id].sellPrice,
    0,
  );

  const crafted = { ...createEmptyCraftedMap(), ...(profile.inventory.crafted ?? {}) };
  const totalCraftedCount = CRAFTED_ORDER.reduce(
    (sum, id) => sum + (crafted[id] ?? 0),
    0,
  );
  const totalCraftedValue = CRAFTED_ORDER.reduce(
    (sum, id) => sum + (crafted[id] ?? 0) * CRAFTED_ITEMS[id].sellPrice,
    0,
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#281f14]/45 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Barn Inventory"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] max-h-[86vh] flex flex-col rounded-2xl border border-[#cfb994] bg-[#fffaf0] shadow-[0_24px_64px_rgba(32,24,14,0.34)] overflow-hidden animate-modal-pop"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5d8bf] px-5 py-4">
          <div>
            <h2 className="font-display text-[22px] font-bold text-[#3a2819] leading-tight">
              Barn & Storage
            </h2>
            <p className="text-[12px] text-[#786552] mt-0.5">
              Sell crops & animal goods, feed livestock, or equip seeds
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close barn"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6a5642] transition-colors hover:bg-[#efe3cb] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tabs */}
        <div className="px-5 pt-4 pb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-[#efe5d0] p-1">
            <button
              type="button"
              onClick={() => setTab('crops')}
              className={`rounded-lg px-3 py-1.5 text-[12px] sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'crops'
                  ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                  : 'text-[#6c5945] hover:text-[#3a2819]'
              }`}
            >
              Crops ({totalCropCount})
            </button>
            <button
              type="button"
              onClick={() => setTab('products')}
              className={`rounded-lg px-3 py-1.5 text-[12px] sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'products'
                  ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                  : 'text-[#6c5945] hover:text-[#3a2819]'
              }`}
            >
              Goods ({totalProductCount})
            </button>
            <button
              type="button"
              onClick={() => setTab('crafted')}
              className={`rounded-lg px-3 py-1.5 text-[12px] sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'crafted'
                  ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                  : 'text-[#6c5945] hover:text-[#3a2819]'
              }`}
            >
              Crafted ({totalCraftedCount})
            </button>
            <button
              type="button"
              onClick={() => setTab('seeds')}
              className={`rounded-lg px-3 py-1.5 text-[12px] sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'seeds'
                  ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                  : 'text-[#6c5945] hover:text-[#3a2819]'
              }`}
            >
              Seeds
            </button>
          </div>

          {tab === 'crops' && totalCropCount > 0 && (
            <button
              type="button"
              onClick={onSellAllCrops}
              className="flex items-center gap-1.5 rounded-lg bg-[#d3951d] px-3 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-[#bd8214] cursor-pointer font-mono-nums whitespace-nowrap"
            >
              <CoinIcon className="w-3.5 h-3.5" />
              <span>Sell All · {totalCropValue}c</span>
            </button>
          )}
          {tab === 'products' && totalProductCount > 0 && (
            <button
              type="button"
              onClick={onSellAllProducts}
              className="flex items-center gap-1.5 rounded-lg bg-[#d3951d] px-3 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-[#bd8214] cursor-pointer font-mono-nums whitespace-nowrap"
            >
              <CoinIcon className="w-3.5 h-3.5" />
              <span>Sell All · {totalProductValue}c</span>
            </button>
          )}
          {tab === 'crafted' && totalCraftedCount > 0 && (
            <button
              type="button"
              onClick={onSellAllCrafted}
              className="flex items-center gap-1.5 rounded-lg bg-[#d3951d] px-3 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-[#bd8214] cursor-pointer font-mono-nums whitespace-nowrap"
            >
              <CoinIcon className="w-3.5 h-3.5" />
              <span>Sell All · {totalCraftedValue.toLocaleString()}c</span>
            </button>
          )}
        </div>

        {/* List */}
        <div className="overflow-y-auto p-4 space-y-2.5">
          {tab === 'crops' ? (
            CROP_ORDER.map((cropId) => {
              const def = CROPS[cropId];
              const count = profile.inventory.crops[cropId] ?? 0;
              return (
                <div
                  key={cropId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#dfd0b4] bg-[#fffcf4]">
                      <CropIcon cropId={cropId} className="w-7 h-7" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-bold text-[#3a2819]">{def.name}</span>
                        <span className="text-[13px] font-bold text-[#5e7a34] font-mono-nums">
                          ×{count}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#75624e] font-mono-nums">
                        {def.sellPrice} coins each
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={count < 1}
                      onClick={() => onSellCrop(cropId, 1)}
                      className="min-h-[36px] rounded-lg border border-[#c9b38b] bg-[#f4ead4] px-3 py-1 text-[12px] font-bold text-[#493624] hover:bg-[#ebe0c8] disabled:opacity-40 cursor-pointer font-mono-nums"
                    >
                      Sell 1
                    </button>
                    {count > 1 && (
                      <button
                        type="button"
                        onClick={() => onSellCrop(cropId, count)}
                        className="min-h-[36px] rounded-lg bg-[#d3951d] px-3 py-1 text-[12px] font-bold text-white hover:bg-[#bd8214] cursor-pointer font-mono-nums"
                      >
                        All · {count * def.sellPrice}c
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : tab === 'products' ? (
            PRODUCT_ORDER.map((productId) => {
              const def = ANIMAL_PRODUCTS[productId];
              const count = products[productId] ?? 0;
              return (
                <div
                  key={productId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#dfd0b4] bg-[#fffcf4]">
                      <ProductIcon productId={productId} className="w-7 h-7" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-bold text-[#3a2819]">{def.name}</span>
                        <span className="text-[13px] font-bold text-[#5e7a34] font-mono-nums">
                          ×{count}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#75624e] font-mono-nums">
                        {def.sellPrice} coins each · From {ANIMALS[def.fromAnimal].name}
                      </p>
                      {def.description && (
                        <p className="text-[11px] text-[#4c7a34] mt-0.5">{def.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={count < 1}
                      onClick={() => onSellProduct(productId, 1)}
                      className="min-h-[36px] rounded-lg border border-[#c9b38b] bg-[#f4ead4] px-3 py-1 text-[12px] font-bold text-[#493624] hover:bg-[#ebe0c8] disabled:opacity-40 cursor-pointer font-mono-nums"
                    >
                      Sell 1
                    </button>
                    {count > 1 && (
                      <button
                        type="button"
                        onClick={() => onSellProduct(productId, count)}
                        className="min-h-[36px] rounded-lg bg-[#d3951d] px-3 py-1 text-[12px] font-bold text-white hover:bg-[#bd8214] cursor-pointer font-mono-nums"
                      >
                        All · {count * def.sellPrice}c
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : tab === 'crafted' ? (
            CRAFTED_ORDER.map((itemId) => {
              const def = CRAFTED_ITEMS[itemId];
              const count = crafted[itemId] ?? 0;
              return (
                <div
                  key={itemId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#dfd0b4] bg-[#fffcf4]">
                      <CraftedIcon itemId={itemId} className="w-7 h-7" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-bold text-[#3a2819]">{def.name}</span>
                        <span className="text-[13px] font-bold text-[#5e7a34] font-mono-nums">
                          ×{count}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#75624e] font-mono-nums">
                        {def.sellPrice} coins each · From {BUILDINGS[def.fromBuilding].name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={count < 1}
                      onClick={() => onSellCrafted(itemId, 1)}
                      className="min-h-[36px] rounded-lg border border-[#c9b38b] bg-[#f4ead4] px-3 py-1 text-[12px] font-bold text-[#493624] hover:bg-[#ebe0c8] disabled:opacity-40 cursor-pointer font-mono-nums"
                    >
                      Sell 1
                    </button>
                    {count > 1 && (
                      <button
                        type="button"
                        onClick={() => onSellCrafted(itemId, count)}
                        className="min-h-[36px] rounded-lg bg-[#d3951d] px-3 py-1 text-[12px] font-bold text-white hover:bg-[#bd8214] cursor-pointer font-mono-nums"
                      >
                        All · {count * def.sellPrice}c
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            CROP_ORDER.map((cropId) => {
              const def = CROPS[cropId];
              const count = profile.inventory.seeds[cropId] ?? 0;
              return (
                <div
                  key={cropId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#dfd0b4] bg-[#fffcf4]">
                      <CropIcon cropId={cropId} className="w-7 h-7" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-bold text-[#3a2819]">
                          {def.name} Seeds
                        </span>
                        <span className="text-[13px] font-bold text-[#3a7b42] font-mono-nums">
                          ×{count}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#75624e]">
                        Ready in {formatGrowDuration(def.growMs)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={count < 1}
                    onClick={() => {
                      onSelectSeedToPlant(cropId);
                      onClose();
                    }}
                    className="min-h-[36px] rounded-lg bg-[#3f8548] px-3.5 py-1 text-[12px] font-bold text-white hover:bg-[#336f3b] disabled:opacity-40 cursor-pointer"
                  >
                    Plant
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
