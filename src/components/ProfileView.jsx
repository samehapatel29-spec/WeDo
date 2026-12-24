import React, { useState } from 'react';
import { LogOut, Check } from 'lucide-react';
import { Avatar } from './Avatar.jsx';
import { EMOJI_CHOICES, THEME_LIST } from '../utils.js';

export function ProfileView({ user, groups, tasks, onSaveProfile, onLogout }) {
  const [name, setName] = useState(user?.name || '');
  const [handle, setHandle] = useState(user?.handle || '');
  const [avatarEmoji, setAvatarEmoji] = useState(user?.avatarEmoji || '✨');
  const [colorTheme, setColorTheme] = useState(user?.colorTheme || 'matcha');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const completedTotal = tasks.filter((t) => t.completed && t.completedBy === user.id).length;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSaveProfile({ name: name.trim(), handle: handle.trim(), avatarEmoji, colorTheme });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-up max-w-xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18181B]">
          Your vibe
        </h1>
        <p className="text-sm text-[#71717A] mt-0.5">
          Customize how you show up across all your groups.
        </p>
      </div>

      {/* Preview card */}
      <div className="rounded-3xl bg-white border border-[#ECE8E0] p-5 flex items-center gap-4 card-shadow">
        <Avatar user={{ name, avatarEmoji, colorTheme }} size="xl" />
        <div className="min-w-0 flex-1">
          <div className="font-display text-xl font-extrabold text-[#18181B] truncate">
            {name || 'Your Name'}
          </div>
          <div className="text-sm text-[#71717A]">@{handle || 'you'}</div>
          <div className="mt-2 flex items-center gap-3 text-xs font-semibold text-[#52525B]">
            <span>{groups.length} groups</span>
            <span>·</span>
            <span>{completedTotal} tasks done</span>
          </div>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white border border-[#ECE8E0] p-5 sm:p-6 space-y-4 card-shadow"
      >
        {error && (
          <div className="px-3.5 py-2.5 rounded-2xl bg-[#FFE5E1] text-[#B73222] text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
              Display name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-sm font-semibold text-[#18181B] bg-[#FAF8F5] border border-[#EAE5DC] focus:border-[#18181B] rounded-2xl px-4 py-2.5 outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
              Handle
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#A1A1AA]">
                @
              </span>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                className="w-full text-sm font-semibold text-[#18181B] bg-[#FAF8F5] border border-[#EAE5DC] focus:border-[#18181B] rounded-2xl pl-8 pr-4 py-2.5 outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
            Avatar color
          </label>
          <div className="grid grid-cols-6 gap-2">
            {THEME_LIST.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setColorTheme(t.key)}
                className={`h-10 rounded-xl border-2 transition-all cursor-pointer ${
                  colorTheme === t.key ? 'border-[#18181B] scale-105' : 'border-transparent hover:scale-105'
                }`}
                style={{ backgroundColor: t.bg }}
              >
                <span className="block w-3 h-3 rounded-full mx-auto" style={{ backgroundColor: t.dot }} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
            Avatar emoji
          </label>
          <div className="grid grid-cols-8 gap-1.5">
            {EMOJI_CHOICES.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setAvatarEmoji(em)}
                className={`h-9 rounded-xl text-lg flex items-center justify-center transition-all cursor-pointer ${
                  avatarEmoji === em ? 'bg-[#18181B] scale-105' : 'bg-[#FAF8F5] hover:bg-[#EFECE6]'
                }`}
              >
                {em}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#FFE5E1] hover:bg-[#FFD3CC] text-[#B73222] text-xs font-bold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-2xl bg-[#18181B] hover:bg-[#2C2C32] text-white text-sm font-bold disabled:opacity-60 cursor-pointer"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4 text-[#B8F2D0]" />
                Saved!
              </>
            ) : saving ? (
              'Saving...'
            ) : (
              'Save profile'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
