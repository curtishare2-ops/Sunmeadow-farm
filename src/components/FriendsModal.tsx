import { Check, Copy, Home, Search, Sparkles, Trash2, UserPlus, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { FriendCodeCard, PlayerProfile, ProfileFriend } from '../game/types';

export interface FriendListItem extends ProfileFriend {
  summary?: string;
  isMock?: boolean;
}

interface FriendsModalProps {
  profile: PlayerProfile;
  isGuest: boolean;
  friends: FriendListItem[];
  onCopyFriendCode: () => void;
  onLookupFriend: (code: string) => Promise<FriendCodeCard | null>;
  onAddFriend: (card: FriendCodeCard) => Promise<void>;
  onRemoveFriend: (friendUid: string) => Promise<void>;
  onVisitFriend: (friendUid: string, isMock?: boolean) => void;
  onRequestGoogleSignIn: () => void;
  onClose: () => void;
}

export function FriendsModal({
  profile,
  isGuest,
  friends,
  onCopyFriendCode,
  onLookupFriend,
  onAddFriend,
  onRemoveFriend,
  onVisitFriend,
  onRequestGoogleSignIn,
  onClose,
}: FriendsModalProps) {
  const [codeInput, setCodeInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [foundCard, setFoundCard] = useState<FriendCodeCard | null>(null);

  const handleCopy = () => {
    onCopyFriendCode();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    setError(null);
    setFoundCard(null);
    if (cleaned.length !== 6) {
      setError('Enter a 6-character alphanumeric friend code.');
      return;
    }
    if (cleaned === profile.friendCode) {
      setError('That is your own friend code.');
      return;
    }
    setBusy(true);
    try {
      const card = await onLookupFriend(cleaned);
      if (!card) {
        setError(`No farm found for code "${cleaned}".`);
      } else {
        setFoundCard(card);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to look up friend code.');
    } finally {
      setBusy(false);
    }
  };

  const handleAdd = async (card: FriendCodeCard) => {
    setBusy(true);
    setError(null);
    try {
      await onAddFriend(card);
      setFoundCard(null);
      setCodeInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add friend.');
    } finally {
      setBusy(false);
    }
  };

  const alreadyAdded = foundCard
    ? friends.some((f) => f.uid === foundCard.ownerId)
    : false;
  const recentHelpers = profile.recentHelpers ?? [];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#281f14]/45 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Friends"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[500px] max-h-[86vh] flex flex-col rounded-2xl border border-[#cfb994] bg-[#fffaf0] shadow-[0_24px_64px_rgba(32,24,14,0.34)] overflow-hidden animate-modal-pop"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5d8bf] px-5 py-4">
          <div>
            <h2 className="font-display text-[22px] font-bold text-[#3a2819] leading-tight">
              Friends &amp; Neighbors
            </h2>
            <p className="text-[12px] text-[#786552] mt-0.5">
              Visit farms to water crops, feed animals, and shop market stalls
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close friends"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6a5642] transition-colors hover:bg-[#efe3cb] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          {/* Your Friend Code */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#dfcfaf] bg-[#f7eed9] px-4 py-3">
            <div>
              <div className="text-[11px] font-semibold text-[#78644e]">Your Friend Code</div>
              <div className="font-mono-nums text-[20px] font-bold tracking-[0.14em] text-[#3a2819]">
                {profile.friendCode}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#3f8548] px-3.5 py-2 text-[12px] font-bold text-white transition-colors hover:bg-[#336f3b] cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>

          {isGuest ? (
            <div className="rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] p-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
              <p className="text-[12px] text-[#5e4b38]">
                Playing offline with 2 sample neighbor farms below. Sign in with Google to add real friends!
              </p>
              <button
                type="button"
                onClick={onRequestGoogleSignIn}
                className="min-h-[36px] rounded-lg bg-[#2f6f3c] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#275e32] cursor-pointer whitespace-nowrap shrink-0"
              >
                Sign in
              </button>
            </div>
          ) : (
            <form onSubmit={handleSearch} className="space-y-2.5">
              <label htmlFor="friend-code-input" className="block text-[12px] font-semibold text-[#5a4633]">
                Add Friend by 6-Character Code
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="friend-code-input"
                  type="text"
                  maxLength={6}
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                  placeholder="A1B2C3"
                  className="min-h-[42px] flex-1 rounded-xl border border-[#cbb794] bg-white px-3.5 py-2 font-mono-nums text-[15px] font-bold tracking-[0.14em] text-[#3a2819] placeholder:text-[#b4a48a] focus:border-[#3f8548] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy || codeInput.trim().length !== 6}
                  className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#2f6f3c] px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-[#275e32] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                >
                  <Search className="w-4 h-4" />
                  <span>Lookup</span>
                </button>
              </div>
              {error && (
                <p className="text-[12px] font-medium text-[#9e3124]">{error}</p>
              )}
            </form>
          )}

          {/* Lookup Result */}
          {foundCard && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#8ab87e] bg-[#edf7e8] p-3.5">
              <div>
                <div className="text-[14px] font-bold text-[#284c23]">{foundCard.displayName}</div>
                <div className="text-[12px] text-[#4b6f45] font-mono-nums">
                  Lv.{foundCard.level} · {foundCard.unlockedPlots} plots · {foundCard.readyCrops} ready
                </div>
              </div>
              <button
                type="button"
                disabled={busy || alreadyAdded}
                onClick={() => handleAdd(foundCard)}
                className="flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2f6f3c] px-3 py-1.5 text-[12px] font-bold text-white disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{alreadyAdded ? 'Added' : 'Add Friend'}</span>
              </button>
            </div>
          )}

          {/* Neighbors List */}
          <div>
            <h3 className="text-[12px] font-semibold text-[#6e5a46] mb-2">
              Neighbors ({friends.length})
            </h3>
            {friends.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#d8c8aa] bg-[#fcf6e8] px-4 py-6 text-center text-[13px] text-[#7c6a56]">
                No friends added yet. Enter a Friend Code above to visit neighbor farms!
              </div>
            ) : (
              <div className="space-y-2">
                {friends.map((friend) => (
                  <div
                    key={friend.uid}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#e2d4ba] bg-[#fdf6e6] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-bold text-[#3a2819] truncate">
                          {friend.displayName}
                        </span>
                        <span className="text-[11px] font-bold text-[#5e7a34] font-mono-nums shrink-0">
                          Lv.{friend.level}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#786552] font-mono-nums truncate mt-0.5">
                        {friend.summary ?? `Code ${friend.friendCode}`}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onVisitFriend(friend.uid, friend.isMock)}
                        className="flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#3f8548] px-3 py-1.5 text-[12px] font-bold text-white hover:bg-[#336f3b] cursor-pointer whitespace-nowrap"
                      >
                        <Home className="w-3.5 h-3.5" />
                        <span>Visit Farm</span>
                      </button>
                      {!friend.isMock && (
                        <button
                          type="button"
                          onClick={() => onRemoveFriend(friend.uid)}
                          aria-label={`Remove ${friend.displayName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8c6b53] hover:bg-[#f2ded9] hover:text-[#9c3224] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Helpers / Sales Activity */}
          {recentHelpers.length > 0 && (
            <div>
              <h3 className="flex items-center gap-1.5 text-[12px] font-semibold text-[#6e5a46] mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#cf9019]" />
                <span>Recent Helpers</span>
              </h3>
              <div className="space-y-1.5 max-h-[120px] overflow-y-auto">
                {recentHelpers
                  .slice()
                  .reverse()
                  .slice(0, 5)
                  .map((h, idx) => (
                    <div
                      key={`${h.uid}_${h.at}_${idx}`}
                      className="rounded-lg border border-[#e7dac2] bg-[#faf3e4] px-3 py-1.5 text-[12px] text-[#4a3623]"
                    >
                      <strong>{h.displayName}</strong>{' '}
                      {h.action === 'water'
                        ? 'watered your crop'
                        : h.action === 'feed'
                          ? 'fed your animal'
                          : `bought ${h.detail ?? 'an item'}`}
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
