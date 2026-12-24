import React, { useState } from 'react';
import { ArrowRight, Sparkles, Check, Users, Zap } from 'lucide-react';
import { Logo } from './Logo.jsx';
import { EMOJI_CHOICES, THEME_LIST } from '../utils.js';

export function AuthView({ onLogin, onSignup, onDemoLogin, invitePreview }) {
  const [mode, setMode] = useState(invitePreview ? 'signup' : 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarEmoji, setAvatarEmoji] = useState('🌸');
  const [colorTheme, setColorTheme] = useState('lavender');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'signup') {
        await onSignup({ name, email, password, avatarEmoji, colorTheme });
      } else {
        await onLogin({ email, password });
      }
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDemo() {
    setError('');
    setBusy(true);
    try {
      await onDemoLogin();
    } catch (err) {
      setError(err.message || 'Could not sign into demo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-warm-dots flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left playful hero column */}
        <div className="lg:col-span-6 space-y-6 animate-fade-up">
          <Logo size="lg" showTag />

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFEAFF] text-[#4E32AD] text-xs font-bold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              social to-dos, zero corporate energy
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#18181B] leading-[1.06] tracking-tight">
              To-do lists that feel like a group chat.
            </h1>
            <p className="mt-4 text-[15px] sm:text-base text-[#52525B] leading-relaxed max-w-md">
              Organize groceries with roommates, plan trips with friends, or track cute date ideas — all updating in real time.
            </p>
          </div>

          {/* Interactive-looking preview stack */}
          <div className="hidden sm:block space-y-2.5 max-w-md pt-2">
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#ECE8E0] card-shadow -rotate-[0.8deg]">
              <div className="w-5 h-5 rounded-full bg-[#2F7A59] text-white flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold line-through text-[#9A9A9F] truncate">
                  Water the monstera & pothos
                </p>
                <p className="text-[11px] text-[#2F7A59] font-semibold">🏠 Apt 4B · done by Chloe 🍵</p>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#EFEAFF] text-[#4E32AD] font-bold">
                👏 2
              </span>
            </div>

            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#ECE8E0] card-shadow rotate-[0.9deg] ml-5">
              <div className="w-5 h-5 rounded-full border-2 border-[#CFC9BE] shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#18181B] truncate">
                  Book Sunday brunch table for 4
                </p>
                <p className="text-[11px] text-[#71717A] font-medium">🪩 Sunday Crew · Today · 8pm</p>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FFE5E1] text-[#B73222] font-bold">
                Urgent
              </span>
            </div>

            <div className="flex items-center gap-4 pt-2 text-xs font-semibold text-[#71717A]">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#D85A33]" /> Real-time sync
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#6847D9]" /> Shareable invite links
              </span>
            </div>
          </div>
        </div>

        {/* Right auth card */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto animate-fade-up">
          {invitePreview && (
            <div className="mb-3 p-3.5 rounded-2xl bg-[#E6F3EB] border border-[#CBE5D5] flex items-center gap-3">
              <span className="text-2xl">{invitePreview.emoji}</span>
              <div className="text-xs text-[#225941] font-semibold">
                Sign up or log in to join <span className="font-extrabold">{invitePreview.name}</span>!
              </div>
            </div>
          )}

          <div className="rounded-[30px] bg-white border border-[#E8E3DA] p-6 sm:p-7 shadow-xl shadow-[#18181B]/[0.04]">
            {/* Mode switch */}
            <div className="grid grid-cols-2 p-1 rounded-full bg-[#F4F1EC] mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  mode === 'login' ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#71717A]'
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  mode === 'signup' ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#71717A]'
                }`}
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <div className="px-3.5 py-2.5 rounded-2xl bg-[#FFE5E1] text-[#B73222] text-xs font-semibold">
                  {error}
                </div>
              )}

              {mode === 'signup' && (
                <>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1">
                      Your name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Maya Lin"
                      required
                      className="w-full text-sm font-medium bg-[#FAF8F5] border border-[#EAE5DC] focus:border-[#18181B] focus:bg-white rounded-2xl px-4 py-2.5 outline-none transition-colors"
                    />
                  </div>

                  {/* Quick vibe picker */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93]">
                      Pick your avatar
                    </label>
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                      {EMOJI_CHOICES.slice(0, 10).map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setAvatarEmoji(em)}
                          className={`w-9 h-9 shrink-0 rounded-xl text-lg flex items-center justify-center transition-all cursor-pointer ${
                            avatarEmoji === em ? 'bg-[#18181B] scale-105' : 'bg-[#FAF8F5] hover:bg-[#EFECE6]'
                          }`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-6 gap-1.5 pt-0.5">
                      {THEME_LIST.map((t) => (
                        <button
                          key={t.key}
                          type="button"
                          onClick={() => setColorTheme(t.key)}
                          className={`h-6 rounded-lg border-2 cursor-pointer transition-all ${
                            colorTheme === t.key ? 'border-[#18181B]' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: t.bg }}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full text-sm font-medium bg-[#FAF8F5] border border-[#EAE5DC] focus:border-[#18181B] focus:bg-white rounded-2xl px-4 py-2.5 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                  required
                  minLength={6}
                  className="w-full text-sm font-medium bg-[#FAF8F5] border border-[#EAE5DC] focus:border-[#18181B] focus:bg-white rounded-2xl px-4 py-2.5 outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full mt-1 py-3 rounded-2xl bg-[#18181B] hover:bg-[#2C2C32] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                {busy
                  ? 'Just a sec...'
                  : mode === 'signup'
                  ? 'Join WeDo'
                  : 'Log in'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Instant demo exploration */}
            <div className="mt-5 pt-4 border-t border-[#F2EFE9]">
              <button
                type="button"
                onClick={handleDemo}
                disabled={busy}
                className="w-full py-2.5 rounded-2xl bg-[#E6F3EB] hover:bg-[#D5ECDF] text-[#225941] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Try Demo Squad (Maya, Leo, Chloe & Sam)
              </button>
              <p className="mt-2 text-center text-[11px] text-[#8A8A93]">
                Or log in as <span className="font-mono text-[#52525B]">leo@wedo.app</span> /{' '}
                <span className="font-mono text-[#52525B]">demo1234</span> in another tab to test live sync!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
