import { Check, RotateCw, X } from 'lucide-react';
import { BUILDINGS } from '../game/buildings';
import { PlacementStatusEvent } from '../three/FarmSceneManager';
import { BuildingIcon } from './CropIcons';

interface PlacementBarProps {
  status: PlacementStatusEvent;
  coins: number;
  onRotate: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export function PlacementBar({
  status,
  coins,
  onRotate,
  onConfirm,
  onCancel,
}: PlacementBarProps) {
  if (!status.active || !status.type) return null;
  const def = BUILDINGS[status.type];
  const canAfford = coins >= def.cost;
  const canConfirm = status.valid && canAfford;

  return (
    <div className="pointer-events-none fixed bottom-4 left-0 right-0 z-30 flex justify-center px-3">
      <div className="pointer-events-auto flex flex-wrap sm:flex-nowrap items-center gap-3 rounded-2xl border border-[#cfb994] bg-[#fffaf0]/95 px-4 py-2.5 shadow-[0_14px_38px_rgba(32,24,14,0.28)] animate-modal-pop">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#dfd0b4] bg-[#fffcf4] shrink-0">
            <BuildingIcon type={status.type} className="w-7 h-7" />
          </div>
          <div className="leading-tight">
            <div className="text-[13px] font-bold text-[#3a2819]">
              Place {def.name}
            </div>
            <div
              className={`text-[11px] font-semibold ${
                !canAfford
                  ? 'text-[#b53d32]'
                  : status.valid
                    ? 'text-[#2b7a3d]'
                    : 'text-[#b53d32]'
              }`}
            >
              {!canAfford
                ? `Need ${def.cost.toLocaleString()}c`
                : status.valid
                  ? `Tap open yard to snap · ${def.cost.toLocaleString()}c`
                  : 'Blocked — move to open grass'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={onRotate}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#c9b38b] bg-[#f4ead4] px-3 py-1.5 text-[12px] font-bold text-[#493624] transition-colors hover:bg-[#e9dec4] cursor-pointer whitespace-nowrap"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Rotate 90°</span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex min-h-[38px] items-center gap-1 rounded-xl border border-[#d6bfb5] bg-[#fcf2ef] px-3 py-1.5 text-[12px] font-bold text-[#8c352c] transition-colors hover:bg-[#f7e2dc] cursor-pointer whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={onConfirm}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#3a7b42] bg-[#3f8548] px-3.5 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Confirm Place</span>
          </button>
        </div>
      </div>
    </div>
  );
}
