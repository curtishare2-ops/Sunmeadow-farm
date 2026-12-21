import {
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Droplets,
  Hand,
  Lock,
  ShoppingBag,
  Shovel,
  Sparkles,
  Sprout,
  Store,
  Users,
  Warehouse,
} from 'lucide-react';
import { CROP_ORDER, CROPS, formatGrowDuration } from '../game/crops';
import { CropId, Inventory, ModalId, ToolId } from '../game/types';
import { CropIcon } from './CropIcons';

interface BottomToolbarProps {
  activeTool: ToolId;
  selectedCrop: CropId;
  inventory: Inventory;
  playerLevel?: number;
  readyCount: number;
  stallBadge?: number;
  ordersBadge?: number;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onSelectTool: (tool: ToolId) => void;
  onSelectCrop: (cropId: CropId) => void;
  onOpenModal: (modal: ModalId) => void;
}

export function BottomToolbar({
  activeTool,
  selectedCrop,
  inventory,
  playerLevel = 1,
  readyCount,
  stallBadge = 0,
  ordersBadge = 0,
  collapsed,
  onToggleCollapsed,
  onSelectTool,
  onSelectCrop,
  onOpenModal,
}: BottomToolbarProps) {
  const showCropPicker = activeTool === 'plant' && !collapsed;
  const compostCount = inventory.products?.rich_compost ?? 0;

  return (
    <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-20 flex flex-col items-center px-2.5 pb-3 sm:pb-4">
      {/* Quick Crop Selector when Plant tool is active */}
      {showCropPicker && (
        <div className="pointer-events-auto mb-2 flex items-center gap-1.5 overflow-x-auto max-w-full rounded-xl border border-[#d4c2a1] bg-[#fffaf0]/95 p-1.5 shadow-[0_10px_28px_rgba(44,34,18,0.18)] animate-modal-pop">
          {CROP_ORDER.map((cropId) => {
            const def = CROPS[cropId];
            const locked = playerLevel < def.unlockLevel && (inventory.seeds[cropId] ?? 0) === 0;
            const count = inventory.seeds[cropId] ?? 0;
            const isSelected = selectedCrop === cropId;
            return (
              <button
                key={cropId}
                type="button"
                disabled={locked}
                onClick={() => onSelectCrop(cropId)}
                className={`flex min-h-[52px] items-center gap-2 rounded-lg px-2.5 py-1.5 transition-all duration-150 shrink-0 ${
                  locked
                    ? 'opacity-45 cursor-not-allowed bg-transparent border border-transparent text-[#6c5945]'
                    : isSelected
                      ? 'bg-[#e6f3dc] border border-[#4c963e] text-[#284c23] cursor-pointer'
                      : 'bg-transparent border border-transparent text-[#4a3726] hover:bg-[#f2e8d4] cursor-pointer'
                }`}
              >
                <CropIcon cropId={cropId} className="w-6 h-6 shrink-0" />
                <div className="text-left leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12px] font-bold whitespace-nowrap">{def.name}</span>
                    {locked ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#7c6a56]">
                        <Lock className="w-2.5 h-2.5" />
                        {def.unlockLevel}
                      </span>
                    ) : (
                      <span
                        className={`text-[11px] font-mono-nums font-bold ${
                          count > 0 ? 'text-[#2f6f3c]' : 'text-[#b54032]'
                        }`}
                      >
                        ×{count}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#7c6a56] whitespace-nowrap">
                    {formatGrowDuration(def.growMs)} · {def.sellPrice}c
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Collapse Toggle Tab */}
      <button
        type="button"
        onClick={onToggleCollapsed}
        className="pointer-events-auto mb-1 flex items-center gap-1 rounded-t-lg border border-b-0 border-[#d4c2a1] bg-[#fffaf0]/95 px-3 py-1 text-[11px] font-semibold text-[#665340] shadow-sm transition-colors hover:bg-[#f4ead5] cursor-pointer"
        aria-label={collapsed ? 'Show toolbar' : 'Hide toolbar'}
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            <span>Tools</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            <span>Hide</span>
          </>
        )}
      </button>

      {/* Main Dock */}
      {!collapsed && (
        <nav
          aria-label="Farm tools"
          className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 max-w-full overflow-x-auto rounded-2xl border border-[#d4c2a1] bg-[#fffaf0]/95 p-1.5 shadow-[0_12px_32px_rgba(44,34,18,0.2)]"
        >
          <ToolButton
            active={activeTool === 'select'}
            label="Harvest"
            badge={readyCount > 0 ? String(readyCount) : undefined}
            activeClass="bg-[#f7e7b4] border-[#d29b25] text-[#5e3f06]"
            onClick={() => onSelectTool('select')}
            icon={<Hand className="w-4 h-4 sm:w-5 sm:h-5" />}
          />
          <ToolButton
            active={activeTool === 'plow'}
            label="Plow"
            activeClass="bg-[#edd7c1] border-[#b0703a] text-[#593314]"
            onClick={() => onSelectTool('plow')}
            icon={<Shovel className="w-4 h-4 sm:w-5 sm:h-5" />}
          />
          <ToolButton
            active={activeTool === 'plant'}
            label="Plant"
            activeClass="bg-[#dcf0cf] border-[#4c963e] text-[#224d1d]"
            onClick={() => onSelectTool('plant')}
            icon={<Sprout className="w-4 h-4 sm:w-5 sm:h-5" />}
          />
          <ToolButton
            active={activeTool === 'water'}
            label="Water"
            activeClass="bg-[#d6edf9] border-[#3190c4] text-[#144766]"
            onClick={() => onSelectTool('water')}
            icon={<Droplets className="w-4 h-4 sm:w-5 sm:h-5" />}
          />
          <ToolButton
            active={activeTool === 'compost'}
            label="Compost"
            badge={compostCount > 0 ? String(compostCount) : undefined}
            activeClass="bg-[#ebe0ce] border-[#8c5a2b] text-[#4d2f14]"
            onClick={() => onSelectTool('compost')}
            icon={<Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />}
          />

          <div className="mx-0.5 h-8 w-px bg-[#dfd1b7] shrink-0" aria-hidden="true" />

          <DockActionButton
            label="Shop"
            onClick={() => onOpenModal('shop')}
            icon={<Store className="w-4 h-4 sm:w-5 sm:h-5 text-[#a96126]" />}
          />
          <DockActionButton
            label="Barn"
            onClick={() => onOpenModal('barn')}
            icon={<Warehouse className="w-4 h-4 sm:w-5 sm:h-5 text-[#b13a2f]" />}
          />
          <DockActionButton
            label="Orders"
            badge={ordersBadge > 0 ? String(ordersBadge) : undefined}
            onClick={() => onOpenModal('orders')}
            icon={<ClipboardList className="w-4 h-4 sm:w-5 sm:h-5 text-[#9e6416]" />}
          />
          <DockActionButton
            label="Stall"
            badge={stallBadge > 0 ? '$' : undefined}
            onClick={() => onOpenModal('stall')}
            icon={<ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-[#c06d1d]" />}
          />
          <DockActionButton
            label="Friends"
            onClick={() => onOpenModal('friends')}
            icon={<Users className="w-4 h-4 sm:w-5 sm:h-5 text-[#306d8c]" />}
          />
        </nav>
      )}
    </div>
  );
}

function ToolButton({
  active,
  label,
  badge,
  activeClass,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  badge?: string;
  activeClass: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex min-h-[48px] min-w-[54px] sm:min-w-[66px] flex-col items-center justify-center gap-0.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-all duration-150 cursor-pointer shrink-0 active:scale-[0.96] ${
        active
          ? activeClass
          : 'border-transparent bg-transparent text-[#584432] hover:bg-[#f2e8d4]'
      }`}
    >
      {icon}
      <span className="whitespace-nowrap">{label}</span>
      {badge && (
        <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#cf8915] px-1 text-[10px] font-bold text-white font-mono-nums shadow-sm">
          {badge}
        </span>
      )}
    </button>
  );
}

function DockActionButton({
  label,
  badge,
  icon,
  onClick,
}: {
  label: string;
  badge?: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex min-h-[48px] min-w-[52px] sm:min-w-[62px] flex-col items-center justify-center gap-0.5 rounded-xl border border-transparent px-2.5 py-1.5 text-[11px] font-semibold text-[#584432] transition-all duration-150 hover:bg-[#f2e8d4] active:scale-[0.96] cursor-pointer shrink-0"
    >
      {icon}
      <span className="whitespace-nowrap">{label}</span>
      {badge && (
        <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#cf8915] px-1 text-[10px] font-bold text-white font-mono-nums shadow-sm">
          {badge}
        </span>
      )}
    </button>
  );
}
