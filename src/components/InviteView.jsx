import React from 'react';
import { ArrowRight, Users, AlertCircle } from 'lucide-react';
import { Logo } from './Logo.jsx';
import { AvatarStack } from './Avatar.jsx';
import { getTheme } from '../utils.js';

export function InviteView({ invite, error, loading, joining, isLoggedIn, onJoin, onAuthFirst, onGoHome }) {
  const theme = getTheme(invite?.theme);

  return (
    <div className="min-h-screen bg-warm-dots flex flex-col items-center justify-center p-4">
      <div className="mb-6">
        <Logo size="md" />
      </div>

      <div className="w-full max-w-md rounded-[30px] bg-white border border-[#E8E3DA] p-7 shadow-xl shadow-[#18181B]/[0.05] text-center animate-modal-in">
        {loading ? (
          <div className="py-10 text-sm font-medium text-[#71717A]">Loading invite...</div>
        ) : error ? (
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFE5E1] text-[#B73222] mx-auto flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[#18181B]">
                Invite unavailable
              </h1>
              <p className="text-sm text-[#71717A] mt-1">{error}</p>
            </div>
            <button
              type="button"
              onClick={onGoHome}
              className="px-6 py-2.5 rounded-full bg-[#18181B] text-white text-sm font-bold cursor-pointer"
            >
              Go to WeDo
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div
              className="w-20 h-20 rounded-[26px] mx-auto flex items-center justify-center text-4xl shadow-xs"
              style={{ backgroundColor: theme.bg }}
            >
              {invite.emoji}
            </div>

            <div>
              <span
                className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-2"
                style={{ backgroundColor: theme.bg, color: theme.text }}
              >
                You’re invited · {invite.category}
              </span>
              <h1 className="font-display text-2xl font-extrabold text-[#18181B]">
                Join {invite.name}
              </h1>
              {invite.description && (
                <p className="text-sm text-[#71717A] mt-1.5">{invite.description}</p>
              )}
            </div>

            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#FAF8F5] border border-[#ECE8E0]">
              <AvatarStack members={invite.previewMembers} max={5} size="xs" />
              <span className="text-xs font-bold text-[#3F3F46] inline-flex items-center gap-1">
                <Users className="w-3 h-3 text-[#8A8A93]" />
                {invite.memberCount} {invite.memberCount === 1 ? 'member' : 'members'}
              </span>
            </div>

            <div className="space-y-2 pt-1">
              {isLoggedIn ? (
                <button
                  type="button"
                  onClick={onJoin}
                  disabled={joining}
                  className="w-full py-3 rounded-2xl bg-[#18181B] hover:bg-[#2C2C32] text-white text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {joining ? 'Joining...' : `Join ${invite.name} ✨`}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onAuthFirst}
                  className="w-full py-3 rounded-2xl bg-[#18181B] hover:bg-[#2C2C32] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  Sign up or log in to join
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onGoHome}
                className="w-full py-2.5 rounded-2xl text-xs font-bold text-[#71717A] hover:text-[#18181B] cursor-pointer"
              >
                Maybe later
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
