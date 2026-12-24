import React, { useState, useMemo } from 'react';
import { Avatar } from './Avatar.jsx';
import { getTheme, timeAgo } from '../utils.js';

export function GlobalActivityView({ activities, currentUserId, onOpenGroup }) {
  const [filter, setFilter] = useState('all'); // all | tasks | members

  const visible = useMemo(() => {
    return activities.filter((a) => {
      if (filter === 'tasks') return a.type.startsWith('task_');
      if (filter === 'members') {
        return (
          a.type.startsWith('member_') ||
          a.type === 'role_changed' ||
          a.type === 'group_created' ||
          a.type === 'invite_regenerated'
        );
      }
      return true;
    });
  }, [activities, filter]);

  return (
    <div className="space-y-5 animate-fade-up max-w-2xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18181B]">
            Squad feed
          </h1>
          <p className="text-sm text-[#71717A] mt-0.5">
            Real-time updates from every group you’re in.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#EFECE6] self-start">
          {[
            { key: 'all', label: 'All' },
            { key: 'tasks', label: 'Tasks' },
            { key: 'members', label: 'People' },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setFilter(t.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                filter === t.key ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl bg-white border border-[#ECE8E0] p-4 sm:p-5 card-shadow space-y-4">
        {visible.length === 0 ? (
          <div className="py-10 text-center">
            <div className="text-3xl mb-2">📡</div>
            <p className="font-display font-bold text-[#18181B]">Quiet in the feed</p>
            <p className="text-xs text-[#71717A] mt-1">
              Check off a task or invite a friend to spark some activity.
            </p>
          </div>
        ) : (
          visible.map((act) => {
            const gTheme = act.group ? getTheme(act.group.theme) : null;
            return (
              <div
                key={act.id}
                className="flex items-start gap-3 pb-3.5 border-b border-[#F4F1EC] last:border-b-0 last:pb-0"
              >
                <Avatar user={act.actor} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] leading-snug text-[#3F3F46]">
                    <span className="font-bold text-[#18181B]">
                      {act.actor?.id === currentUserId ? 'You' : act.actor?.name}
                    </span>{' '}
                    {act.message}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                    {act.group && (
                      <button
                        type="button"
                        onClick={() => onOpenGroup(act.group.id)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold cursor-pointer"
                        style={{ backgroundColor: gTheme.bg, color: gTheme.text }}
                      >
                        <span>{act.group.emoji}</span>
                        <span>{act.group.name}</span>
                      </button>
                    )}
                    <span className="text-[11px] text-[#8A8A93]">{timeAgo(act.createdAt)}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
