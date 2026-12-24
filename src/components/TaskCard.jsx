import React, { useState } from 'react';
import {
  Check,
  Calendar,
  Pencil,
  Trash2,
  SmilePlus,
  Flag,
} from 'lucide-react';
import { Avatar } from './Avatar.jsx';
import { ConfettiBurst } from './ConfettiBurst.jsx';
import { PRIORITIES, QUICK_REACTIONS, formatDueBadge, getTheme } from '../utils.js';

export function TaskCard({
  task,
  group,
  currentUserId,
  showGroupBadge = false,
  onToggle,
  onEdit,
  onDelete,
  onReact,
  onOpenGroup,
}) {
  const [burst, setBurst] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const priority = PRIORITIES[task.priority] || PRIORITIES.medium;
  const due = formatDueBadge(task.dueDate, task.dueTime, task.completed);
  const assignee = group?.members?.find((m) => m.id === task.assigneeId) || null;
  const groupTheme = getTheme(group?.theme);
  const completedBy = task.completed && task.completedBy
    ? group?.members?.find((m) => m.id === task.completedBy)
    : null;

  const reactionEntries = Object.entries(task.reactions || {}).filter(
    ([, users]) => Array.isArray(users) && users.length > 0
  );

  function handleCheck(e) {
    e.stopPropagation();
    const nextState = !task.completed;
    if (nextState) {
      setBurst(true);
      setTimeout(() => setBurst(false), 700);
    }
    onToggle?.(task, nextState);
  }

  return (
    <div
      onClick={() => onEdit?.(task)}
      className={`group relative rounded-2xl border bg-white p-3.5 sm:p-4 transition-all duration-200 cursor-pointer ${
        task.completed
          ? 'border-[#EFECE6] bg-[#FCFBF9] opacity-85 hover:opacity-100'
          : 'border-[#EAE5DC] card-shadow hover:card-shadow-hover hover:-translate-y-[1px]'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Check button with celebratory burst */}
        <div className="relative mt-0.5 shrink-0">
          <button
            type="button"
            onClick={handleCheck}
            aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
            className={`relative z-10 w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center transition-all duration-200 cursor-pointer ${
              task.completed
                ? 'bg-[#2F7A59] border-[#2F7A59] text-white animate-pop'
                : 'border-[#CFC9BE] hover:border-[#2F7A59] hover:bg-[#E6F3EB]/60 bg-white'
            }`}
          >
            {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </button>
          <ConfettiBurst active={burst} />
        </div>

        {/* Main task content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p
              className={`text-[14.5px] sm:text-[15px] font-semibold leading-snug break-words transition-colors ${
                task.completed ? 'line-through text-[#9A9A9F]' : 'text-[#18181B]'
              }`}
            >
              {task.title}
            </p>

            {/* Quick hover actions */}
            <div
              className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setPickerOpen((o) => !o)}
                title="React"
                className="p-1.5 rounded-xl text-[#8A8A93] hover:text-[#18181B] hover:bg-[#F4F1EC] transition-colors cursor-pointer"
              >
                <SmilePlus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onEdit?.(task)}
                title="Edit task"
                className="p-1.5 rounded-xl text-[#8A8A93] hover:text-[#18181B] hover:bg-[#F4F1EC] transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(task)}
                title="Delete task"
                className="p-1.5 rounded-xl text-[#8A8A93] hover:text-[#C0392B] hover:bg-[#FFE5E1] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {task.description && (
            <p className="mt-1 text-[13px] text-[#71717A] leading-relaxed line-clamp-2">
              {task.description}
            </p>
          )}

          {/* Meta pills row */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {showGroupBadge && group && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenGroup?.(group.id);
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold transition-transform hover:scale-[1.03] cursor-pointer"
                style={{
                  backgroundColor: groupTheme.bg,
                  color: groupTheme.text,
                }}
              >
                <span>{group.emoji}</span>
                <span>{group.name}</span>
              </button>
            )}

            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
              style={{
                backgroundColor: priority.bg,
                color: priority.text,
              }}
            >
              <Flag className="w-2.5 h-2.5 fill-current opacity-80" />
              {priority.label}
            </span>

            {due && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                  due.state === 'overdue'
                    ? 'bg-[#FFE5E1] text-[#B73222]'
                    : due.state === 'today'
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F4F1EC] text-[#52525B]'
                }`}
              >
                <Calendar className="w-2.5 h-2.5" />
                {due.label}
              </span>
            )}

            {task.tag && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#F7F5F2] text-[#6B6B73] border border-[#EBE7DF]">
                #{task.tag}
              </span>
            )}

            {completedBy && (
              <span className="text-[11px] font-medium text-[#2F7A59] bg-[#E6F3EB] px-2 py-0.5 rounded-full">
                done by {completedBy.id === currentUserId ? 'you' : completedBy.name.split(' ')[0]}
              </span>
            )}

            {/* Spacer pushing assignee to right on wide cards */}
            <div className="flex-1" />

            {assignee && (
              <div className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#EFECE6]">
                <Avatar user={assignee} size="xs" className="w-5 h-5 text-[11px]" />
                <span className="text-[11px] font-semibold text-[#3F3F46]">
                  {assignee.id === currentUserId ? 'You' : assignee.name.split(' ')[0]}
                </span>
              </div>
            )}
          </div>

          {/* Reactions row */}
          {(reactionEntries.length > 0 || pickerOpen) && (
            <div
              className="mt-2.5 flex flex-wrap items-center gap-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              {reactionEntries.map(([emoji, users]) => {
                const reacted = users.includes(currentUserId);
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => onReact?.(task.id, emoji)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[12px] font-semibold border transition-all active:scale-90 cursor-pointer ${
                      reacted
                        ? 'bg-[#EFEAFF] border-[#CFC0FF] text-[#4E32AD]'
                        : 'bg-[#FAF8F5] border-[#EAE5DC] text-[#52525B] hover:border-[#CFC9BE]'
                    }`}
                  >
                    <span>{emoji}</span>
                    <span className="text-[11px]">{users.length}</span>
                  </button>
                );
              })}

              {pickerOpen && (
                <div className="animate-fade-up inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white border border-[#E5E0D7] shadow-md">
                  {QUICK_REACTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => {
                        onReact?.(task.id, emoji);
                        setPickerOpen(false);
                      }}
                      className="w-6 h-6 rounded-full hover:bg-[#F4F1EC] flex items-center justify-center text-sm transition-transform hover:scale-125 cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
