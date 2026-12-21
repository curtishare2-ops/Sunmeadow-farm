import { GoogleGIcon, SunmeadowLogo } from './CropIcons';

interface WelcomeOverlayProps {
  loading: boolean;
  error: string | null;
  onGoogleSignIn: () => void;
  onPlayGuest: () => void;
}

export function WelcomeOverlay({
  loading,
  error,
  onGoogleSignIn,
  onPlayGuest,
}: WelcomeOverlayProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-end sm:justify-center p-4 pb-8 sm:p-6">
      <div
        className="pointer-events-auto w-full max-w-[380px] rounded-2xl border border-[#d7c6a5] bg-[#fffaf0]/95 px-6 py-7 shadow-[0_18px_48px_rgba(44,34,18,0.22)] text-center animate-modal-pop"
      >
        <div className="mb-3">
          <SunmeadowLogo />
        </div>

        <p className="text-[14px] leading-relaxed text-[#64523f] mb-6 max-w-[290px] mx-auto">
          Plow sunlit plots, grow crops in real time, and share your friend code across farms.
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-[#e3a39b] bg-[#fdf0ee] px-3.5 py-2.5 text-left text-[13px] text-[#8d2c23]">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onGoogleSignIn}
            disabled={loading}
            className="min-h-[46px] w-full flex items-center justify-center gap-3 rounded-xl bg-[#2f6f3c] px-4 py-3 text-[15px] font-semibold text-[#fffdf7] shadow-[0_4px_12px_rgba(32,78,42,0.28)] transition-all duration-150 hover:bg-[#275e32] active:scale-[0.985] disabled:opacity-60 cursor-pointer"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white shrink-0">
              <GoogleGIcon className="w-4 h-4" />
            </span>
            <span className="whitespace-nowrap">
              {loading ? 'Signing in...' : 'Sign in with Google'}
            </span>
          </button>

          <button
            type="button"
            onClick={onPlayGuest}
            disabled={loading}
            className="min-h-[44px] w-full flex items-center justify-center rounded-xl border border-[#ccb893] bg-[#f5ecd9] px-4 py-2.5 text-[14px] font-semibold text-[#4a3726] transition-all duration-150 hover:bg-[#ece0c7] active:scale-[0.985] disabled:opacity-60 cursor-pointer"
          >
            Play as Guest
          </button>
        </div>

        <p className="mt-4 text-[12px] text-[#7f6d59]">
          Guest saves stay on this device · Google syncs to cloud
        </p>
      </div>

      <p className="mt-3 text-[12px] font-medium text-[#2d2318] bg-[#fffaf0]/90 px-3.5 py-1.5 rounded-lg border border-[#d9c9aa]/80 shadow-sm">
        Drag to pan · Scroll or pinch to zoom · Right-drag to rotate
      </p>
    </div>
  );
}
