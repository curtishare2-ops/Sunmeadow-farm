import { MapPin, X } from 'lucide-react';
import { ExpansionQuadrant, getQuadrantLockedCount } from '../game/expansion';
import { PlayerProfile } from '../game/types';
import { CoinIcon, GemIcon } from './CropIcons';

interface LandExpansionModalProps {
  quadrant: ExpansionQuadrant;
  profile: PlayerProfile;
  onUnlockWithCoins: (quadrant: ExpansionQuadrant) => void;
  onUnlockWithGems: (quadrant: ExpansionQuadrant) => void;
  onClose: () => void;
}

export function LandExpansionModal({
  quadrant,
  profile,
  onUnlockWithCoins,
  onUnlockWithGems,
  onClose,
}: LandExpansionModalProps) {
  const lockedPlots = getQuadrantLockedCount(quadrant, profile.plots);
  const meetsLevel = profile.level >= quadrant.requiredLevel;
  const canAffordCoins = meetsLevel && profile.coins >= quadrant.coinCost;
  const canAffordGems = profile.gems >= quadrant.gemCost;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#281f14]/45 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Expand ${quadrant.label}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[400px] rounded-2xl border border-[#cfb994] bg-[#fffaf0] shadow-[0_24px_64px_rgba(32,24,14,0.34)] overflow-hidden animate-modal-pop"
      >
        <div className="flex items-center justify-between border-b border-[#e5d8bf] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d6c29d] bg-[#f7ecd5] text-[#9b3d2f]">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-[20px] font-bold text-[#3a2819] leading-tight">
                {quadrant.label}
              </h2>
              <p className="text-[12px] text-[#786552] font-mono-nums">
                4×4 Expansion · Unlocks {lockedPlots} farm plots
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close expansion dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6a5642] hover:bg-[#efe3cb] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-3.5 text-[13px] text-[#55422e] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Required Level</span>
              <span
                className={`font-mono-nums font-bold ${
                  meetsLevel ? 'text-[#2e7a39]' : 'text-[#b53d2e]'
                }`}
              >
                Lv.{quadrant.requiredLevel} {meetsLevel ? '(Unlocked!)' : `(You are Lv.${profile.level})`}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold">Coin Balance</span>
              <span className="font-mono-nums font-bold text-[#3a2819]">
                {profile.coins.toLocaleString()}c
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold">Gem Balance</span>
              <span className="font-mono-nums font-bold text-[#25607d]">
                {profile.gems.toLocaleString()} gems
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              disabled={!canAffordCoins}
              onClick={() => onUnlockWithCoins(quadrant)}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#3f8548] px-4 py-2 text-[14px] font-bold text-white transition-colors hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer font-mono-nums"
            >
              <CoinIcon className="w-4 h-4" />
              <span>
                {meetsLevel
                  ? `Unlock Land · ${quadrant.coinCost.toLocaleString()}c`
                  : `Requires Level ${quadrant.requiredLevel}`}
              </span>
            </button>

            <button
              type="button"
              disabled={!canAffordGems}
              onClick={() => onUnlockWithGems(quadrant)}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#2c799e] bg-[#2f86b0] px-4 py-2 text-[14px] font-bold text-white transition-colors hover:bg-[#267094] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer font-mono-nums"
            >
              <GemIcon className="w-4 h-4" />
              <span>Instant Unlock · {quadrant.gemCost} Gems</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
