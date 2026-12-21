import { ArrowLeft, HandHeart, ShoppingBag } from 'lucide-react';
import { MAX_DAILY_HELPS_PER_FRIEND } from '../game/market';

interface VisitingBannerProps {
  friendName: string;
  friendLevel: number;
  helpsRemaining: number;
  listingCount: number;
  onOpenStall: () => void;
  onReturnHome: () => void;
}

export function VisitingBanner({
  friendName,
  friendLevel,
  helpsRemaining,
  listingCount,
  onOpenStall,
  onReturnHome,
}: VisitingBannerProps) {
  return (
    <div className="pointer-events-none fixed top-[68px] sm:top-[66px] left-0 right-0 z-20 flex justify-center px-3">
      <div className="pointer-events-auto flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 rounded-2xl border border-[#7bb370] bg-[#eef8e9]/95 px-3.5 py-2 shadow-[0_10px_28px_rgba(30,60,24,0.2)] animate-modal-pop">
        <div className="flex items-center gap-2 min-w-0">
          <HandHeart className="w-4 h-4 text-[#2c7a3b] shrink-0" />
          <div className="leading-tight">
            <div className="text-[13px] font-bold text-[#1f4d20] whitespace-nowrap">
              Visiting {friendName}&apos;s Farm · Lv.{friendLevel}
            </div>
            <div className="text-[11px] font-semibold text-[#3f7539] font-mono-nums">
              {helpsRemaining}/{MAX_DAILY_HELPS_PER_FRIEND} helps left today (+25c · +15 XP each)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={onOpenStall}
            className="flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#d6b267] bg-[#fff5d6] px-2.5 py-1 text-[12px] font-bold text-[#734a08] hover:bg-[#ffecb0] cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Stall ({listingCount})</span>
          </button>
          <button
            type="button"
            onClick={onReturnHome}
            className="flex min-h-[34px] items-center gap-1 rounded-lg bg-[#2f6f3c] px-3 py-1 text-[12px] font-bold text-white hover:bg-[#24592f] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return Home</span>
          </button>
        </div>
      </div>
    </div>
  );
}
