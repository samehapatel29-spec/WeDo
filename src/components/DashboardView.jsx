import React, { useState, useMemo } from 'react';
import {
  Plus,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Users,
  Link2,
} from 'lucide-react';
import { Avatar, AvatarStack } from './Avatar.jsx';
import { TaskCard } from './TaskCard.jsx';
import { getGreeting, getTheme, getTodayISO, timeAgo, PRIORITIES } from '../utils.js';

export function DashboardView({
  user,
  groups,
  tasks,
  activities,
  onOpenGroup,
  onCreateGroup,
  onNewTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onReactTask,
  onOpenActivity,
  onInviteGroup,
}) {
  const [taskFilter, setTaskFilter] = useState('active'); // active | today | all | completed
  const today = getTodayISO();

  const groupMap = useMemo(() => {
    const map = new Map();
    for (const g of groups) map.set(g.id, g);
    return map;
  }, [groups]);

  const myTasks = useMemo(() => {
    return tasks.filter((t) => t.assigneeId === user.id);
  }, [tasks, user.id]);

  const stats = useMemo(() => {
    const activeAssigned = myTasks.filter((t) => !t.completed).length;
    const dueToday = myTasks.filter((t) => !t.completed && t.dueDate && t.dueDate <= today).length;
    const doneTotal = tasks.filter((t) => t.completed && t.completedBy === user.id).length;
    return { activeAssigned, dueToday, doneTotal };
  }, [myTasks, tasks, today, user.id]);

  const visibleTasks = useMemo(() => {
    let list = [...myTasks];
    if (taskFilter === 'active') {
      list = list.filter((t) => !t.completed);
    } else if (taskFilter === 'today') {
      list = list.filter((t) => !t.completed && t.dueDate && t.dueDate <= today);
    } else if (taskFilter === 'completed') {
      list = list.filter((t) => t.completed);
    }
    return list.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const da = a.dueDate || '9999-99-99';
      const db = b.dueDate || '9999-99-99';
      if (da !== db) return da.localeCompare(db);
      return (PRIORITIES[a.priority]?.rank ?? 1) - (PRIORITIES[b.priority]?.rank ?? 1);
    });
  }, [myTasks, taskFilter, today]);

  const firstName = user?.name?.split(' ')[0] || 'friend';

  return (
    <div className="space-y-7 animate-fade-up">
      {/* Greeting header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#8A8A93] mb-1">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            })}
          </p>
          <h1 className="font-display text-3xl sm:text-[34px] font-extrabold text-[#18181B] leading-tight">
            {getGreeting()}, {firstName} <span className="inline-block animate-float">👋</span>
          </h1>
          <p className="text-sm text-[#71717A] mt-1">
            {stats.dueToday > 0
              ? `You’ve got ${stats.dueToday} ${stats.dueToday === 1 ? 'thing' : 'things'} due today across your squads.`
              : groups.length === 0
              ? 'Start a group and invite your people to get stuff done together.'
              : 'All clear for today — enjoy the chill vibes ✨'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCreateGroup}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-[#E5E0D7] hover:border-[#18181B] text-[#18181B] text-xs font-bold transition-colors cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            New group
          </button>
          {groups.length > 0 && (
            <button
              type="button"
              onClick={() => onNewTask(groups[0].id)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#18181B] hover:bg-[#2C2C32] text-white text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.6]" />
              Add task
            </button>
          )}
        </div>
      </header>

      {/* Compact stat pills */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
        <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#ECE8E0] p-3.5 sm:p-4 card-shadow">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#8A8A93]">
            <Clock className="w-3.5 h-3.5 text-[#D85A33]" />
            <span>Due today</span>
          </div>
          <div className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-[#18181B]">
            {stats.dueToday}
          </div>
        </div>

        <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#ECE8E0] p-3.5 sm:p-4 card-shadow">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#8A8A93]">
            <Sparkles className="w-3.5 h-3.5 text-[#6847D9]" />
            <span>On my plate</span>
          </div>
          <div className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-[#18181B]">
            {stats.activeAssigned}
          </div>
        </div>

        <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#ECE8E0] p-3.5 sm:p-4 card-shadow">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#8A8A93]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#2F7A59]" />
            <span>Checked off</span>
          </div>
          <div className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-[#18181B]">
            {stats.doneTotal}
          </div>
        </div>
      </div>

      {/* Groups horizontal / grid */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-[#18181B]">
            Your groups
          </h2>
          <button
            type="button"
            onClick={onCreateGroup}
            className="text-xs font-bold text-[#2F7A59] hover:text-[#1F5A40] inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create group
          </button>
        </div>

        {groups.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D6D1C7] bg-white/70 p-8 text-center">
            <div className="text-4xl mb-2">🫧</div>
            <h3 className="font-display text-lg font-bold text-[#18181B]">No groups yet</h3>
            <p className="text-sm text-[#71717A] mt-1 max-w-sm mx-auto">
              Make a space for your roommates, partner, besties, or family — then share an invite link!
            </p>
            <button
              type="button"
              onClick={onCreateGroup}
              className="mt-4 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#18181B] text-white text-xs font-bold hover:bg-[#2C2C32] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Start your first group
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-3">
            {groups.map((g) => {
              const theme = getTheme(g.theme);
              const total = g.stats?.totalTasks || 0;
              const done = g.stats?.completedTasks || 0;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;

              return (
                <div
                  key={g.id}
                  onClick={() => onOpenGroup(g.id)}
                  className="group relative rounded-3xl p-4 border transition-all duration-200 hover:-translate-y-0.5 hover:card-shadow-hover cursor-pointer flex flex-col"
                  style={{
                    backgroundColor: theme.soft,
                    borderColor: theme.border,
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shadow-xs"
                      style={{ backgroundColor: theme.bg }}
                    >
                      {g.emoji}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInviteGroup(g);
                      }}
                      title="Copy invite link"
                      className="p-2 rounded-xl bg-white/75 hover:bg-white text-[#52525B] hover:text-[#18181B] transition-colors cursor-pointer"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display font-bold text-[16px] text-[#18181B] truncate">
                        {g.name}
                      </h3>
                    </div>
                    <span
                      className="inline-block text-[10.5px] font-bold mt-0.5"
                      style={{ color: theme.text }}
                    >
                      {g.category}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-3.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5">
                      <span style={{ color: theme.text }}>
                        {g.stats?.activeTasks === 0 && total > 0
                          ? 'All done ✨'
                          : `${g.stats?.activeTasks || 0} left`}
                      </span>
                      <span className="text-[#71717A]">{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/80 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: theme.accent,
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-3.5 pt-2.5 border-t border-black/5 flex items-center justify-between">
                    <AvatarStack members={g.members} max={4} size="xs" />
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                      style={{ color: theme.text }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom 2-column split: My Tasks + Live Squad Pulse */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* My Assigned Tasks */}
        <section className="lg:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#18181B]">
              My assigned tasks
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-full bg-[#EFECE6]/80">
              {[
                { key: 'active', label: 'Active' },
                { key: 'today', label: 'Today' },
                { key: 'completed', label: 'Done' },
                { key: 'all', label: 'All' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTaskFilter(tab.key)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    taskFilter === tab.key
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {visibleTasks.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#ECE8E0] p-8 text-center">
              <div className="text-3xl mb-2">
                {taskFilter === 'completed' ? '🌱' : '🎉'}
              </div>
              <p className="font-display font-bold text-[#18181B]">
                {taskFilter === 'completed'
                  ? 'Nothing checked off yet'
                  : 'You’re all caught up!'}
              </p>
              <p className="text-xs text-[#71717A] mt-1">
                {taskFilter === 'today'
                  ? 'Zero tasks due today. Main character energy.'
                  : 'Tasks assigned to you across every group show up here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  group={groupMap.get(task.groupId)}
                  currentUserId={user.id}
                  showGroupBadge
                  onToggle={onToggleTask}
                  onEdit={onEditTask}
                  onDelete={onDeleteTask}
                  onReact={onReactTask}
                  onOpenGroup={onOpenGroup}
                />
              ))}
            </div>
          )}
        </section>

        {/* Squad Feed Preview */}
        <section className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#18181B]">
              Squad pulse
            </h2>
            <button
              type="button"
              onClick={onOpenActivity}
              className="text-xs font-bold text-[#71717A] hover:text-[#18181B] cursor-pointer"
            >
              See all
            </button>
          </div>

          <div className="rounded-3xl bg-white border border-[#ECE8E0] p-4 card-shadow space-y-3.5">
            {activities.length === 0 ? (
              <p className="text-xs text-[#8A8A93] text-center py-6">
                Activity from your groups will pop up here in real time.
              </p>
            ) : (
              activities.slice(0, 6).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5">
                  <Avatar user={act.actor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] leading-snug text-[#3F3F46]">
                      <span className="font-bold text-[#18181B]">
                        {act.actor?.id === user.id ? 'You' : act.actor?.name?.split(' ')[0]}
                      </span>{' '}
                      {act.message}
                    </p>
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#8A8A93]">
                      {act.group && (
                        <button
                          type="button"
                          onClick={() => onOpenGroup(act.group.id)}
                          className="font-semibold hover:text-[#18181B] cursor-pointer"
                        >
                          {act.group.emoji} {act.group.name}
                        </button>
                      )}
                      <span>·</span>
                      <span>{timeAgo(act.createdAt)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
