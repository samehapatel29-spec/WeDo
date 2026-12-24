import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  db,
  uid,
  generateInviteCode,
  hashPassword,
  verifyPassword,
} from './db.js';
import {
  createSession,
  destroySession,
  setSessionCookie,
  clearSessionCookie,
  extractToken,
  requireAuth,
} from './auth.js';
import {
  addClient,
  removeClient,
  broadcastToGroup,
  broadcastToUsers,
  heartbeat,
} from './events.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT) || 3001;

const app = express();
app.use(express.json({ limit: '1mb' }));

// Keep SSE connections healthy through proxies
setInterval(heartbeat, 25000).unref();

const VALID_THEMES = new Set(['matcha', 'lavender', 'peach', 'sky', 'butter', 'blush']);
const VALID_PRIORITIES = new Set(['low', 'medium', 'high']);

function normalizeHandle(raw, fallbackName = 'friend') {
  const base = (raw || fallbackName)
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 18);
  return base || 'friend';
}

function uniqueHandle(base) {
  let candidate = normalizeHandle(base);
  if (!db.data.users.some((u) => u.handle === candidate)) return candidate;
  let i = 2;
  while (db.data.users.some((u) => u.handle === `${candidate}${i}`)) i++;
  return `${candidate}${i}`;
}

function buildBootstrap(user) {
  const groups = db.userGroups(user.id);
  const groupIds = new Set(groups.map((g) => g.id));
  const tasks = db.data.tasks
    .filter((t) => groupIds.has(t.groupId))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const activities = db.data.activities
    .filter((a) => groupIds.has(a.groupId))
    .slice(0, 80)
    .map((a) => db.serializeActivity(a));

  return {
    user: db.publicUser(user),
    groups,
    tasks,
    activities,
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, name: 'WeDo', timestamp: new Date().toISOString() });
});

// ========================
// AUTH ROUTES
// ========================
app.post('/api/auth/signup', (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const rawHandle = String(req.body?.handle || '').trim();
  const avatarEmoji = String(req.body?.avatarEmoji || '✨').trim().slice(0, 4) || '✨';
  const colorTheme = VALID_THEMES.has(req.body?.colorTheme) ? req.body.colorTheme : 'matcha';

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (db.data.users.some((u) => u.email === email)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const user = {
    id: uid('usr'),
    name: name.slice(0, 48),
    handle: uniqueHandle(rawHandle || name.split(' ')[0]),
    email,
    passwordHash: hashPassword(password),
    avatarEmoji,
    colorTheme,
    createdAt: new Date().toISOString(),
  };

  db.data.users.push(user);
  db.save();

  const token = createSession(user.id);
  setSessionCookie(res, token);
  res.status(201).json({ token, ...buildBootstrap(user) });
});

app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  const user = db.data.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }

  const token = createSession(user.id);
  setSessionCookie(res, token);
  res.json({ token, ...buildBootstrap(user) });
});

app.post('/api/auth/demo', (_req, res) => {
  const demoUser = db.data.users.find((u) => u.email === 'maya@wedo.app');
  if (!demoUser) {
    return res.status(404).json({ error: 'Demo account is unavailable.' });
  }
  const token = createSession(demoUser.id);
  setSessionCookie(res, token);
  res.json({ token, ...buildBootstrap(demoUser) });
});

app.post('/api/auth/logout', (req, res) => {
  const token = extractToken(req);
  destroySession(token);
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/me', requireAuth, (req, res) => {
  res.json(buildBootstrap(req.user));
});

app.patch('/api/me', requireAuth, (req, res) => {
  const user = req.user;
  if (req.body?.name !== undefined) {
    const name = String(req.body.name).trim();
    if (name.length < 2) return res.status(400).json({ error: 'Name must be at least 2 characters.' });
    user.name = name.slice(0, 48);
  }
  if (req.body?.handle !== undefined) {
    const desired = normalizeHandle(String(req.body.handle));
    const taken = db.data.users.some((u) => u.handle === desired && u.id !== user.id);
    if (taken) return res.status(409).json({ error: 'That handle is already taken.' });
    user.handle = desired;
  }
  if (req.body?.avatarEmoji !== undefined) {
    user.avatarEmoji = String(req.body.avatarEmoji).trim().slice(0, 4) || user.avatarEmoji;
  }
  if (req.body?.colorTheme !== undefined && VALID_THEMES.has(req.body.colorTheme)) {
    user.colorTheme = req.body.colorTheme;
  }

  db.save();

  // Notify shared group members so avatars/names stay live
  const relatedUsers = new Set([user.id]);
  for (const m of db.data.memberships) {
    if (m.userId === user.id) {
      for (const uidMember of db.groupMemberIds(m.groupId)) relatedUsers.add(uidMember);
    }
  }
  broadcastToUsers([...relatedUsers], 'member:profile_updated', {
    user: db.publicUser(user),
  });

  res.json({ user: db.publicUser(user) });
});

