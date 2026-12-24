import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Link2,
  Settings,
  Users,
  Activity,
  ListChecks,
  Crown,
  Shield,
  UserMinus,
  LogOut,
  Trash2,
  ArrowLeft,
  SlidersHorizontal,
} from 'lucide-react';
import { Avatar, AvatarStack } from './Avatar.jsx';
import { TaskCard } from './TaskCard.jsx';
import { getTheme, PRIORITIES, timeAgo } from '../utils.js';

export function GroupView({
  group,
  tasks,
  activities,
  currentUserId,
  onBack,
  onQuickAddTask,
  onNewTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onReactTask,
  onOpenInvite,
  onEditGroup,
  onDeleteGroup,
  onChangeRole,
  onRemoveMember,
}) {
  const [tab, setTab] = useState('tasks'); // tasks | members | activity
  const [quickTitle, setQuickTitle] = useState('');
  const [quickSubmitting, setQuickSubmitting] = useState(false);
  const [filter, setFilter] = useState('all'); // all | active | completed | mine | high
  const [sortBy, setSortBy] = useState('smart'); // smart | priority | due | newest
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const theme = getTheme(group.theme);
  const canManage = group.myRole === 'owner' || group.myRole === 'admin';
  const isOwner = group.myRole === 'owner';

  const groupTasks = useMemo(
    () => tasks.filter((t) => t.groupId === group.id),
    [tasks, group.id]
  );

  const groupActivities = useMemo(
    () => activities.filter((a) => a.groupId === group.id),
    [activities, group.id]
  );

  const totalCount = groupTasks.length;
  const completedCount = groupTasks.filter((t) => t.completed).length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = groupTasks.filter((t) => {
      if (filter === 'active' && t.completed) return false;
      if (filter === 'completed' && !t.completed) return false;
      if (filter === 'mine' && t.assigneeId !== currentUserId) return false;
      if (filter === 'high' && (t.completed || t.priority !== 'high')) return false;
      if (q) {
        const matchTitle = t.title.toLowerCase().includes(q);
        const matchDesc = (t.description || '').toLowerCase().includes(q);
        const matchTag = (t.tag || '').toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchTag) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (sortBy === 'priority') {
        return (PRIORITIES[a.priority]?.rank ?? 1) - (PRIORITIES[b.priority]?.rank ?? 1);
      }
      if (sortBy === 'due') {
        return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      // Smart default: priority then due date
      const pDiff = (PRIORITIES[a.priority]?.rank ?? 1) - (PRIORITIES[b.priority]?.rank ?? 1);
      if (pDiff !== 0) return pDiff;
      return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
    });
  }, [groupTasks, filter, sortBy, search, currentUserId]);

  async function handleQuickSubmit(e) {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title) return;
    setQuickSubmitting(true);
    try {
      await onQuickAddTask(group.id, title);
      setQuickTitle('');
    } finally {
      setQuickSubmitting(false);
    }
  }

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Group hero card */}
      <div
        className="rounded-[28px] border p-5 sm:p-6 transition-colors"
        style={{
          backgroundColor: theme.soft,
          borderColor: theme.border,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="md:hidden mt-1 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-[#18181B] shrink-0 cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div
              className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-xs"
              style={{ backgroundColor: theme.bg }}
            >
              {group.emoji}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#18181B] leading-tight truncate">
                  {group.name}
                </h1>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                  style={{ backgroundColor: theme.bg, color: theme.text }}
                >
                  {group.category}
                </span>
              </div>
              {group.description && (
                <p className="text-sm text-[#52525B] mt-1 max-w-xl">
                  {group.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenInvite(group)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#18181B] hover:bg-[#2E2E33] text-white text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Invite</span>
            </button>
            {canManage && (
              <button
                type="button"
                onClick={() => onEditGroup(group)}
                title="Group settings"
                className="w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#52525B] hover:text-[#18181B] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Bottom hero bar: progress + member stack */}
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span style={{ color: theme.text }}>
                {totalCount === 0
                  ? 'Fresh list — drop the first task!'
                  : completedCount === totalCount
                  ? '100% done! Squad goals ✨'
                  : `${completedCount} of ${totalCount} done`}
              </span>
              <span className="text-[#71717A]">{pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/80 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: theme.accent }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTab('members')}
            className="inline-flex items-center gap-2.5 self-start sm:self-auto px-3 py-1.5 rounded-full bg-white/75 hover:bg-white border border-white transition-colors cursor-pointer"
          >
            <AvatarStack members={group.members} max={5} size="xs" />
            <span className="text-xs font-bold text-[#3F3F46]">
              {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
            </span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#EFECE6]">
          {[
            { key: 'tasks', label: 'Tasks', icon: ListChecks, count: groupTasks.filter((t) => !t.completed).length },
            { key: 'members', label: 'Members', icon: Users, count: group.memberCount },
            { key: 'activity', label: 'Activity', icon: Activity, count: null },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  active ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#6B6B73] hover:text-[#18181B]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.count !== null && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#FAF8F5] text-[#52525B]">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {tab === 'tasks' && (
          <button
            type="button"
            onClick={() => onNewTask(group.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#18181B] hover:bg-[#2E2E33] text-white text-xs font-bold transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            Full task
          </button>
        )}
      </div>

      {/* TASKS TAB */}
      {tab === 'tasks' && (
        <div className="space-y-4">
          {/* Quick add inline bar */}
          <form
            onSubmit={handleQuickSubmit}
            className="flex items-center gap-2 p-2 pl-4 rounded-2xl bg-white border border-[#E5E0D7] focus-within:border-[#18181B] card-shadow transition-colors"
          >
            <input
              type="text"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder={`Quick-add to ${group.name}...`}
              maxLength={120}
              className="flex-1 text-sm font-medium text-[#18181B] placeholder:text-[#A1A1AA] bg-transparent outline-none"
            />
            <button
              type="submit"
              disabled={!quickTitle.trim() || quickSubmitting}
              className="shrink-0 inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#18181B] text-white text-xs font-bold hover:bg-[#2C2C32] disabled:opacity-40 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </form>

          {/* Filter, search, sort controls */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 justify-between">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {[
                { key: 'all', label: 'All' },
                { key: 'active', label: 'Active' },
                { key: 'mine', label: 'Mine' },
                { key: 'high', label: 'Urgent' },
                { key: 'completed', label: 'Done' },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    filter === f.key
                      ? 'bg-[#18181B] text-white border-[#18181B]'
                      : 'bg-white text-[#52525B] border-[#E8E3DA] hover:border-[#CFC9BE]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-44">
                <Search className="w-3.5 h-3.5 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="w-full text-xs font-medium bg-white border border-[#E8E3DA] focus:border-[#18181B] rounded-full pl-8 pr-3 py-1.5 outline-none"
                />
              </div>
              <div className="inline-flex items-center gap-1 bg-white border border-[#E8E3DA] rounded-full px-2.5 py-1.5">
                <SlidersHorizontal className="w-3 h-3 text-[#8A8A93]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-xs font-bold text-[#3F3F46] bg-transparent outline-none cursor-pointer"
                >
                  <option value="smart">Smart</option>
                  <option value="priority">Priority</option>
                  <option value="due">Due date</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>
          </div>

          {/* Task list */}
          {filteredTasks.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#ECE8E0] p-10 text-center">
              <div className="text-3xl mb-2">{search ? '🔍' : '✨'}</div>
              <p className="font-display font-bold text-[#18181B]">
                {search
                  ? 'No tasks match that search'
                  : filter === 'completed'
                  ? 'No completed tasks yet'
                  : 'All clear in here!'}
              </p>
              <p className="text-xs text-[#71717A] mt-1">
                {search
                  ? 'Try a different keyword or clear the filter.'
                  : 'Use the quick-add box above to drop a new task.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  group={group}
                  currentUserId={currentUserId}
                  onToggle={onToggleTask}
                  onEdit={onEditTask}
                  onDelete={onDeleteTask}
                  onReact={onReactTask}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* MEMBERS TAB */}
      {tab === 'members' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-white border border-[#ECE8E0] divide-y divide-[#F2EFE9] overflow-hidden card-shadow">
            {group.members.map((member) => {
              const isSelf = member.id === currentUserId;
              const canRemove =
                !isSelf &&
                member.role !== 'owner' &&
                (isOwner || (group.myRole === 'admin' && member.role === 'member'));
              return (
                <div
                  key={member.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar user={member} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-sm text-[#18181B] truncate">
                          {member.name}
                          {isSelf && (
                            <span className="ml-1 text-xs font-medium text-[#8A8A93]">(you)</span>
                          )}
                        </span>
                        {member.role === 'owner' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF4C8] text-[#825F00] text-[10px] font-bold">
                            <Crown className="w-2.5 h-2.5" /> Owner
                          </span>
                        )}
                        {member.role === 'admin' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EFEAFF] text-[#4E32AD] text-[10px] font-bold">
                            <Shield className="w-2.5 h-2.5" /> Admin
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#71717A] flex items-center gap-2 mt-0.5">
                        <span>@{member.handle}</span>
                        <span>·</span>
                        <span>{member.completedCount} done</span>
                        <span>·</span>
                        <span>{member.assignedCount} active</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    {isOwner && member.role !== 'owner' && (
                      <button
                        type="button"
                        onClick={() =>
                          onChangeRole(
                            group.id,
                            member.id,
                            member.role === 'admin' ? 'member' : 'admin'
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#F4F1EC] hover:bg-[#E7E2D9] text-xs font-bold text-[#3F3F46] transition-colors cursor-pointer"
                      >
                        {member.role === 'admin' ? 'Make member' : 'Make admin'}
                      </button>
                    )}
                    {canRemove && (
                      <button
                        type="button"
                        onClick={() => onRemoveMember(group.id, member.id, false)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FFE5E1] hover:bg-[#FFD3CC] text-[#B73222] text-xs font-bold transition-colors cursor-pointer"
                        title="Remove member"
                      >
                        <UserMinus className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onOpenInvite(group)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#18181B] text-white text-xs font-bold hover:bg-[#2C2C32] cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" />
              Invite more friends
            </button>

            <div className="flex items-center gap-2">
              {!isOwner ? (
                <button
                  type="button"
                  onClick={() => onRemoveMember(group.id, currentUserId, true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FFE5E1] text-[#B73222] hover:bg-[#FFD3CC] text-xs font-bold cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Leave group
                </button>
              ) : confirmDelete ? (
                <div className="inline-flex items-center gap-2 bg-[#FFE5E1] p-1 pl-3 rounded-full">
                  <span className="text-xs font-bold text-[#B73222]">Delete forever?</span>
                  <button
                    type="button"
                    onClick={() => onDeleteGroup(group.id)}
                    className="px-3 py-1.5 rounded-full bg-[#B73222] text-white text-xs font-bold cursor-pointer"
                  >
                    Yes, delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2.5 py-1.5 rounded-full bg-white text-[#52525B] text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-[#F5C5BE] text-[#B73222] hover:bg-[#FFE5E1] text-xs font-bold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete group
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ACTIVITY TAB */}
      {tab === 'activity' && (
        <div className="rounded-3xl bg-white border border-[#ECE8E0] p-4 sm:p-5 card-shadow space-y-4">
          {groupActivities.length === 0 ? (
            <p className="text-sm text-[#8A8A93] text-center py-8">
              No activity recorded in this group yet.
            </p>
          ) : (
            groupActivities.map((act) => (
              <div key={act.id} className="flex items-start gap-3">
                <Avatar user={act.actor} size="sm" />
                <div className="min-w-0 flex-1 border-b border-[#F4F1EC] pb-3 last:border-b-0 last:pb-0">
                  <p className="text-[13.5px] text-[#3F3F46] leading-snug">
                    <span className="font-bold text-[#18181B]">
                      {act.actor?.id === currentUserId ? 'You' : act.actor?.name}
                    </span>{' '}
                    {act.message}
                  </p>
                  <p className="text-[11px] text-[#8A8A93] mt-0.5">{timeAgo(act.createdAt)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
