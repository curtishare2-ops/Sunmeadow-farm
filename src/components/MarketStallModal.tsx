import { Coins, Plus, ShoppingBag, Sparkles, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ALL_MARKET_ITEM_IDS,
  getInventoryQtyForItem,
  getMarketItemMeta,
  MAX_STALL_SLOTS,
} from '../game/market';
import {
  AnimalProductId,
  CraftedItemId,
  CropId,
  MarketItemId,
  PlayerProfile,
} from '../game/types';
import { CoinIcon, CraftedIcon, CropIcon, ProductIcon } from './CropIcons';

function MarketItemIcon({ itemId, className = 'w-6 h-6' }: { itemId: MarketItemId; className?: string }) {
  const meta = getMarketItemMeta(itemId);
  if (meta.category === 'crops') return <CropIcon cropId={itemId as CropId} className={className} />;
  if (meta.category === 'products') return <ProductIcon productId={itemId as AnimalProductId} className={className} />;
  return <CraftedIcon itemId={itemId as CraftedItemId} className={className} />;
}

interface MarketStallModalProps {
  mode: 'own' | 'friend';
  farm: PlayerProfile;
  viewerCoins: number;
  viewerProfile: PlayerProfile;
  onCreateListing: (itemId: MarketItemId, qty: number, price: number) => void;
  onCancelListing: (listingId: string) => void;
  onClaimEarnings: () => void;
  onBuyListing: (listingId: string) => void;
  onClose: () => void;
}

