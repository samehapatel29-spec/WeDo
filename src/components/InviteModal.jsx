import React, { useState } from 'react';
import { X, Copy, Check, RefreshCw, Share2, Link2, Shield } from 'lucide-react';
import { copyToClipboard, getTheme, inviteUrlForCode } from '../utils.js';

export function InviteModal({ open, group, onClose, onRegenerate, onToggleEnabled }) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!open || !group) return null;

  const url = inviteUrlForCode(group.inviteCode);
  const theme = getTheme(group.theme);
  const canManage = group.myRole === 'owner' || group.myRole === 'admin';

  async function handleCopy() {
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Join ${group.name} on WeDo`,
          text: `Come check stuff off together in ${group.name} ${group.emoji}`,
          url,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    handleCopy();
  }

  async function handleRegenerate() {
    setBusy(true);
    try {
      await onRegenerate(group.id);
    } finally {
      setBusy(false);
    }
  }

  async function handleToggle() {
    setBusy(true);
    try {
      await onToggleEnabled(group.id, !group.inviteEnabled);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#18181B]/35 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full sm:max-w-[440px] bg-white rounded-t-[28px] sm:rounded-[28px] border border-[#EAE5DC] shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl"
              style={{ backgroundColor: theme.bg }}
            >
              {group.emoji}
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#18181B]">
                Invite to {group.name}
              </h2>
              <p className="text-xs text-[#71717A]">
                Share this link — friends join in one tap
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-[#F4F1EC] flex items-center justify-center text-[#71717A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5">
          <div
            className={`flex items-center gap-2 p-2 pl-3.5 rounded-2xl border ${
              group.inviteEnabled
                ? 'bg-[#FAF8F5] border-[#E5E0D7]'
                : 'bg-[#F4F1EC] border-[#E5E0D7] opacity-60'
            }`}
          >
            <Link2 className="w-4 h-4 text-[#8A8A93] shrink-0" />
            <span className="text-xs font-mono text-[#3F3F46] truncate flex-1 select-all">
              {url}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!group.inviteEnabled}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                copied
                  ? 'bg-[#2F7A59] text-white'
                  : 'bg-[#18181B] text-white hover:bg-[#2E2E33] disabled:opacity-50'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          {!group.inviteEnabled && (
            <p className="mt-2 text-xs text-[#B73222] font-medium">
              This link is currently paused. Turn it back on to let new members join.
            </p>
          )}
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={handleShare}
            disabled={!group.inviteEnabled}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-[#F4F1EC] hover:bg-[#E7E2D9] text-[#18181B] text-xs font-bold disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share link
          </button>
          {canManage && (
            <button
              type="button"
              onClick={handleRegenerate}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-2xl bg-[#F4F1EC] hover:bg-[#E7E2D9] text-[#52525B] text-xs font-bold disabled:opacity-50 transition-colors cursor-pointer"
              title="Invalidates the old link and creates a fresh one"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
              Reset link
            </button>
          )}
        </div>

        {canManage && (
          <div className="mt-4 pt-4 border-t border-[#F2EFE9] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-[#52525B]">
              <Shield className="w-3.5 h-3.5 text-[#8A8A93]" />
              <span className="font-medium">Invite link active</span>
            </div>
            <button
              type="button"
              onClick={handleToggle}
              disabled={busy}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                group.inviteEnabled ? 'bg-[#2F7A59]' : 'bg-[#D4D0C8]'
              }`}
              aria-label="Toggle invite link"
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  group.inviteEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
