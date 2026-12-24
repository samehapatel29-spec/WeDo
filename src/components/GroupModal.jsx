import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { EMOJI_CHOICES, GROUP_CATEGORIES, THEME_LIST, getTheme } from '../utils.js';

export function GroupModal({ open, group, onClose, onSave }) {
  const isEditing = Boolean(group?.id);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Friends');
  const [emoji, setEmoji] = useState('🪩');
  const [theme, setTheme] = useState('lavender');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setSaving(false);
    if (group?.id) {
      setName(group.name || '');
      setDescription(group.description || '');
      setCategory(group.category || 'Friends');
      setEmoji(group.emoji || '✨');
      setTheme(group.theme || 'lavender');
    } else {
      setName('');
      setDescription('');
      setCategory('Friends');
      setEmoji('🪩');
      setTheme('lavender');
    }
  }, [open, group]);

  if (!open) return null;

  const activeTheme = getTheme(theme);

  async function handleSubmit(e) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Give your squad a name (at least 2 chars).');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        id: group?.id,
        name: name.trim(),
        description: description.trim(),
        category,
        emoji,
        theme,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save group.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#18181B]/35 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full sm:max-w-[460px] bg-white rounded-t-[28px] sm:rounded-[28px] border border-[#EAE5DC] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-[#F2EFE9]">
          <h2 className="font-display text-lg font-bold text-[#18181B]">
            {isEditing ? 'Group settings' : 'Start a new group'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-[#F4F1EC] flex items-center justify-center text-[#71717A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-4 space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 rounded-2xl bg-[#FFE5E1] text-[#B73222] text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Live preview pill */}
          <div
            className="flex items-center gap-3 p-3.5 rounded-2xl border transition-colors"
            style={{
              backgroundColor: activeTheme.soft,
              borderColor: activeTheme.border,
            }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
              style={{ backgroundColor: activeTheme.bg }}
            >
              {emoji}
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-[#18181B] truncate">
                {name.trim() || 'Your group name'}
              </div>
              <div
                className="text-xs font-semibold mt-0.5"
                style={{ color: activeTheme.text }}
              >
                {category}
              </div>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
              Group name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Apt 4B, Tokyo Trip, Fam Squad..."
              maxLength={48}
              autoFocus
              className="w-full text-sm font-semibold text-[#18181B] bg-[#FAF8F5] border border-[#EAE5DC] focus:border-[#18181B] rounded-2xl px-4 py-2.5 outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
              Short vibe / note
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What’s this group for?"
              maxLength={180}
              className="w-full text-sm text-[#3F3F46] bg-[#FAF8F5] border border-[#EAE5DC] focus:border-[#18181B] rounded-2xl px-4 py-2.5 outline-none"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
              Vibe / Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {GROUP_CATEGORIES.map((c) => {
                const selected = category === c.label;
                return (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => {
                      setCategory(c.label);
                      if (!isEditing) setEmoji(c.emoji);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#18181B] text-white border-[#18181B]'
                        : 'bg-[#FAF8F5] text-[#52525B] border-[#E7E2D9] hover:border-[#CFC9BE]'
                    }`}
                  >
                    {c.emoji} {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color theme */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
              Color theme
            </label>
            <div className="grid grid-cols-6 gap-2">
              {THEME_LIST.map((t) => {
                const selected = theme === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTheme(t.key)}
                    title={t.label}
                    className={`h-9 rounded-xl border-2 transition-all cursor-pointer ${
                      selected ? 'scale-105 border-[#18181B]' : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: t.bg }}
                  >
                    <span
                      className="block w-3 h-3 rounded-full mx-auto"
                      style={{ backgroundColor: t.dot }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Emoji */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
              Icon
            </label>
            <div className="grid grid-cols-8 gap-1.5">
              {EMOJI_CHOICES.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  className={`h-9 rounded-xl text-lg flex items-center justify-center transition-all cursor-pointer ${
                    emoji === em
                      ? 'bg-[#18181B] scale-105 shadow-sm'
                      : 'bg-[#FAF8F5] hover:bg-[#EFECE6]'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 pb-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 rounded-2xl text-sm font-semibold text-[#52525B] bg-[#F4F1EC] hover:bg-[#E7E2D9] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-2xl text-sm font-bold text-white bg-[#18181B] hover:bg-[#2A2A2F] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : isEditing ? 'Save changes' : 'Create group ✨'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
