import { FloatingFeedback } from '../game/types';

export function FloatingFeedbackLayer({ items }: { items: FloatingFeedback[] }) {
  if (items.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {items.map((item) => {
        const toneClass =
          item.color === 'gold'
            ? 'text-[#6e4900] bg-[#ffefb8]/95 border-[#e2b03a]'
            : item.color === 'xp'
              ? 'text-[#1c4b23] bg-[#e1f5d8]/95 border-[#62a84e]'
              : item.color === 'water'
                ? 'text-[#124663] bg-[#dbf2fd]/95 border-[#56b5e3]'
                : item.color === 'unlock'
                  ? 'text-[#5b3d07] bg-[#fff2c2]/95 border-[#d9a226]'
                  : 'text-[#3a2a1d] bg-[#fff9ec]/95 border-[#d6c3a1]';

        return (
          <div
            key={item.id}
            className={`absolute flex flex-col items-center rounded-lg border px-2.5 py-1 text-[13px] font-bold shadow-md whitespace-nowrap animate-float-feedback font-mono-nums ${toneClass}`}
            style={{
              left: `${item.screenX}px`,
              top: `${item.screenY}px`,
            }}
          >
            <span>{item.text}</span>
            {item.subtext && (
              <span className="text-[11px] font-semibold opacity-90">{item.subtext}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
