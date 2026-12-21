import { ArrowUpCircle, Check, X } from 'lucide-react';
import {
  ANIMALS,
  getPenCapacity,
  getPenLevel,
  getPenNextUpgrade,
  getPenTierInfo,
  getSpeciesCount,
} from '../game/animals';
import { AnimalType, PlayerProfile } from '../game/types';
import { AnimalIcon, CoinIcon } from './CropIcons';

interface PenUpgradeModalProps {
  profile: PlayerProfile;
  species: AnimalType;
  onUpgradePen: (species: AnimalType) => void;
  onClose: () => void;
}

export function PenUpgradeModal({
  profile,
  species,
  onUpgradePen,
  onClose,
}: PenUpgradeModalProps) {
  const def = ANIMALS[species];
  const level = getPenLevel(profile.pens ?? {}, species);
  const tier = getPenTierInfo(level);
  const nextTier = getPenNextUpgrade(level);
  const count = getSpeciesCount(profile.animals ?? [], species);
  const cap = getPenCapacity(level);
  const isFull = count >= cap;
  const canUpgrade = nextTier !== null && profile.coins >= nextTier.upgradeCost;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#281f14]/45 p-3"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${def.name} Pen`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] rounded-2xl border border-[#cfb994] bg-[#fffaf0] shadow-[0_24px_64px_rgba(32,24,14,0.34)] overflow-hidden animate-modal-pop"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#e5d8bf] px-4 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#d6c29d] bg-[#fdf6e6] shrink-0">
              <AnimalIcon type={species} className="w-8 h-8" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-[19px] font-bold text-[#3a2819] leading-tight truncate">
                {def.name} Pen
              </h2>
              <p className="text-[12px] text-[#786552] font-mono-nums">
                Lv.{level} · {tier.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close pen modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6a5642] hover:bg-[#efe3cb] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          {/* Occupancy bar */}
          <div className="rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-3.5">
            <div className="flex items-center justify-between text-[12px] font-bold text-[#3a2819]">
              <span>Animals Inside</span>
              <span className={`font-mono-nums ${isFull ? 'text-[#b54728]' : 'text-[#2f6f3c]'}`}>
                {count} / {cap} {isFull ? '(Full)' : ''}
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#e4d7be]">
              <div
                className={`h-full rounded-full transition-transform duration-200 origin-left ${
                  isFull ? 'bg-[#d96a32]' : 'bg-[#4ea143]'
                }`}
                style={{ transform: `scaleX(${Math.min(1, count / Math.max(1, cap))})` }}
              />
            </div>
            <div className="mt-2 text-[11px] text-[#786552]">
              Fence style: <span className="font-semibold text-[#4c3a29]">{tier.fenceStyle}</span>
            </div>
          </div>

          {/* Upgrade Panel */}
          {nextTier ? (
            <div className="rounded-xl border border-[#d6c29d] bg-[#f7eedc] p-3.5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#786552]">
                    Next Upgrade · Lv.{nextTier.level}
                  </div>
                  <div className="text-[15px] font-bold text-[#3a2819] mt-0.5">
                    {nextTier.name}
                  </div>
                  <div className="text-[12px] text-[#6d5b47] mt-0.5">
                    {nextTier.fenceStyle} · Capacity{' '}
                    <span className="font-bold text-[#2f6f3c] font-mono-nums">
                      {cap} → {nextTier.capacity}
                    </span>
                  </div>
                </div>
                <ArrowUpCircle className="w-6 h-6 text-[#3f8548] shrink-0 mt-0.5" />
              </div>

              <div className="flex items-center justify-between text-[12px] border-t border-[#e2d4ba] pt-2.5">
                <span className="text-[#6d5b47]">Your Coins</span>
                <span className="flex items-center gap-1 font-bold text-[#3a2819] font-mono-nums">
                  <CoinIcon className="w-4 h-4" />
                  {profile.coins.toLocaleString()}
                </span>
              </div>

              <button
                type="button"
                disabled={!canUpgrade}
                onClick={() => onUpgradePen(species)}
                className="w-full min-h-[42px] rounded-xl border border-[#3a7b42] bg-[#3f8548] px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer font-mono-nums"
              >
                Upgrade to Lv.{nextTier.level} · {nextTier.upgradeCost.toLocaleString()} Coins
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 rounded-xl border border-[#d6b656] bg-[#fcf3d4] p-3.5 text-[#5e4410]">
              <Check className="w-5 h-5 shrink-0 text-[#b08312]" />
              <div className="text-[12px] font-bold">
                Golden Master Pen — Maximum Level & Capacity ({cap}) reached!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