export function MarketStallModal({
  mode,
  farm,
  viewerCoins,
  viewerProfile,
  onCreateListing,
  onCancelListing,
  onClaimEarnings,
  onBuyListing,
  onClose,
}: MarketStallModalProps) {
  const availableItems = useMemo(
    () =>
      ALL_MARKET_ITEM_IDS.map((id) => ({
        meta: getMarketItemMeta(id),
        owned: getInventoryQtyForItem(viewerProfile.inventory, id),
      })).filter((entry) => entry.owned > 0),
    [viewerProfile.inventory],
  );

  const [creatingSlot, setCreatingSlot] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MarketItemId>(
    availableItems[0]?.meta.id ?? 'wheat',
  );
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState(() => {
    const first = availableItems[0];
    return first ? first.meta.basePrice : 25;
  });

  const listings = farm.marketListings ?? [];
  const pendingEarnings = farm.pendingEarnings ?? 0;
  const recentHelpers = farm.recentHelpers ?? [];

  const openCreator = () => {
    const first = availableItems[0];
    if (first) {
      setSelectedItem(first.meta.id);
      setQty(1);
      setPrice(Math.max(1, first.meta.basePrice));
    }
    setCreatingSlot(true);
  };

  const handleSelectItem = (id: MarketItemId) => {
    setSelectedItem(id);
    const meta = getMarketItemMeta(id);
    const maxOwned = getInventoryQtyForItem(viewerProfile.inventory, id);
    const nextQty = Math.max(1, Math.min(qty, maxOwned));
    setQty(nextQty);
    setPrice(Math.max(1, meta.basePrice * nextQty));
  };

  const handleQtyChange = (next: number) => {
    const maxOwned = Math.max(1, getInventoryQtyForItem(viewerProfile.inventory, selectedItem));
    const clamped = Math.max(1, Math.min(next, maxOwned));
    setQty(clamped);
    setPrice(Math.max(1, getMarketItemMeta(selectedItem).basePrice * clamped));
  };

  const handleSubmitListing = () => {
    if (availableItems.length === 0) return;
    const maxOwned = getInventoryQtyForItem(viewerProfile.inventory, selectedItem);
    const safeQty = Math.max(1, Math.min(qty, maxOwned));
    const safePrice = Math.max(1, Math.round(price));
    onCreateListing(selectedItem, safeQty, safePrice);
    setCreatingSlot(false);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#281f14]/45 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'own' ? 'My Roadside Stall' : `${farm.displayName}'s Stall`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[500px] max-h-[86vh] flex flex-col rounded-2xl border border-[#cfb994] bg-[#fffaf0] shadow-[0_24px_64px_rgba(32,24,14,0.34)] overflow-hidden animate-modal-pop"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5d8bf] px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#e0c299] bg-[#fdf0dc] text-[#b44333] shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-[21px] font-bold text-[#3a2819] leading-tight truncate">
                {mode === 'own' ? 'My Market Stall' : `${farm.displayName}'s Stall`}
              </h2>
              <p className="text-[12px] text-[#786552] mt-0.5">
                {mode === 'own'
                  ? `${listings.length}/${MAX_STALL_SLOTS} slots listed · Neighbors can buy your goods`
                  : 'Buy fresh crops, animal goods, and crafted items'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1 text-[13px] font-bold text-[#3a2819] font-mono-nums">
              <CoinIcon className="w-4 h-4" />
              <span>{viewerCoins.toLocaleString()}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close stall"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6a5642] transition-colors hover:bg-[#efe3cb] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-4 space-y-4">
          {/* Pending Earnings Claim Banner (Own Stall) */}
          {mode === 'own' && pendingEarnings > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#dfb44f] bg-[#fff4cf] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Coins className="w-5 h-5 text-[#c78610]" />
                <div>
                  <div className="text-[13px] font-bold text-[#5e3f06]">
                    Sales ready to collect!
                  </div>
                  <div className="text-[12px] text-[#855c0f] font-mono-nums">
                    +{pendingEarnings.toLocaleString()} Coins earned from neighbors
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClaimEarnings}
                className="min-h-[36px] rounded-lg bg-[#d3951d] px-3.5 py-1.5 text-[12px] font-bold text-white hover:bg-[#bd8214] cursor-pointer whitespace-nowrap"
              >
                Claim
              </button>
            </div>
          )}

          {/* Own Stall Mode */}
          {mode === 'own' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const listing = listings[slotIdx];
                  if (listing) {
                    const meta = getMarketItemMeta(listing.itemId);
                    return (
                      <div
                        key={listing.id}
                        className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#dfd0b4] bg-[#fffcf4] shrink-0">
                            <MarketItemIcon itemId={listing.itemId} className="w-7 h-7" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[14px] font-bold text-[#3a2819] truncate">
                              {listing.qty}× {meta.name}
                            </div>
                            <div className="flex items-center gap-1 text-[12px] font-bold text-[#9c6908] font-mono-nums">
                              <CoinIcon className="w-3.5 h-3.5" />
                              <span>{listing.price.toLocaleString()}c</span>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onCancelListing(listing.id)}
                          className="flex w-full min-h-[32px] items-center justify-center gap-1 rounded-lg border border-[#d6bfb5] bg-[#fcf2ef] px-2.5 py-1 text-[11px] font-bold text-[#8c352c] hover:bg-[#f7e2dc] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Return to Barn</span>
                        </button>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={`empty_${slotIdx}`}
                      type="button"
                      disabled={availableItems.length === 0}
                      onClick={openCreator}
                      className="flex h-[102px] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#d4c2a1] bg-[#f8f1e2] text-[#7a664f] transition-colors hover:bg-[#f1e6cf] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Plus className="w-5 h-5" />
                      <span className="text-[12px] font-bold">List Item</span>
                      {availableItems.length === 0 && (
                        <span className="text-[10px]">Barn empty</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Inline Listing Creator */}
              {creatingSlot && availableItems.length > 0 && (
                <div className="rounded-xl border border-[#8ab87e] bg-[#eef7e8] p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-[#285422]">
                      New Stall Listing
                    </span>
                    <button
                      type="button"
                      onClick={() => setCreatingSlot(false)}
                      className="text-[12px] font-semibold text-[#54754d] hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  {/* Item Picker */}
                  <div className="flex flex-wrap gap-1.5">
                    {availableItems.map(({ meta, owned }) => (
                      <button
                        key={meta.id}
                        type="button"
                        onClick={() => handleSelectItem(meta.id)}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                          selectedItem === meta.id
                            ? 'border-[#3f8548] bg-white text-[#234d20] shadow-sm'
                            : 'border-[#c8dbbf] bg-[#f5fbf0] text-[#45633f]'
                        }`}
                      >
                        <MarketItemIcon itemId={meta.id} className="w-4 h-4" />
                        <span>{meta.name}</span>
                        <span className="font-mono-nums opacity-75">×{owned}</span>
                      </button>
                    ))}
                  </div>

                  {/* Qty & Custom Price */}
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="text-[11px] font-semibold text-[#365c30]">
                        Quantity (max {getInventoryQtyForItem(viewerProfile.inventory, selectedItem)})
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={getInventoryQtyForItem(viewerProfile.inventory, selectedItem)}
                        value={qty}
                        onChange={(e) => handleQtyChange(Number(e.target.value) || 1)}
                        className="mt-1 w-full rounded-lg border border-[#a9c79e] bg-white px-3 py-1.5 text-[13px] font-bold text-[#2b3d26] font-mono-nums focus:border-[#3f8548] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] font-semibold text-[#365c30]">
                        Total Price (Coins)
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={100000}
                        value={price}
                        onChange={(e) => setPrice(Math.max(1, Number(e.target.value) || 1))}
                        className="mt-1 w-full rounded-lg border border-[#a9c79e] bg-white px-3 py-1.5 text-[13px] font-bold text-[#2b3d26] font-mono-nums focus:border-[#3f8548] focus:outline-none"
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={handleSubmitListing}
                    className="w-full min-h-[38px] rounded-lg bg-[#3f8548] px-4 py-2 text-[13px] font-bold text-white hover:bg-[#336f3b] cursor-pointer"
                  >
                    Put {qty}× {getMarketItemMeta(selectedItem).name} on Sale for {price.toLocaleString()}c
                  </button>
                </div>
              )}

              {/* Recent Helpers Notification Feed */}
              {recentHelpers.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#786552] mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#cf9019]" />
                    <span>Recent Farm Activity</span>
                  </h3>
                  <div className="space-y-1.5 max-h-[150px] overflow-y-auto">
                    {recentHelpers
                      .slice()
                      .reverse()
                      .slice(0, 6)
                      .map((entry, idx) => (
                        <div
                          key={`${entry.uid}_${entry.at}_${idx}`}
                          className="flex items-center justify-between rounded-lg border border-[#e7dac2] bg-[#faf3e4] px-3 py-2 text-[12px]"
                        >
                          <span className="text-[#453220]">
                            <strong className="font-bold">{entry.displayName}</strong>{' '}
                            {entry.action === 'water'
                              ? 'watered your crop'
                              : entry.action === 'feed'
                                ? 'fed your animal'
                                : `bought ${entry.detail ?? 'an item'}`}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Friend Stall Mode */
            <div className="space-y-2.5">
              {listings.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#d8c8aa] bg-[#fcf6e8] px-4 py-8 text-center text-[13px] text-[#7c6a56]">
                  No items for sale right now. Check back later!
                </div>
              ) : (
                listings.map((listing) => {
                  const meta = getMarketItemMeta(listing.itemId);
                  const canAfford = viewerCoins >= listing.price;
                  return (
                    <div
                      key={listing.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-3.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#dfd0b4] bg-[#fffcf4] shrink-0">
                          <MarketItemIcon itemId={listing.itemId} className="w-8 h-8" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[15px] font-bold text-[#3a2819]">
                            {listing.qty}× {meta.name}
                          </div>
                          <div className="text-[12px] text-[#786552] font-mono-nums">
                            Value {(meta.basePrice * listing.qty).toLocaleString()}c
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyListing(listing.id)}
                        className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#3f8548] px-3.5 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer font-mono-nums whitespace-nowrap shrink-0"
                      >
                        <CoinIcon className="w-3.5 h-3.5" />
                        <span>Buy · {listing.price.toLocaleString()}c</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
