import { useState, type FormEvent } from 'react';
import { GoogleGIcon, SunmeadowLogo } from './CropIcons';

interface WelcomeOverlayProps {
  loading: boolean;
  error: string | null;
  onGoogleSignIn: () => void;
  onEmailSignIn: (email: string, password: string) => void;
  onEmailSignUp: (email: string, password: string, displayName?: string) => void;
  onPlayGuest: () => void;
  onClearError?: () => void;
}

export function WelcomeOverlay({
  loading,
  error,
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onPlayGuest,
  onClearError,
}: WelcomeOverlayProps) {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const visibleError = localError ?? error;

  const handleSwitchMode = (next: 'signin' | 'signup') => {
    setAuthMode(next);
    setLocalError(null);
    onClearError?.();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError?.();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (authMode === 'signin') {
      onEmailSignIn(trimmedEmail, password);
    } else {
      onEmailSignUp(trimmedEmail, password, displayName.trim() || undefined);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center p-3 sm:p-6">
      <div className="pointer-events-auto w-full max-w-[390px] max-h-[88vh] overflow-y-auto rounded-2xl border border-[#d7c6a5] bg-[#fffaf0]/95 px-5 sm:px-6 py-5 sm:py-6 shadow-[0_18px_48px_rgba(44,34,18,0.22)] text-center animate-modal-pop">
        <div className="mb-2">
          <SunmeadowLogo />
        </div>

        <p className="text-[13px] leading-snug text-[#64523f] mb-4 max-w-[290px] mx-auto">
          Plow sunlit plots, raise animals, and sync your farm across devices.
        </p>

        {visibleError && (
          <div className="mb-3 rounded-xl border border-[#e3a39b] bg-[#fdf0ee] px-3 py-2 text-left text-[12px] leading-snug text-[#8d2c23]">
            {visibleError}
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setLocalError(null);
            onGoogleSignIn();
          }}
          disabled={loading}
          className="min-h-[44px] w-full flex items-center justify-center gap-3 rounded-xl bg-[#2f6f3c] px-4 py-2.5 text-[14px] font-semibold text-[#fffdf7] shadow-[0_4px_12px_rgba(32,78,42,0.28)] transition-all duration-150 hover:bg-[#275e32] active:scale-[0.985] disabled:opacity-60 cursor-pointer"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white shrink-0">
            <GoogleGIcon className="w-4 h-4" />
          </span>
          <span className="whitespace-nowrap">
            {loading ? 'Signing in...' : 'Sign in with Google'}
          </span>
        </button>

        {/* Divider */}
        <div className="my-3.5 flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#907b62]">
          <div className="h-px flex-1 bg-[#e1d2b6]" />
          <span>or with email</span>
          <div className="h-px flex-1 bg-[#e1d2b6]" />
        </div>

        {/* Sign In / Create Account Toggle */}
        <div className="mb-2.5 grid grid-cols-2 gap-1 rounded-xl bg-[#efe5d0] p-1">
          <button
            type="button"
            onClick={() => handleSwitchMode('signin')}
            disabled={loading}
            className={`min-h-[34px] rounded-lg px-2 py-1 text-[12px] font-bold transition-colors cursor-pointer ${
              authMode === 'signin'
                ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                : 'text-[#6c5945] hover:text-[#3a2819]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('signup')}
            disabled={loading}
            className={`min-h-[34px] rounded-lg px-2 py-1 text-[12px] font-bold transition-colors cursor-pointer ${
              authMode === 'signup'
                ? 'bg-[#fffcf4] text-[#3a2819] shadow-sm'
                : 'text-[#6c5945] hover:text-[#3a2819]'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 text-left">
          {authMode === 'signup' && (
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Farmer name (optional)"
              autoComplete="name"
              disabled={loading}
              maxLength={64}
              className="min-h-[40px] w-full rounded-xl border border-[#d6c3a1] bg-[#fffdf7] px-3 py-2 text-[13px] text-[#3a2819] placeholder:text-[#9c876e] focus:border-[#2f6f3c] focus:outline-none disabled:opacity-60"
            />
          )}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            autoComplete="email"
            disabled={loading}
            className="min-h-[40px] w-full rounded-xl border border-[#d6c3a1] bg-[#fffdf7] px-3 py-2 text-[13px] text-[#3a2819] placeholder:text-[#9c876e] focus:border-[#2f6f3c] focus:outline-none disabled:opacity-60"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (6+ characters)"
            autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
            disabled={loading}
            className="min-h-[40px] w-full rounded-xl border border-[#d6c3a1] bg-[#fffdf7] px-3 py-2 text-[13px] text-[#3a2819] placeholder:text-[#9c876e] focus:border-[#2f6f3c] focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading}
            className="mt-0.5 min-h-[42px] w-full rounded-xl border border-[#4c6f3e] bg-[#4f7f45] px-4 py-2 text-[13px] font-bold text-[#fffdf7] transition-colors hover:bg-[#416c39] active:scale-[0.985] disabled:opacity-60 cursor-pointer"
          >
            {loading
              ? authMode === 'signin'
                ? 'Signing in...'
                : 'Creating account...'
              : authMode === 'signin'
                ? 'Sign In with Email'
                : 'Create Farm Account'}
          </button>
        </form>

        <button
          type="button"
          onClick={onPlayGuest}
          disabled={loading}
          className="mt-2.5 min-h-[42px] w-full flex items-center justify-center rounded-xl border border-[#ccb893] bg-[#f5ecd9] px-4 py-2 text-[13px] font-semibold text-[#4a3726] transition-all duration-150 hover:bg-[#ece0c7] active:scale-[0.985] disabled:opacity-60 cursor-pointer"
        >
          Play as Guest
        </button>

        <p className="mt-3 text-[11px] text-[#7f6d59]">
          Guest saves stay on this device · Accounts sync to cloud
        </p>
      </div>

      <p className="hidden sm:block mt-3 text-[12px] font-medium text-[#2d2318] bg-[#fffaf0]/90 px-3.5 py-1.5 rounded-lg border border-[#d9c9aa]/80 shadow-sm">
        Drag to pan · Scroll or pinch to zoom · Right-drag to rotate
      </p>
    </div>
  );
}