// ========================
// REAL-TIME SSE STREAM
// ========================
app.get('/api/events', requireAuth, (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  addClient(req.user.id, res);
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, userId: req.user.id })}\n\n`);

  req.on('close', () => {
    removeClient(req.user.id, res);
  });
});

// ========================
// PUBLIC INVITE PREVIEW
// ========================
app.get('/api/invites/:code', (req, res) => {
  const code = String(req.params.code || '').trim().toLowerCase();
  const group = db.data.groups.find((g) => g.inviteCode.toLowerCase() === code);
  if (!group) {
    return res.status(404).json({ error: 'Invite link not found or expired.' });
  }
  if (!group.inviteEnabled) {
    return res.status(403).json({ error: 'This invite link is currently paused by the group admin.' });
  }

  const members = db.data.memberships
    .filter((m) => m.groupId === group.id)
    .map((m) => db.data.users.find((u) => u.id === m.userId))
    .filter(Boolean)
    .map((u) => ({ name: u.name, avatarEmoji: u.avatarEmoji, colorTheme: u.colorTheme }));

  res.json({
    invite: {
      code: group.inviteCode,
      groupId: group.id,
      name: group.name,
      description: group.description,
      emoji: group.emoji,
      category: group.category,
      theme: group.theme,
      memberCount: members.length,
      previewMembers: members.slice(0, 5),
    },
  });
});

app.post('/api/invites/:code/join', requireAuth, (req, res) => {
  const code = String(req.params.code || '').trim().toLowerCase();
  const group = db.data.groups.find((g) => g.inviteCode.toLowerCase() === code);
  if (!group) {
    return res.status(404).json({ error: 'Invite link not found or has been regenerated.' });
  }
  if (!group.inviteEnabled) {
    return res.status(403).json({ error: 'This invite link is currently paused.' });
  }

  const alreadyMember = db.isMember(group.id, req.user.id);
  if (!alreadyMember) {
    db.data.memberships.push({
      id: uid('mem'),
      groupId: group.id,
      userId: req.user.id,
      role: 'member',
      joinedAt: new Date().toISOString(),
    });
    const activity = db.addActivity({
      groupId: group.id,
      actorId: req.user.id,
      type: 'member_joined',
      message: 'joined the group via invite link',
    });
    db.save();

    const serializedActivity = db.serializeActivity(activity);
    const memberIds = db.groupMemberIds(group.id);
    for (const memberId of memberIds) {
      broadcastToUsers([memberId], 'group:updated', {
        group: db.serializeGroup(group, memberId),
        actorName: req.user.name,
        notice: memberId === req.user.id ? null : `${req.user.name} joined ${group.name} ${group.emoji}`,
      });
    }
    broadcastToGroup(group.id, 'activity:created', { activity: serializedActivity });
  }

  const groupTasks = db.data.tasks
    .filter((t) => t.groupId === group.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const groupActivities = db.data.activities
    .filter((a) => a.groupId === group.id)
    .slice(0, 40)
    .map((a) => db.serializeActivity(a));

  res.json({
    alreadyMember,
    group: db.serializeGroup(group, req.user.id),
    tasks: groupTasks,
    activities: groupActivities,
  });
});

// ========================
// GROUP ROUTES
// ========================
app.get('/api/groups', requireAuth, (req, res) => {
  res.json({ groups: db.userGroups(req.user.id) });
});

app.post('/api/groups', requireAuth, (req, res) => {
  const name = String(req.body?.name || '').trim();
  const description = String(req.body?.description || '').trim().slice(0, 180);
  const emoji = String(req.body?.emoji || '✨').trim().slice(0, 4) || '✨';
  const category = String(req.body?.category || 'Friends').trim().slice(0, 32) || 'Friends';
  const theme = VALID_THEMES.has(req.body?.theme) ? req.body.theme : 'lavender';

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'Please give your group a name (at least 2 characters).' });
  }

  const now = new Date().toISOString();
  const group = {
    id: uid('grp'),
    name: name.slice(0, 48),
    description,
    emoji,
    category,
    theme,
    inviteCode: generateInviteCode(),
    inviteEnabled: true,
    ownerId: req.user.id,
    createdAt: now,
    updatedAt: now,
  };

  db.data.groups.push(group);
  db.data.memberships.push({
    id: uid('mem'),
    groupId: group.id,
    userId: req.user.id,
    role: 'owner',
    joinedAt: now,
  });

  const activity = db.addActivity({
    groupId: group.id,
    actorId: req.user.id,
    type: 'group_created',
    message: `created ${group.name}`,
  });
  db.save();

  const serializedGroup = db.serializeGroup(group, req.user.id);
  const serializedActivity = db.serializeActivity(activity);
  res.status(201).json({ group: serializedGroup, activity: serializedActivity });
});

app.patch('/api/groups/:groupId', requireAuth, (req, res) => {
  const { groupId } = req.params;
  const group = db.data.groups.find((g) => g.id === groupId);
  if (!group) return res.status(404).json({ error: 'Group not found.' });

  const role = db.getRole(groupId, req.user.id);
  if (!role || (role !== 'owner' && role !== 'admin')) {
    return res.status(403).json({ error: 'Only owners or admins can update group settings.' });
  }

  if (req.body?.name !== undefined) {
    const name = String(req.body.name).trim();
    if (name.length < 2) return res.status(400).json({ error: 'Group name must be at least 2 characters.' });
    group.name = name.slice(0, 48);
  }
  if (req.body?.description !== undefined) {
    group.description = String(req.body.description).trim().slice(0, 180);
  }
  if (req.body?.emoji !== undefined) {
    group.emoji = String(req.body.emoji).trim().slice(0, 4) || group.emoji;
  }
  if (req.body?.category !== undefined) {
    group.category = String(req.body.category).trim().slice(0, 32) || group.category;
  }
  if (req.body?.theme !== undefined && VALID_THEMES.has(req.body.theme)) {
    group.theme = req.body.theme;
  }
  if (typeof req.body?.inviteEnabled === 'boolean') {
    group.inviteEnabled = req.body.inviteEnabled;
  }
  group.updatedAt = new Date().toISOString();

  const activity = db.addActivity({
    groupId: group.id,
    actorId: req.user.id,
    type: 'group_updated',
    message: `updated group settings for ${group.name}`,
  });
  db.save();

  for (const memberId of db.groupMemberIds(group.id)) {
    broadcastToUsers([memberId], 'group:updated', {
      group: db.serializeGroup(group, memberId),
    });
  }
  broadcastToGroup(group.id, 'activity:created', { activity: db.serializeActivity(activity) });

  res.json({ group: db.serializeGroup(group, req.user.id) });
});

app.post('/api/groups/:groupId/invite/regenerate', requireAuth, (req, res) => {
  const { groupId } = req.params;
  const group = db.data.groups.find((g) => g.id === groupId);
  if (!group) return res.status(404).json({ error: 'Group not found.' });

  const role = db.getRole(groupId, req.user.id);
  if (role !== 'owner' && role !== 'admin') {
    return res.status(403).json({ error: 'Only owners or admins can reset the invite link.' });
  }

  let newCode = generateInviteCode();
  while (db.data.groups.some((g) => g.inviteCode === newCode)) {
    newCode = generateInviteCode();
  }
  group.inviteCode = newCode;
  group.inviteEnabled = true;
  group.updatedAt = new Date().toISOString();

  const activity = db.addActivity({
    groupId: group.id,
    actorId: req.user.id,
    type: 'invite_regenerated',
    message: 'generated a new invite link',
  });
  db.save();

  for (const memberId of db.groupMemberIds(group.id)) {
    broadcastToUsers([memberId], 'group:updated', {
      group: db.serializeGroup(group, memberId),
    });
  }
  broadcastToGroup(group.id, 'activity:created', { activity: db.serializeActivity(activity) });

  res.json({ group: db.serializeGroup(group, req.user.id) });
});

app.delete('/api/groups/:groupId', requireAuth, (req, res) => {
  const { groupId } = req.params;
  const group = db.data.groups.find((g) => g.id === groupId);
  if (!group) return res.status(404).json({ error: 'Group not found.' });

  const role = db.getRole(groupId, req.user.id);
  if (role !== 'owner') {
    return res.status(403).json({ error: 'Only the group owner can delete this group.' });
  }

  const memberIds = db.groupMemberIds(groupId);
  db.data.groups = db.data.groups.filter((g) => g.id !== groupId);
  db.data.memberships = db.data.memberships.filter((m) => m.groupId !== groupId);
  db.data.tasks = db.data.tasks.filter((t) => t.groupId !== groupId);
  db.data.activities = db.data.activities.filter((a) => a.groupId !== groupId);
  db.save();

  broadcastToUsers(memberIds, 'group:deleted', {
    groupId,
    groupName: group.name,
    actorId: req.user.id,
  });

  res.json({ ok: true });
});

// ========================
// MEMBER MANAGEMENT
// ========================
app.patch('/api/groups/:groupId/members/:userId', requireAuth, (req, res) => {
  const { groupId, userId } = req.params;
  const group = db.data.groups.find((g) => g.id === groupId);
  if (!group) return res.status(404).json({ error: 'Group not found.' });

  if (db.getRole(groupId, req.user.id) !== 'owner') {
    return res.status(403).json({ error: 'Only the group owner can change member roles.' });
  }
  const targetRole = req.body?.role;
  if (targetRole !== 'admin' && targetRole !== 'member') {
    return res.status(400).json({ error: 'Role must be admin or member.' });
  }
  const membership = db.data.memberships.find((m) => m.groupId === groupId && m.userId === userId);
  if (!membership) return res.status(404).json({ error: 'Member not found.' });
  if (membership.role === 'owner') {
    return res.status(400).json({ error: 'Cannot change the owner role.' });
  }

  membership.role = targetRole;
  const targetUser = db.data.users.find((u) => u.id === userId);
  const activity = db.addActivity({
    groupId,
    actorId: req.user.id,
    type: 'role_changed',
    message: `made ${targetUser?.name || 'a member'} ${targetRole === 'admin' ? 'an admin' : 'a member'}`,
  });
  db.save();

  for (const memberId of db.groupMemberIds(groupId)) {
    broadcastToUsers([memberId], 'group:updated', {
      group: db.serializeGroup(group, memberId),
    });
  }
  broadcastToGroup(groupId, 'activity:created', { activity: db.serializeActivity(activity) });

  res.json({ group: db.serializeGroup(group, req.user.id) });
});

app.delete('/api/groups/:groupId/members/:userId', requireAuth, (req, res) => {
  const { groupId, userId } = req.params;
  const group = db.data.groups.find((g) => g.id === groupId);
  if (!group) return res.status(404).json({ error: 'Group not found.' });

  const myRole = db.getRole(groupId, req.user.id);
  if (!myRole) return res.status(403).json({ error: 'Not a member of this group.' });

  const targetMembership = db.data.memberships.find((m) => m.groupId === groupId && m.userId === userId);
  if (!targetMembership) return res.status(404).json({ error: 'Member not found.' });

  const isSelf = userId === req.user.id;
  if (isSelf && targetMembership.role === 'owner') {
    return res.status(400).json({ error: 'Owners cannot leave their group. Delete the group instead.' });
  }
  if (!isSelf) {
    if (myRole === 'member') {
      return res.status(403).json({ error: 'Only owners or admins can remove members.' });
    }
    if (targetMembership.role === 'owner' || (myRole === 'admin' && targetMembership.role === 'admin')) {
      return res.status(403).json({ error: 'You cannot remove this member.' });
    }
  }

  db.data.memberships = db.data.memberships.filter(
    (m) => !(m.groupId === groupId && m.userId === userId)
  );
  // Unassign tasks owned by the removed member in this group
  for (const t of db.data.tasks) {
    if (t.groupId === groupId && t.assigneeId === userId) {
      t.assigneeId = null;
      t.updatedAt = new Date().toISOString();
    }
  }

  const targetUser = db.data.users.find((u) => u.id === userId);
  const activity = db.addActivity({
    groupId,
    actorId: req.user.id,
    type: isSelf ? 'member_left' : 'member_removed',
    message: isSelf ? 'left the group' : `removed ${targetUser?.name || 'a member'} from the group`,
  });
  db.save();

  broadcastToUsers([userId], 'group:deleted', {
    groupId,
    groupName: group.name,
    actorId: req.user.id,
    removed: !isSelf,
  });

  const remaining = db.groupMemberIds(groupId);
  for (const memberId of remaining) {
    broadcastToUsers([memberId], 'group:updated', {
      group: db.serializeGroup(group, memberId),
    });
  }
  broadcastToUsers(remaining, 'activity:created', { activity: db.serializeActivity(activity) });

  res.json({ ok: true });
});

// ========================
// TASK ROUTES
// ========================
app.post('/api/groups/:groupId/tasks', requireAuth, (req, res) => {
  const { groupId } = req.params;
  if (!db.isMember(groupId, req.user.id)) {
    return res.status(403).json({ error: 'You do not have access to this group.' });
  }
  const group = db.data.groups.find((g) => g.id === groupId);
  const title = String(req.body?.title || '').trim();
  if (!title) {
    return res.status(400).json({ error: 'Task title is required.' });
  }

  const description = String(req.body?.description || '').trim().slice(0, 600);
  const priority = VALID_PRIORITIES.has(req.body?.priority) ? req.body.priority : 'medium';
  const dueDate = req.body?.dueDate ? String(req.body.dueDate).slice(0, 10) : null;
  const dueTime = req.body?.dueTime ? String(req.body.dueTime).slice(0, 5) : null;
  const tag = req.body?.tag ? String(req.body.tag).trim().toLowerCase().slice(0, 20) : null;
  const assigneeId =
    req.body?.assigneeId && db.isMember(groupId, req.body.assigneeId)
      ? req.body.assigneeId
      : null;

  const now = new Date().toISOString();
  const task = {
    id: uid('tsk'),
    groupId,
    title: title.slice(0, 120),
    description,
    priority,
    dueDate,
    dueTime,
    tag,
    assigneeId,
    completed: false,
    completedAt: null,
    completedBy: null,
    createdBy: req.user.id,
    reactions: {},
    createdAt: now,
    updatedAt: now,
  };

  db.data.tasks.unshift(task);
  const assignee = assigneeId ? db.data.users.find((u) => u.id === assigneeId) : null;
  const activity = db.addActivity({
    groupId,
    actorId: req.user.id,
    type: 'task_created',
    message: assignee && assignee.id !== req.user.id
      ? `added "${task.title}" for ${assignee.name.split(' ')[0]}`
      : `added "${task.title}"`,
    meta: { taskId: task.id, taskTitle: task.title },
  });
  db.save();

  const serializedActivity = db.serializeActivity(activity);
  broadcastToGroup(groupId, 'task:created', {
    task,
    actorId: req.user.id,
    notice: `${req.user.name.split(' ')[0]} added "${task.title}" in ${group.name}`,
  });
  broadcastToGroup(groupId, 'activity:created', { activity: serializedActivity });

  res.status(201).json({ task, activity: serializedActivity });
});

app.patch('/api/tasks/:taskId', requireAuth, (req, res) => {
  const task = db.data.tasks.find((t) => t.id === req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  if (!db.isMember(task.groupId, req.user.id)) {
    return res.status(403).json({ error: 'You do not have access to this task.' });
  }
  const group = db.data.groups.find((g) => g.id === task.groupId);

  const prevCompleted = task.completed;
  const prevAssignee = task.assigneeId;

  if (req.body?.title !== undefined) {
    const title = String(req.body.title).trim();
    if (!title) return res.status(400).json({ error: 'Task title cannot be empty.' });
    task.title = title.slice(0, 120);
  }
  if (req.body?.description !== undefined) {
    task.description = String(req.body.description).trim().slice(0, 600);
  }
  if (req.body?.priority !== undefined && VALID_PRIORITIES.has(req.body.priority)) {
    task.priority = req.body.priority;
  }
  if (req.body?.dueDate !== undefined) {
    task.dueDate = req.body.dueDate ? String(req.body.dueDate).slice(0, 10) : null;
  }
  if (req.body?.dueTime !== undefined) {
    task.dueTime = req.body.dueTime ? String(req.body.dueTime).slice(0, 5) : null;
  }
  if (req.body?.tag !== undefined) {
    task.tag = req.body.tag ? String(req.body.tag).trim().toLowerCase().slice(0, 20) : null;
  }
  if (req.body?.assigneeId !== undefined) {
    if (!req.body.assigneeId) {
      task.assigneeId = null;
    } else if (db.isMember(task.groupId, req.body.assigneeId)) {
      task.assigneeId = req.body.assigneeId;
    }
  }
  if (typeof req.body?.completed === 'boolean') {
    task.completed = req.body.completed;
    task.completedAt = task.completed ? new Date().toISOString() : null;
    task.completedBy = task.completed ? req.user.id : null;
  }

  task.updatedAt = new Date().toISOString();

  let activityType = 'task_updated';
  let activityMsg = `edited "${task.title}"`;
  let notice = null;

  if (task.completed !== prevCompleted) {
    if (task.completed) {
      activityType = 'task_completed';
      activityMsg = `completed "${task.title}"`;
      notice = `${req.user.name.split(' ')[0]} checked off "${task.title}" ✨`;
    } else {
      activityType = 'task_reopened';
      activityMsg = `reopened "${task.title}"`;
    }
  } else if (task.assigneeId !== prevAssignee) {
    const newAssignee = task.assigneeId ? db.data.users.find((u) => u.id === task.assigneeId) : null;
    activityType = 'task_assigned';
    activityMsg = newAssignee
      ? `assigned "${task.title}" to ${newAssignee.name.split(' ')[0]}`
      : `unassigned "${task.title}"`;
  }

  const activity = db.addActivity({
    groupId: task.groupId,
    actorId: req.user.id,
    type: activityType,
    message: activityMsg,
    meta: { taskId: task.id, taskTitle: task.title },
  });
  db.save();

  const serializedActivity = db.serializeActivity(activity);
  broadcastToGroup(task.groupId, 'task:updated', {
    task,
    actorId: req.user.id,
    toggled: task.completed !== prevCompleted,
    notice,
    groupName: group?.name,
  });
  broadcastToGroup(task.groupId, 'activity:created', { activity: serializedActivity });

  res.json({ task, activity: serializedActivity });
});

app.post('/api/tasks/:taskId/react', requireAuth, (req, res) => {
  const task = db.data.tasks.find((t) => t.id === req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  if (!db.isMember(task.groupId, req.user.id)) {
    return res.status(403).json({ error: 'You do not have access to this task.' });
  }
  const emoji = String(req.body?.emoji || '').trim().slice(0, 4);
  if (!emoji) return res.status(400).json({ error: 'Emoji is required.' });

  task.reactions ||= {};
  const list = Array.isArray(task.reactions[emoji]) ? [...task.reactions[emoji]] : [];
  const idx = list.indexOf(req.user.id);
  if (idx >= 0) {
    list.splice(idx, 1);
  } else {
    list.push(req.user.id);
  }
  if (list.length === 0) {
    delete task.reactions[emoji];
  } else {
    task.reactions[emoji] = list;
  }
  task.updatedAt = new Date().toISOString();
  db.save();

  broadcastToGroup(task.groupId, 'task:updated', {
    task,
    actorId: req.user.id,
    reaction: true,
  });

  res.json({ task });
});

app.delete('/api/tasks/:taskId', requireAuth, (req, res) => {
  const task = db.data.tasks.find((t) => t.id === req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  if (!db.isMember(task.groupId, req.user.id)) {
    return res.status(403).json({ error: 'You do not have access to this task.' });
  }

  db.data.tasks = db.data.tasks.filter((t) => t.id !== task.id);
  const activity = db.addActivity({
    groupId: task.groupId,
    actorId: req.user.id,
    type: 'task_deleted',
    message: `deleted "${task.title}"`,
    meta: { taskId: task.id, taskTitle: task.title },
  });
  db.save();

  const serializedActivity = db.serializeActivity(activity);
  broadcastToGroup(task.groupId, 'task:deleted', {
    taskId: task.id,
    groupId: task.groupId,
    actorId: req.user.id,
  });
  broadcastToGroup(task.groupId, 'activity:created', { activity: serializedActivity });

  res.json({ ok: true });
});

// ========================
// ACTIVITY ROUTES
// ========================
app.get('/api/activity', requireAuth, (req, res) => {
  const groupIds = new Set(db.userGroups(req.user.id).map((g) => g.id));
  const filterGroup = req.query?.groupId;
  const activities = db.data.activities
    .filter((a) => {
      if (!groupIds.has(a.groupId)) return false;
      if (filterGroup && a.groupId !== filterGroup) return false;
      return true;
    })
    .slice(0, 100)
    .map((a) => db.serializeActivity(a));
  res.json({ activities });
});

// Serve built frontend in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(DIST_DIR, 'index.html'));
    }
    next();
  });
}

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Something went wrong on our end.' });
});

app.listen(PORT, () => {
  console.log(`WeDo server running on http://localhost:${PORT}`);
});
