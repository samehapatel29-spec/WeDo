import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Tag, Trash2, User } from 'lucide-react';
import { Avatar } from './Avatar.jsx';
import { PRIORITIES, getTodayISO, getOffsetDateISO } from '../utils.js';

export function TaskModal({
  open,
  task,
  group,
  groups,
  currentUserId,
  onClose,
  onSave,
  onDelete,
}) {
  const isEditing = Boolean(task?.id);
  const [selectedGroupId, setSelectedGroupId] = useState(group?.id || groups?.[0]?.id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [tag, setTag] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setSaving(false);
    if (task?.id) {
      setSelectedGroupId(task.groupId);
      setTitle(task.title || '');
      setDescription(task.description || '');
      setPriority(task.priority || 'medium');
      setDueDate(task.dueDate || '');
      setDueTime(task.dueTime || '');
      setTag(task.tag || '');
      setAssigneeId(task.assigneeId || '');
    } else {
      setSelectedGroupId(group?.id || groups?.[0]?.id || '');
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate(getTodayISO());
      setDueTime('');
      setTag('');
      setAssigneeId(currentUserId || '');
    }
  }, [open, task, group, groups, currentUserId]);

  if (!open) return null;

  const activeGroup = groups?.find((g) => g.id === selectedGroupId) || group;
  const members = activeGroup?.members || [];

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Give your task a quick title.');
      return;
    }
    if (!selectedGroupId) {
      setError('Pick a group first.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        id: task?.id,
        groupId: selectedGroupId,
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate || null,
        dueTime: dueTime || null,
        tag: tag.trim().toLowerCase().replace(/^#/, '') || null,
        assigneeId: assigneeId || null,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save task.');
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
        className="animate-modal-in w-full sm:max-w-[500px] bg-white rounded-t-[28px] sm:rounded-[28px] border border-[#EAE5DC] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 pt-5 pb-3 border-b border-[#F2EFE9]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#18181B]">
              {isEditing ? 'Edit task' : 'Drop a new task'}
            </h2>
            {!isEditing && (
              <p className="text-xs text-[#71717A] mt-0.5">Keep everyone in the loop</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-[#F4F1EC] flex items-center justify-center text-[#71717A] hover:text-[#18181B] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 rounded-2xl bg-[#FFE5E1] text-[#B73222] text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Group selector if creating new */}
          {!isEditing && groups?.length > 1 && (
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
                Group
              </label>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {groups.map((g) => {
                  const selected = g.id === selectedGroupId;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setSelectedGroupId(g.id);
                        setAssigneeId('');
                      }}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#18181B] text-white border-[#18181B]'
                          : 'bg-[#FAF8F5] text-[#52525B] border-[#E7E2D9] hover:border-[#CFC9BE]'
                      }`}
                    >
                      <span>{g.emoji}</span>
                      <span>{g.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Title */}
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs doing? (e.g. Grab iced matcha)"
              autoFocus
              maxLength={120}
              className="w-full text-[17px] font-semibold text-[#18181B] placeholder:text-[#A1A1AA] bg-[#FAF8F5] border border-[#EAE5DC] focus:border-[#18181B] focus:bg-white rounded-2xl px-4 py-3 outline-none transition-colors"
            />
          </div>

          {/* Description */}
          <div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes, links, or little details..."
              rows={2}
              maxLength={600}
              className="w-full text-[13.5px] text-[#3F3F46] placeholder:text-[#A1A1AA] bg-[#FAF8F5] border border-[#EAE5DC] focus:border-[#18181B] focus:bg-white rounded-2xl px-4 py-2.5 outline-none transition-colors resize-none"
            />
          </div>

          {/* Priority chips */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
              Priority
            </label>
            <div className="grid grid-cols-3 gap-2">
              {Object.values(PRIORITIES).map((p) => {
                const active = priority === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setPriority(p.key)}
                    className={`py-2 px-3 rounded-2xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      active ? 'scale-[1.01] shadow-sm' : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: active ? p.bg : '#FAF8F5',
                      borderColor: active ? p.dot : '#EAE5DC',
                      color: active ? p.text : '#52525B',
                    }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: p.dot }}
                    />
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Assignee */}
          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
              <User className="w-3 h-3" />
              Who’s on it?
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setAssigneeId('')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  !assigneeId
                    ? 'bg-[#18181B] text-white border-[#18181B]'
                    : 'bg-[#FAF8F5] text-[#52525B] border-[#E7E2D9] hover:border-[#CFC9BE]'
                }`}
              >
                Anyone
              </button>
              {members.map((m) => {
                const active = assigneeId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setAssigneeId(m.id)}
                    className={`inline-flex items-center gap-1.5 pl-1 pr-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#18181B] text-white border-[#18181B]'
                        : 'bg-[#FAF8F5] text-[#3F3F46] border-[#E7E2D9] hover:border-[#CFC9BE]'
                    }`}
                  >
                    <Avatar user={m} size="xs" className="w-5 h-5 text-[11px]" />
                    <span>{m.id === currentUserId ? 'Me' : m.name.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Due date & time */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8A8A93]">
                <Calendar className="w-3 h-3" />
                Deadline
              </label>
              <div className="flex gap-1">
                {[
                  { label: 'Today', val: getTodayISO() },
                  { label: 'Tomorrow', val: getOffsetDateISO(1) },
                  { label: 'Next wk', val: getOffsetDateISO(7) },
                  { label: 'Clear', val: '' },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => setDueDate(chip.val)}
                    className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F4F1EC] hover:bg-[#E7E2D9] text-[#52525B] transition-colors cursor-pointer"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="text-xs font-semibold text-[#3F3F46] bg-[#FAF8F5] border border-[#EAE5DC] focus:border-[#18181B] rounded-xl px-3 py-2.5 outline-none"
              />
              <div className="relative">
                <Clock className="w-3.5 h-3.5 text-[#8A8A93] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="w-full text-xs font-semibold text-[#3F3F46] bg-[#FAF8F5] border border-[#EAE5DC] focus:border-[#18181B] rounded-xl pl-8 pr-3 py-2.5 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Tag */}
          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8A8A93] mb-1.5">
              <Tag className="w-3 h-3" />
              Tag (optional)
            </label>
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="groceries, bills, vibes, trip..."
              maxLength={20}
              className="w-full text-xs font-semibold text-[#3F3F46] placeholder:text-[#A1A1AA] bg-[#FAF8F5] border border-[#EAE5DC] focus:border-[#18181B] rounded-xl px-3.5 py-2.5 outline-none"
            />
          </div>

          {/* Footer buttons */}
          <div className="pt-2 pb-2 flex items-center gap-2">
            {isEditing && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(task);
                  onClose();
                }}
                className="p-3 rounded-2xl bg-[#FFE5E1] text-[#B73222] hover:bg-[#FFD3CC] transition-colors cursor-pointer"
                title="Delete task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 rounded-2xl text-sm font-semibold text-[#52525B] bg-[#F4F1EC] hover:bg-[#E7E2D9] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-2xl text-sm font-bold text-white bg-[#18181B] hover:bg-[#2A2A2F] disabled:opacity-60 transition-all active:scale-[0.99] cursor-pointer"
            >
              {saving ? 'Saving...' : isEditing ? 'Save changes' : 'Add to list ✨'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
