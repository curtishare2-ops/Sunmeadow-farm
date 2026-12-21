import { Check, Home, Lock, Paintbrush, X } from 'lucide-react';
import { useState } from 'react';
import {
  getHouseTierDef,
  HOUSE_ADDONS,
  HOUSE_ROOF_OPTIONS,
  HOUSE_SIDING_OPTIONS,
  HOUSE_TIERS,
  HOUSE_TRIM_OPTIONS,
  normalizeHouse,
} from '../game/house';
import {
  HouseAddonId,
  HouseRoofColor,
  HouseSidingColor,
  HouseTrimColor,
  PlayerProfile,
} from '../game/types';
import { CoinIcon } from './CropIcons';

interface HouseModalProps {
  profile: PlayerProfile;
  onUpgradeTier: (tier: 2 | 3 | 4 | 5) => void;
  onSelectColor: (
    part: 'siding' | 'roof' | 'trim',
    colorId: HouseSidingColor | HouseRoofColor | HouseTrimColor,
  ) => void;
  onBuyAddon: (addonId: HouseAddonId) => void;
  onClose: () => void;
}

export function HouseModal({
  profile,
  onUpgradeTier,
  onSelectColor,
  onBuyAddon,
  onClose,
}: HouseModalProps) {
  const [tab, setTab] = useState<'upgrade' | 'style'>('upgrade');
  const house = normalizeHouse(profile.house);
  const currentTier = getHouseTierDef(house.tier);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#281f14]/45 p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="My Farmhouse"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[680px] max-h-[82vh] flex flex-col rounded-2xl border border-[#cfb994] bg-[#fffaf0] shadow-[0_24px_64px_rgba(32,24,14,0.34)] overflow-hidden animate-modal-pop"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#e5d8bf] px-4 sm:px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d6c29d] bg-[#f4ead4] text-[#7a4b29] shrink-0">
              <Home className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-[20px] font-bold text-[#3a2819] leading-tight truncate">
                My Farmhouse
              </h2>
              <p className="text-[12px] text-[#786552] truncate">
                Tier {currentTier.tier} · {currentTier.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#3a2819] font-mono-nums">
              <CoinIcon className="w-4 h-4 shrink-0" />
              <span>{profile.coins.toLocaleString()}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close farmhouse modal"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6a5642] transition-colors hover:bg-[#efe3cb] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-4 sm:px-5 pt-3 pb-2 border-b border-[#efe5d0] shrink-0">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#efe5d0] p-1 w-full sm:w-[300px]">
            <button
              type="button"
              onClick={() => setTab('upgrade')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer ${
                tab === 'upgrade'
                  ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                  : 'text-[#6c5945] hover:text-[#3a2819]'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Upgrade Tier</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('style')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer ${
                tab === 'style'
                  ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                  : 'text-[#6c5945] hover:text-[#3a2819]'
              }`}
            >
              <Paintbrush className="w-3.5 h-3.5" />
              <span>Paint & Add-ons</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-4 space-y-4">
          {tab === 'upgrade' ? (
            <div className="space-y-2.5">
              {HOUSE_TIERS.map((tierDef) => {
                const isCurrent = house.tier === tierDef.tier;
                const isOwned = house.tier >= tierDef.tier;
                const isNext = tierDef.tier === house.tier + 1;
                const lockedLevel = profile.level < tierDef.requiredLevel;
                const canUpgrade = isNext && !lockedLevel && profile.coins >= tierDef.cost;

                return (
                  <div
                    key={tierDef.tier}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 ${
                      isCurrent
                        ? 'border-[#3f8548] bg-[#f1f7ec]'
                        : isOwned
                          ? 'border-[#d6c6a8] bg-[#f6eedb]'
                          : 'border-[#e2d4ba] bg-[#fdf6e6]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono-nums text-[11px] font-bold uppercase tracking-wide text-[#7a6248]">
                          Tier {tierDef.tier}
                        </span>
                        <h3 className="text-[14px] font-bold text-[#3a2819]">
                          {tierDef.name}
                        </h3>
                        {isCurrent && (
                          <span className="text-[11px] font-bold text-[#2f6f3c]">
                            Current Home
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-[#6d5b47] mt-1">
                        {tierDef.description}
                      </p>
                      <div className="text-[11px] text-[#7a6854] mt-1 font-mono-nums">
                        {tierDef.tier === 1
                          ? 'Starter Residence'
                          : `Requires Lv.${tierDef.requiredLevel} · ${tierDef.cost.toLocaleString()} Coins`}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isOwned ? (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-[#c9d6be] bg-[#e7f0df] px-3 py-2 text-[12px] font-bold text-[#2f6f3c]">
                          <Check className="w-3.5 h-3.5" />
                          {isCurrent ? 'Active' : 'Built'}
                        </span>
                      ) : isNext ? (
                        <button
                          type="button"
                          disabled={!canUpgrade}
                          onClick={() => onUpgradeTier(tierDef.tier as 2 | 3 | 4 | 5)}
                          className="min-h-[38px] rounded-lg border border-[#3a7b42] bg-[#3f8548] px-3.5 py-2 text-[12px] font-bold text-white transition-colors hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer font-mono-nums whitespace-nowrap"
                        >
                          {lockedLevel
                            ? `Need Lv.${tierDef.requiredLevel}`
                            : `Upgrade · ${tierDef.cost.toLocaleString()}c`}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-[#ddd0b8] bg-[#efe5d2] px-3 py-2 text-[11px] font-bold text-[#7c6a56]">
                          <Lock className="w-3.5 h-3.5" />
                          Tier {tierDef.tier - 1} First
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Siding */}
              <div>
                <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#786552] mb-2">
                  Siding Paint
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {HOUSE_SIDING_OPTIONS.map((opt) => {
                    const owned = house.unlockedSidings.includes(opt.id);
                    const active = house.sidingColor === opt.id;
                    const canBuy = owned || profile.coins >= opt.cost;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!canBuy && !active}
                        onClick={() => onSelectColor('siding', opt.id)}
                        className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          active
                            ? 'border-[#3f8548] bg-[#f1f7ec]'
                            : 'border-[#e2d4ba] bg-[#fdf6e6] hover:bg-[#f5ebd6]'
                        }`}
                      >
                        <span
                          className="h-7 w-7 rounded-lg border border-[#3a2819]/25 shrink-0"
                          style={{ backgroundColor: opt.hex }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[12px] font-bold text-[#3a2819] truncate">
                            {opt.name}
                          </div>
                          <div className="text-[11px] text-[#786552] font-mono-nums">
                            {active ? 'Equipped' : owned ? 'Owned' : `${opt.cost.toLocaleString()}c`}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Roof */}
              <div>
                <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#786552] mb-2">
                  Roof Shingles
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {HOUSE_ROOF_OPTIONS.map((opt) => {
                    const owned = house.unlockedRoofs.includes(opt.id);
                    const active = house.roofColor === opt.id;
                    const canBuy = owned || profile.coins >= opt.cost;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!canBuy && !active}
                        onClick={() => onSelectColor('roof', opt.id)}
                        className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          active
                            ? 'border-[#3f8548] bg-[#f1f7ec]'
                            : 'border-[#e2d4ba] bg-[#fdf6e6] hover:bg-[#f5ebd6]'
                        }`}
                      >
                        <span
                          className="h-6 w-6 rounded-md border border-[#3a2819]/25 shrink-0"
                          style={{ backgroundColor: opt.hex }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[12px] font-bold text-[#3a2819] truncate">
                            {opt.name}
                          </div>
                          <div className="text-[11px] text-[#786552] font-mono-nums">
                            {active ? 'Equipped' : owned ? 'Owned' : `${opt.cost.toLocaleString()}c`}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Trim */}
              <div>
                <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#786552] mb-2">
                  Trim & Shutters
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {HOUSE_TRIM_OPTIONS.map((opt) => {
                    const owned = house.unlockedTrims.includes(opt.id);
                    const active = house.trimColor === opt.id;
                    const canBuy = owned || profile.coins >= opt.cost;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!canBuy && !active}
                        onClick={() => onSelectColor('trim', opt.id)}
                        className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          active
                            ? 'border-[#3f8548] bg-[#f1f7ec]'
                            : 'border-[#e2d4ba] bg-[#fdf6e6] hover:bg-[#f5ebd6]'
                        }`}
                      >
                        <span
                          className="h-6 w-6 rounded-md border border-[#3a2819]/25 shrink-0"
                          style={{ backgroundColor: opt.hex }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[12px] font-bold text-[#3a2819] truncate">
                            {opt.name}
                          </div>
                          <div className="text-[11px] text-[#786552] font-mono-nums">
                            {active ? 'Equipped' : owned ? 'Owned' : `${opt.cost.toLocaleString()}c`}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Architectural Add-ons */}
              <div>
                <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#786552] mb-2">
                  Architectural Add-ons
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {HOUSE_ADDONS.map((addon) => {
                    const owned = house.addons.includes(addon.id);
                    const canBuy = !owned && profile.coins >= addon.cost;
                    return (
                      <div
                        key={addon.id}
                        className={`flex flex-col justify-between gap-2 rounded-xl border p-3 ${
                          owned
                            ? 'border-[#c9d6be] bg-[#f1f7ec]'
                            : 'border-[#e2d4ba] bg-[#fdf6e6]'
                        }`}
                      >
                        <div>
                          <div className="text-[13px] font-bold text-[#3a2819]">
                            {addon.name}
                          </div>
                          <p className="text-[11px] text-[#6d5b47] mt-0.5">
                            {addon.description}
                          </p>
                        </div>
                        {owned ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2f6f3c]">
                            <Check className="w-3.5 h-3.5" />
                            Installed
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={() => onBuyAddon(addon.id)}
                            className="w-full min-h-[34px] rounded-lg border border-[#3a7b42] bg-[#3f8548] px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer font-mono-nums"
                          >
                            Add · {addon.cost.toLocaleString()}c
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
