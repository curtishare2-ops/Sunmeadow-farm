import { Check, Hand, Move, Paintbrush, RotateCw, Trash2, X } from 'lucide-react';
import { DECORATIONS, isAutoConnectDecor } from '../game/decorations';
import { FarmDecoration } from '../game/types';
import { DecorPlacementStatusEvent } from '../three/FarmSceneManager';

interface DecorBarProps {
  placement: DecorPlacementStatusEvent;
  editMode: boolean;
  selectedDecor: FarmDecoration | null;
  coins: number;
  onRotate: () => void;
  onConfirm: () => void;
  onTogglePaintMode: () => void;
  onCancelPlacement: () => void;
  onMoveSelected: () => void;
  onStoreSelected: () => void;
  onDoneEdit: () => void;
}

export function DecorBar({
  placement,
  editMode,
  selectedDecor,
  coins,
  onRotate,
  onConfirm,
  onTogglePaintMode,
  onCancelPlacement,
  onMoveSelected,
  onStoreSelected,
  onDoneEdit,
}: DecorBarProps) {
  if (placement.active && placement.type) {
    const def = DECORATIONS[placement.type];
    const isMoving = Boolean(placement.movingId);
    const autoConnect = isAutoConnectDecor(placement.type);
    const canAfford = isMoving || coins >= def.cost;
    const canConfirm = placement.valid && canAfford;

    return (
      <div className="pointer-events-none fixed bottom-4 left-0 right-0 z-30 flex justify-center px-3">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#cfb994] bg-[#fffaf0]/95 px-3.5 py-2.5 shadow-[0_14px_34px_rgba(44,34,18,0.25)] animate-modal-pop">
          <div className="pr-1 text-left">
            <div className="text-[13px] font-bold text-[#3a2819] leading-tight">
              {isMoving ? `Move ${def.name}` : `Place ${def.name}`}
            </div>
            <div
              className={`text-[11px] font-semibold ${
                !canAfford
                  ? 'text-[#b53d2e]'
                  : placement.valid
                    ? 'text-[#2d7a37]'
                    : 'text-[#b53d2e]'
              }`}
            >
              {!canAfford
                ? `Need ${def.cost}c`
                : isMoving
                  ? placement.valid
                    ? 'Valid spot · Free move'
                    : 'Blocked — move to a green tile'
                  : autoConnect && placement.paintMode
                    ? `Drag to paint · ${def.cost}c each`
                    : placement.valid
                      ? `Tap tiles to place · ${def.cost}c each`
                      : 'Blocked — move to a green tile'}
            </div>
          </div>

          {!isMoving && autoConnect && (
            <button
              type="button"
              onClick={onTogglePaintMode}
              className={`flex min-h-[38px] items-center gap-1 rounded-xl border px-3 py-1.5 text-[12px] font-bold cursor-pointer transition-colors ${
                placement.paintMode
                  ? 'border-[#3a7b42] bg-[#e5f4df] text-[#235428]'
                  : 'border-[#c9b38b] bg-[#f4ead4] text-[#493624] hover:bg-[#e8dbbe]'
              }`}
            >
              {placement.paintMode ? (
                <>
                  <Paintbrush className="w-3.5 h-3.5" />
                  <span>Paint</span>
                </>
              ) : (
                <>
                  <Hand className="w-3.5 h-3.5" />
                  <span>Pan</span>
                </>
              )}
            </button>
          )}

          {!autoConnect && (
            <button
              type="button"
              onClick={onRotate}
              className="flex min-h-[38px] items-center gap-1 rounded-xl border border-[#c9b38b] bg-[#f4ead4] px-3 py-1.5 text-[12px] font-bold text-[#493624] hover:bg-[#e8dbbe] cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Rotate</span>
            </button>
          )}

          <button
            type="button"
            disabled={!canConfirm}
            onClick={onConfirm}
            className="flex min-h-[38px] items-center gap-1 rounded-xl bg-[#3f8548] px-3.5 py-1.5 text-[12px] font-bold text-white hover:bg-[#336f3b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{isMoving ? 'Save Spot' : 'Place Here'}</span>
          </button>

          <button
            type="button"
            onClick={onCancelPlacement}
            className="flex min-h-[38px] items-center gap-1 rounded-xl border border-[#d6bfb5] bg-[#fcf2ef] px-3 py-1.5 text-[12px] font-bold text-[#8c352c] hover:bg-[#f7e2dc] cursor-pointer"
          >
            {isMoving ? (
              <>
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Done</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  if (editMode) {
    const def = selectedDecor ? DECORATIONS[selectedDecor.type] : null;
    const refund = def ? Math.round(def.cost * 0.5) : 0;
    return (
      <div className="pointer-events-none fixed bottom-4 left-0 right-0 z-30 flex justify-center px-3">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#8ab87e] bg-[#eef8e9]/95 px-3.5 py-2.5 shadow-[0_14px_34px_rgba(30,60,24,0.22)] animate-modal-pop">
          <div className="pr-1">
            <div className="text-[13px] font-bold text-[#1f4d20]">
              {def ? `Selected: ${def.name}` : 'Move / Store Mode'}
            </div>
            <div className="text-[11px] font-semibold text-[#3f7539]">
              {def ? 'Choose Move or Remove (50% coin refund)' : 'Tap any placed decoration in your yard'}
            </div>
          </div>

          {def && (
            <>
              <button
                type="button"
                onClick={onMoveSelected}
                className="flex min-h-[36px] items-center gap-1 rounded-xl bg-[#3f8548] px-3 py-1.5 text-[12px] font-bold text-white hover:bg-[#336f3b] cursor-pointer"
              >
                <Move className="w-3.5 h-3.5" />
                <span>Move</span>
              </button>
              <button
                type="button"
                onClick={onStoreSelected}
                className="flex min-h-[36px] items-center gap-1 rounded-xl border border-[#d6bfb5] bg-[#fcf2ef] px-3 py-1.5 text-[12px] font-bold text-[#8c352c] hover:bg-[#f7e2dc] cursor-pointer font-mono-nums"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove (+{refund}c)</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onDoneEdit}
            className="flex min-h-[36px] items-center gap-1 rounded-xl border border-[#c9b38b] bg-[#fffaf0] px-3.5 py-1.5 text-[12px] font-bold text-[#493624] hover:bg-[#f2e6cf] cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Done</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
}
