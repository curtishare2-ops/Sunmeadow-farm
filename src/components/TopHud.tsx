import { Check, Compass, Copy, LogIn, LogOut, Moon, Music, Sparkles, Sun, Sunset, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { computeLevelFromTotalXp } from '../game/crops';
import { SEASON_ORDER, SEASON_THEMES, SeasonTheme } from '../game/seasons';
import { PlayerProfile, SeasonPreference, SkyMode } from '../game/types';
import { CoinIcon, GemIcon } from './CropIcons';

interface TopHudProps {
  profile: PlayerProfile;
  isGuest: boolean;
  muted: boolean;
  musicMuted: boolean;
  skyMode: SkyMode;
  seasonPref: SeasonPreference;
  activeSeason: SeasonTheme;
  onChangeSeasonPref: (pref: SeasonPreference) => void;
  onCycleSkyMode: () => void;
  onCopyFriendCode: () => void;
  onToggleMute: () => void;
  onToggleMusicMute: () => void;
  onResetCamera: () => void;
  onAuthAction: () => void;
}

export function TopHud({
  profile,
  isGuest,
  muted,
  musicMuted,
  skyMode,
  seasonPref,
  activeSeason,
  onChangeSeasonPref,
  onCycleSkyMode,
  onCopyFriendCode,
  onToggleMute,
  onToggleMusicMute,
  onResetCamera,
  onAuthAction,
}: TopHudProps) {
  const [copied, setCopied] = useState(false);
  const [seasonOpen, setSeasonOpen] = useState(false);
  const levelInfo = computeLevelFromTotalXp(profile.xp);

  const initials = profile.displayName
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleCopy = () => {
    onCopyFriendCode();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex flex-wrap items-center justify-between gap-2 p-2.5 sm:p-3.5">
      {/* Left: Player identity + Level / XP progress */}
      <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[#d4c2a1] bg-[#fffaf0]/95 px-2.5 py-2 shadow-[0_6px_18px_rgba(44,34,18,0.14)] min-w-0">
        {profile.photoURL ? (
          <img
            src={profile.photoURL}
            alt={profile.displayName}
            referrerPolicy="no-referrer"
            className="h-9 w-9 rounded-lg border border-[#c9b48d] object-cover shrink-0"
          />
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#3c7f48] text-[13px] font-bold text-[#fffdf5] shrink-0">
            {initials || 'F'}
          </div>
        )}

        <div className="min-w-0 pr-1">
          <div className="flex items-center gap-2">
            <span className="truncate max-w-[115px] sm:max-w-[160px] text-[13px] font-bold text-[#3a2819] leading-tight">
              {profile.displayName}
            </span>
            <span className="text-[12px] font-semibold text-[#5e7a34] whitespace-nowrap font-mono-nums">
              Lv.{levelInfo.level}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <div className="h-1.5 w-20 sm:w-28 overflow-hidden rounded-full bg-[#e4d7be]">
              <div
                className="h-full rounded-full bg-[#4ea143] transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${Math.max(0.04, levelInfo.progress)})` }}
              />
            </div>
            <span className="hidden sm:inline text-[11px] text-[#786552] font-mono-nums whitespace-nowrap">
              {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} XP
            </span>
          </div>
        </div>
      </div>

      {/* Right: Currencies, Friend Code, Utility Icons */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
        {/* Coins & Gems */}
        <div className="flex items-center gap-3 rounded-xl border border-[#d4c2a1] bg-[#fffaf0]/95 px-3 py-2 shadow-[0_6px_18px_rgba(44,34,18,0.14)]">
          <div className="flex items-center gap-1.5">
            <CoinIcon className="w-4 h-4 shrink-0" />
            <span className="text-[13px] sm:text-[14px] font-bold text-[#3a2819] font-mono-nums whitespace-nowrap">
              {profile.coins.toLocaleString()}
            </span>
          </div>
          <div className="h-4 w-px bg-[#dfd1b7]" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            <GemIcon className="w-4 h-4 shrink-0" />
            <span className="text-[13px] sm:text-[14px] font-bold text-[#25607d] font-mono-nums whitespace-nowrap">
              {profile.gems.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Copyable Friend Code */}
        <button
          type="button"
          onClick={handleCopy}
          title="Copy your Friend Code"
          className="hidden md:flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#d4c2a1] bg-[#fffaf0]/95 px-3 py-2 text-[12px] font-semibold text-[#5a4633] shadow-[0_6px_18px_rgba(44,34,18,0.14)] transition-colors hover:bg-[#f5ebd6] cursor-pointer whitespace-nowrap"
        >
          <span className="text-[#87725a]">Code</span>
          <span className="font-mono-nums font-bold tracking-wider text-[#3a2819]">
            {profile.friendCode}
          </span>
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[#357c3f]" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-[#87725a]" />
          )}
        </button>

        {/* Quick Utility Buttons */}
        <div className="relative flex items-center gap-1 rounded-xl border border-[#d4c2a1] bg-[#fffaf0]/95 p-1 shadow-[0_6px_18px_rgba(44,34,18,0.14)]">
          <button
            type="button"
            onClick={() => setSeasonOpen((prev) => !prev)}
            title={`Season theme: ${activeSeason.label}`}
            aria-label="Choose season theme"
            className="flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-bold text-[#5a4633] transition-colors hover:bg-[#efe3cb] cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: activeSeason.accentHex }} />
            <span className="hidden sm:inline">{activeSeason.shortLabel}</span>
          </button>

          {seasonOpen && (
            <div className="absolute right-0 top-[46px] z-30 w-[210px] rounded-xl border border-[#cfb994] bg-[#fffaf0] p-2 shadow-[0_14px_32px_rgba(32,24,14,0.28)]">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#87725a]">
                Seasonal Theme
              </div>
              <button
                type="button"
                onClick={() => {
                  onChangeSeasonPref('auto');
                  setSeasonOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] font-bold cursor-pointer ${
                  seasonPref === 'auto'
                    ? 'bg-[#e8f2e1] text-[#2f6f3c]'
                    : 'text-[#493624] hover:bg-[#f2e6cf]'
                }`}
              >
                <span>Auto ({activeSeason.shortLabel})</span>
                {seasonPref === 'auto' && <Check className="w-3.5 h-3.5" />}
              </button>
              <div className="my-1 h-px bg-[#e8dcc5]" />
              {SEASON_ORDER.map((id) => {
                const th = SEASON_THEMES[id];
                const isSelected = seasonPref === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onChangeSeasonPref(id);
                      setSeasonOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] font-semibold cursor-pointer ${
                      isSelected
                        ? 'bg-[#e8f2e1] text-[#2f6f3c]'
                        : 'text-[#493624] hover:bg-[#f2e6cf]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-[#3a2819]/20"
                        style={{ backgroundColor: th.accentHex }}
                      />
                      {th.label}
                    </span>
                    <span className="text-[10px] text-[#87725a]">{th.monthsLabel}</span>
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={onCycleSkyMode}
            title={
              skyMode === 'day'
                ? 'Sky: Sunny Day (click for Golden Hour)'
                : skyMode === 'golden'
                  ? 'Sky: Golden Hour (click for Auto Cycle)'
                  : 'Sky: Auto Day/Night Cycle (click for Sunny Day)'
            }
            aria-label="Toggle sky time of day"
            className="flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-bold text-[#5a4633] transition-colors hover:bg-[#efe3cb] cursor-pointer whitespace-nowrap"
          >
            {skyMode === 'day' ? (
              <Sun className="w-4 h-4 text-[#d6901a]" />
            ) : skyMode === 'golden' ? (
              <Sunset className="w-4 h-4 text-[#cc6224]" />
            ) : (
              <Moon className="w-4 h-4 text-[#3e5c94]" />
            )}
            <span className="hidden sm:inline">
              {skyMode === 'day' ? 'Day' : skyMode === 'golden' ? 'Golden' : 'Auto'}
            </span>
          </button>
          <button
            type="button"
            onClick={onResetCamera}
            title="Reset camera view (R)"
            aria-label="Reset camera view"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5a4633] transition-colors hover:bg-[#efe3cb] cursor-pointer"
          >
            <Compass className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleMusicMute}
            title={musicMuted ? 'Play background music' : 'Mute background music'}
            aria-label={musicMuted ? 'Unmute music' : 'Mute music'}
            className={`relative flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-[#efe3cb] cursor-pointer ${
              musicMuted ? 'text-[#9e8e7a]' : 'text-[#2f6f3c]'
            }`}
          >
            <Music className="w-4 h-4" />
            {musicMuted && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-[1.8px] w-5 rotate-45 rounded-full bg-[#9e4738]"
              />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? 'Unmute sound effects (M)' : 'Mute sound effects (M)'}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5a4633] transition-colors hover:bg-[#efe3cb] cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onAuthAction}
            title={isGuest ? 'Sign in with Google to sync' : 'Sign out'}
            aria-label={isGuest ? 'Sign in with Google' : 'Sign out'}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5a4633] transition-colors hover:bg-[#efe3cb] cursor-pointer"
          >
            {isGuest ? <LogIn className="w-4 h-4 text-[#2f6f3c]" /> : <LogOut className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
