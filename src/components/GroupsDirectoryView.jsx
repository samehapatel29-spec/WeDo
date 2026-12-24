import React from 'react';
import { Plus, Link2, ArrowRight } from 'lucide-react';
import { AvatarStack } from './Avatar.jsx';
import { getTheme } from '../utils.js';

export function GroupsDirectoryView({ groups, onOpenGroup, onCreateGroup, onInviteGroup }) {
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18181B]">
            Your groups
          </h1>
          <p className="text-sm text-[#71717A] mt-0.5">
            Separate lists for every circle in your life.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateGroup}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#18181B] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          New
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D6D1C7] bg-white p-10 text-center">
          <div className="text-4xl mb-2">👯</div>
          <h3 className="font-display text-lg font-bold text-[#18181B]">No groups yet</h3>
          <p className="text-sm text-[#71717A] mt-1">
            Create one for roommates, friends, couples, or fam!
          </p>
          <button
            type="button"
            onClick={onCreateGroup}
            className="mt-4 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#18181B] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create group
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {groups.map((g) => {
            const theme = getTheme(g.theme);
            const total = g.stats?.totalTasks || 0;
            const done = g.stats?.completedTasks || 0;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;

            return (
              <div
                key={g.id}
                onClick={() => onOpenGroup(g.id)}
                className="rounded-3xl p-4 border cursor-pointer transition-all hover:-translate-y-0.5 card-shadow"
                style={{ backgroundColor: theme.soft, borderColor: theme.border }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                      style={{ backgroundColor: theme.bg }}
                    >
                      {g.emoji}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold text-[#18181B] truncate">
                        {g.name}
                      </h3>
                      <p className="text-xs font-semibold" style={{ color: theme.text }}>
                        {g.category} · {g.stats?.activeTasks || 0} active
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInviteGroup(g);
                    }}
                    className="p-2 rounded-xl bg-white/80 hover:bg-white text-[#52525B] cursor-pointer"
                  >
                    <Link2 className="w-4 h-4" />
                  </button>
                </div>

                {g.description && (
                  <p className="mt-2.5 text-xs text-[#52525B] line-clamp-2">{g.description}</p>
                )}

                <div className="mt-3.5 h-1.5 rounded-full bg-white/80 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: theme.accent }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <AvatarStack members={g.members} max={5} size="xs" />
                  <ArrowRight className="w-4 h-4" style={{ color: theme.text }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
