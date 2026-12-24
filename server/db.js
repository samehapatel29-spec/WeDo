import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'wedo.json');

export function uid(prefix = 'id') {
  return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
}

export function generateInviteCode() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(8);
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function createEmptyData() {
  return {
    users: [],
    sessions: [],
    groups: [],
    memberships: [],
    tasks: [],
    activities: [],
  };
}

class JsonStore {
  constructor() {
    this.data = null;
    this.load();
  }

  load() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        this.data = JSON.parse(raw);
        this.data.users ||= [];
        this.data.sessions ||= [];
        this.data.groups ||= [];
        this.data.memberships ||= [];
        this.data.tasks ||= [];
        this.data.activities ||= [];
        return;
      } catch (err) {
        console.error('Failed to read DB file, recreating seed DB:', err.message);
      }
    }
    this.data = createEmptyData();
    this.save();
  }

  save() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${DB_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(this.data, null, 2), 'utf-8');
    fs.renameSync(tmpPath, DB_PATH);
  }

  publicUser(user) {
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      handle: user.handle,
      email: user.email,
      avatarEmoji: user.avatarEmoji,
      colorTheme: user.colorTheme,
      createdAt: user.createdAt,
    };
  }

  userGroups(userId) {
    const memberMap = new Map();
    for (const m of this.data.memberships) {
      if (m.userId === userId) memberMap.set(m.groupId, m);
    }
    return this.data.groups
      .filter((g) => memberMap.has(g.id))
      .map((g) => this.serializeGroup(g, userId));
  }

  serializeGroup(group, viewerId) {
    const members = this.data.memberships
      .filter((m) => m.groupId === group.id)
      .map((m) => {
        const user = this.data.users.find((u) => u.id === m.userId);
        if (!user) return null;
        const completedCount = this.data.tasks.filter(
          (t) => t.groupId === group.id && t.completed && t.completedBy === m.userId
        ).length;
        const assignedCount = this.data.tasks.filter(
          (t) => t.groupId === group.id && !t.completed && t.assigneeId === m.userId
        ).length;
        return {
          id: user.id,
          name: user.name,
          handle: user.handle,
          avatarEmoji: user.avatarEmoji,
          colorTheme: user.colorTheme,
          role: m.role,
          joinedAt: m.joinedAt,
          completedCount,
          assignedCount,
        };
      })
      .filter(Boolean)
      .sort((a, b) => {
        const rank = { owner: 0, admin: 1, member: 2 };
        return (rank[a.role] ?? 3) - (rank[b.role] ?? 3);
      });

    const groupTasks = this.data.tasks.filter((t) => t.groupId === group.id);
    const completedTasks = groupTasks.filter((t) => t.completed).length;
    const myMembership = this.data.memberships.find(
      (m) => m.groupId === group.id && m.userId === viewerId
    );

    return {
      ...group,
      myRole: myMembership?.role || 'member',
      memberCount: members.length,
      members,
      stats: {
        totalTasks: groupTasks.length,
        completedTasks,
        activeTasks: groupTasks.length - completedTasks,
      },
    };
  }

  addActivity({ groupId, actorId, type, message, meta = {} }) {
    const activity = {
      id: uid('act'),
      groupId,
      actorId,
      type,
      message,
      meta,
      createdAt: new Date().toISOString(),
    };
    this.data.activities.unshift(activity);
    // Keep last 400 activities to prevent unbounded file growth
    if (this.data.activities.length > 400) {
      this.data.activities = this.data.activities.slice(0, 400);
    }
    return activity;
  }

  serializeActivity(act) {
    const actor = this.data.users.find((u) => u.id === act.actorId);
    const group = this.data.groups.find((g) => g.id === act.groupId);
    return {
      ...act,
      actor: actor
        ? {
            id: actor.id,
            name: actor.name,
            handle: actor.handle,
            avatarEmoji: actor.avatarEmoji,
            colorTheme: actor.colorTheme,
          }
        : { id: act.actorId, name: 'Former member', handle: 'left', avatarEmoji: '👋', colorTheme: 'sky' },
      group: group
        ? { id: group.id, name: group.name, emoji: group.emoji, theme: group.theme }
        : null,
    };
  }

  isMember(groupId, userId) {
    return this.data.memberships.some((m) => m.groupId === groupId && m.userId === userId);
  }

  getRole(groupId, userId) {
    return this.data.memberships.find((m) => m.groupId === groupId && m.userId === userId)?.role || null;
  }

  groupMemberIds(groupId) {
    return this.data.memberships.filter((m) => m.groupId === groupId).map((m) => m.userId);
  }

  purgeExpiredSessions() {
    const now = Date.now();
    const before = this.data.sessions.length;
    this.data.sessions = this.data.sessions.filter((s) => s.expiresAt > now);
    if (this.data.sessions.length !== before) {
      this.save();
    }
  }
}

export const db = new JsonStore();
