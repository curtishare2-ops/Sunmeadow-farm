import { Check, ClipboardList, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { getInventoryQtyForItem, getMarketItemMeta } from '../game/market';
import { canFulfillOrder, ensureDailyQuests, ensureTownOrders } from '../game/quests';
import {
  AnimalProductId,
  CraftedItemId,
  CropId,
  MarketItemId,
  PlayerProfile,
} from '../game/types';
import { CoinIcon, CraftedIcon, CropIcon, GemIcon, ProductIcon } from './CropIcons';

function OrderItemIcon({ itemId, className = 'w-5 h-5' }: { itemId: MarketItemId; className?: string }) {
  const meta = getMarketItemMeta(itemId);
  if (meta.category === 'crops') return <CropIcon cropId={itemId as CropId} className={className} />;
  if (meta.category === 'products') return <ProductIcon productId={itemId as AnimalProductId} className={className} />;
  return <CraftedIcon itemId={itemId as CraftedItemId} className={className} />;
}

interface OrdersQuestsModalProps {
  profile: PlayerProfile;
  onFulfillOrder: (orderId: string) => void;
  onClaimQuest: (questId: string) => void;
  onClose: () => void;
}

export function OrdersQuestsModal({
  profile,
  onFulfillOrder,
  onClaimQuest,
  onClose,
}: OrdersQuestsModalProps) {
  const [tab, setTab] = useState<'orders' | 'quests'>('orders');
  const orders = ensureTownOrders(profile.orders, profile.level);
  const dailyState = ensureDailyQuests(profile.dailyQuests);
  const readyOrders = orders.filter((o) => canFulfillOrder(o, profile.inventory)).length;
  const readyQuests = dailyState.quests.filter((q) => !q.claimed && q.progress >= q.target).length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#281f14]/45 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Town Orders and Daily Quests"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] max-h-[86vh] flex flex-col rounded-2xl border border-[#cfb994] bg-[#fffaf0] shadow-[0_24px_64px_rgba(32,24,14,0.34)] overflow-hidden animate-modal-pop"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5d8bf] px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#dec08f] bg-[#fcf0d6] text-[#9e6416] shrink-0">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-[22px] font-bold text-[#3a2819] leading-tight">
                Orders &amp; Quests
              </h2>
              <p className="text-[12px] text-[#786552] mt-0.5">
                Fill town orders for bonus coins &amp; finish daily quests for gems
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close orders and quests"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6a5642] transition-colors hover:bg-[#efe3cb] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-4 pb-1 flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-[#efe5d0] p-1">
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'orders'
                  ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                  : 'text-[#6c5945] hover:text-[#3a2819]'
              }`}
            >
              <span>Town Orders</span>
              {readyOrders > 0 && (
                <span className="rounded-full bg-[#3f8548] px-1.5 py-0.5 text-[10px] font-bold text-white font-mono-nums leading-none">
                  {readyOrders}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab('quests')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'quests'
                  ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                  : 'text-[#6c5945] hover:text-[#3a2819]'
              }`}
            >
              <span>Daily Quests</span>
              {readyQuests > 0 && (
                <span className="rounded-full bg-[#d3951d] px-1.5 py-0.5 text-[10px] font-bold text-white font-mono-nums leading-none">
                  {readyQuests}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-4 space-y-2.5">
          {tab === 'orders'
            ? orders.map((order) => {
                const ready = canFulfillOrder(order, profile.inventory);
                return (
                  <div
                    key={order.id}
                    className={`rounded-xl border p-3.5 space-y-2.5 ${
                      ready
                        ? 'border-[#86ba7c] bg-[#f1f9ec]'
                        : 'border-[#e2d4ba] bg-[#fdf6e6]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#80684c]">
                          {order.npcName}
                        </div>
                        <h3 className="text-[15px] font-bold text-[#3a2819] leading-tight">
                          {order.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0 font-mono-nums text-[12px] font-bold">
                        <span className="flex items-center gap-1 text-[#996209]">
                          <CoinIcon className="w-3.5 h-3.5" />
                          +{order.rewardCoins.toLocaleString()}
                        </span>
                        <span className="text-[#3f7a38]">+{order.rewardXp} XP</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {order.items.map((req) => {
                          const owned = getInventoryQtyForItem(profile.inventory, req.itemId);
                          const ok = owned >= req.qty;
                          const meta = getMarketItemMeta(req.itemId);
                          return (
                            <span
                              key={req.itemId}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-bold font-mono-nums ${
                                ok
                                  ? 'border-[#96c68b] bg-white text-[#235420]'
                                  : 'border-[#e0cdb0] bg-[#faf2e1] text-[#6d5843]'
                              }`}
                            >
                              <OrderItemIcon itemId={req.itemId} className="w-4 h-4" />
                              <span>{meta.name}</span>
                              <span className={ok ? 'text-[#2c7a3b]' : 'text-[#a34636]'}>
                                {owned}/{req.qty}
                              </span>
                            </span>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => onFulfillOrder(order.id)}
                        className="min-h-[36px] rounded-lg bg-[#3f8548] px-3.5 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Deliver Order
                      </button>
                    </div>
                  </div>
                );
              })
            : dailyState.quests.map((q) => {
                const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                const complete = q.progress >= q.target;
                const canClaim = complete && !q.claimed;
                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-3.5 space-y-2.5 ${
                      q.claimed
                        ? 'border-[#ddd1b8] bg-[#f4eee0] opacity-75'
                        : canClaim
                          ? 'border-[#dfb44f] bg-[#fff7dc]'
                          : 'border-[#e2d4ba] bg-[#fdf6e6]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-bold text-[#3a2819] flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-[#d3951d] shrink-0" />
                          <span>{q.title}</span>
                        </h3>
                        <div className="mt-1 flex items-center gap-2.5 text-[11px] font-bold font-mono-nums">
                          <span className="flex items-center gap-1 text-[#996209]">
                            <CoinIcon className="w-3.5 h-3.5" />+{q.rewardCoins}
                          </span>
                          <span className="flex items-center gap-1 text-[#25607d]">
                            <GemIcon className="w-3.5 h-3.5" />+{q.rewardGems}
                          </span>
                          <span className="text-[#3f7a38]">+{q.rewardXp} XP</span>
                        </div>
                      </div>

                      {q.claimed ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#e0f0da] px-3 py-1.5 text-[12px] font-bold text-[#2b6b29] shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          Claimed
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canClaim}
                          onClick={() => onClaimQuest(q.id)}
                          className="min-h-[36px] rounded-lg bg-[#d3951d] px-3.5 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-[#bc8214] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {canClaim ? 'Claim Reward' : `${q.progress}/${q.target}`}
                        </button>
                      )}
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e6dac0]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          complete ? 'bg-[#429e4a]' : 'bg-[#d99d29]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
}
