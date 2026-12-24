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

function isoOffsetDays(days, time = null) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return time ? `${yyyy}-${mm}-${dd}` : `${yyyy}-${mm}-${dd}`;
}

function isoMinutesAgo(mins) {
  return new Date(Date.now() - mins * 60 * 1000).toISOString();
}

function createSeedData() {
  const now = new Date().toISOString();
  const mayaId = 'usr_maya_demo';
  const leoId = 'usr_leo_demo';
  const chloeId = 'usr_chloe_demo';
  const samId = 'usr_sam_demo';

  const demoPass = hashPassword('demo1234');

  const users = [
    {
      id: mayaId,
      name: 'Maya Lin',
      handle: 'mayalin',
      email: 'maya@wedo.app',
      passwordHash: demoPass,
      avatarEmoji: '🌸',
      colorTheme: 'blush',
      createdAt: isoMinutesAgo(60 * 24 * 14),
    },
    {
      id: leoId,
      name: 'Leo Rivera',
      handle: 'leoriv',
      email: 'leo@wedo.app',
      passwordHash: demoPass,
      avatarEmoji: '🎧',
      colorTheme: 'sky',
      createdAt: isoMinutesAgo(60 * 24 * 13),
    },
    {
      id: chloeId,
      name: 'Chloe Park',
      handle: 'chloep',
      email: 'chloe@wedo.app',
      passwordHash: demoPass,
      avatarEmoji: '🍵',
      colorTheme: 'matcha',
      createdAt: isoMinutesAgo(60 * 24 * 12),
    },
    {
      id: samId,
      name: 'Sam Patel',
      handle: 'sampatel',
      email: 'sam@wedo.app',
      passwordHash: demoPass,
      avatarEmoji: '🪩',
      colorTheme: 'lavender',
      createdAt: isoMinutesAgo(60 * 24 * 11),
    },
  ];

  const aptId = 'grp_apt4b';
  const crewId = 'grp_crew';
  const coupleId = 'grp_couple';
  const famId = 'grp_fam';

  const groups = [
    {
      id: aptId,
      name: 'Apt 4B',
      description: 'Groceries, bills, and keeping the living room vaguely presentable.',
      emoji: '🏠',
      category: 'Roommates',
      theme: 'peach',
      inviteCode: 'apt4-home',
      inviteEnabled: true,
      ownerId: mayaId,
      createdAt: isoMinutesAgo(60 * 24 * 10),
      updatedAt: now,
    },
    {
      id: crewId,
      name: 'Sunday Crew',
      description: 'Weekend plans, matcha runs, and the big coastal road trip.',
      emoji: '🪩',
      category: 'Friends',
      theme: 'lavender',
      inviteCode: 'crew-vibe',
      inviteEnabled: true,
      ownerId: samId,
      createdAt: isoMinutesAgo(60 * 24 * 9),
      updatedAt: now,
    },
    {
      id: coupleId,
      name: 'Us Two',
      description: 'Cute date ideas, bucket list spots, and tiny life admin.',
      emoji: '🍓',
      category: 'Couples',
      theme: 'blush',
      inviteCode: 'date-club',
      inviteEnabled: true,
      ownerId: mayaId,
      createdAt: isoMinutesAgo(60 * 24 * 8),
      updatedAt: now,
    },
    {
      id: famId,
      name: 'Fam Squad',
      description: 'Sunday dinners, birthday surprises, and checking on Mochi.',
      emoji: '🌿',
      category: 'Family',
      theme: 'matcha',
      inviteCode: 'fam4-ever',
      inviteEnabled: true,
      ownerId: chloeId,
      createdAt: isoMinutesAgo(60 * 24 * 7),
      updatedAt: now,
    },
  ];

  const memberships = [
    { id: uid('mem'), groupId: aptId, userId: mayaId, role: 'owner', joinedAt: isoMinutesAgo(60 * 24 * 10) },
    { id: uid('mem'), groupId: aptId, userId: leoId, role: 'admin', joinedAt: isoMinutesAgo(60 * 24 * 9) },
    { id: uid('mem'), groupId: aptId, userId: chloeId, role: 'member', joinedAt: isoMinutesAgo(60 * 24 * 8) },

    { id: uid('mem'), groupId: crewId, userId: samId, role: 'owner', joinedAt: isoMinutesAgo(60 * 24 * 9) },
    { id: uid('mem'), groupId: crewId, userId: mayaId, role: 'admin', joinedAt: isoMinutesAgo(60 * 24 * 9) },
    { id: uid('mem'), groupId: crewId, userId: leoId, role: 'member', joinedAt: isoMinutesAgo(60 * 24 * 8) },
    { id: uid('mem'), groupId: crewId, userId: chloeId, role: 'member', joinedAt: isoMinutesAgo(60 * 24 * 8) },

    { id: uid('mem'), groupId: coupleId, userId: mayaId, role: 'owner', joinedAt: isoMinutesAgo(60 * 24 * 8) },
    { id: uid('mem'), groupId: coupleId, userId: leoId, role: 'member', joinedAt: isoMinutesAgo(60 * 24 * 8) },

    { id: uid('mem'), groupId: famId, userId: chloeId, role: 'owner', joinedAt: isoMinutesAgo(60 * 24 * 7) },
    { id: uid('mem'), groupId: famId, userId: mayaId, role: 'member', joinedAt: isoMinutesAgo(60 * 24 * 7) },
    { id: uid('mem'), groupId: famId, userId: samId, role: 'member', joinedAt: isoMinutesAgo(60 * 24 * 6) },
  ];

  const tasks = [
    {
      id: 'tsk_1',
      groupId: aptId,
      title: 'Restock oat milk, eggs & chili crisp',
      description: 'Grab the barista oat milk from Trader Joe’s if they have it. Also need paper towels!',
      priority: 'high',
      dueDate: isoOffsetDays(0),
      dueTime: '19:30',
      tag: 'groceries',
      assigneeId: mayaId,
      completed: false,
      completedAt: null,
      completedBy: null,
      createdBy: chloeId,
      reactions: { '🙏': [leoId, chloeId] },
      createdAt: isoMinutesAgo(180),
      updatedAt: isoMinutesAgo(120),
    },
    {
      id: 'tsk_2',
      groupId: aptId,
      title: 'Split Wi-Fi & electric bill',
      description: 'ConEd came out to $114.40 this month. Upload screenshot once settled.',
      priority: 'medium',
      dueDate: isoOffsetDays(1),
      dueTime: '12:00',
      tag: 'bills',
      assigneeId: leoId,
      completed: false,
      completedAt: null,
      completedBy: null,
      createdBy: mayaId,
      reactions: { '💸': [mayaId] },
      createdAt: isoMinutesAgo(360),
      updatedAt: isoMinutesAgo(360),
    },
    {
      id: 'tsk_3',
      groupId: aptId,
      title: 'Water the monstera & pothos',
      description: 'Check top soil first — the monstera got moody last week.',
      priority: 'low',
      dueDate: isoOffsetDays(0),
      dueTime: null,
      tag: 'plants',
      assigneeId: chloeId,
      completed: true,
      completedAt: isoMinutesAgo(42),
      completedBy: chloeId,
      createdBy: mayaId,
      reactions: { '🌿': [mayaId, leoId], '👏': [mayaId] },
      createdAt: isoMinutesAgo(900),
      updatedAt: isoMinutesAgo(42),
    },
    {
      id: 'tsk_4',
      groupId: crewId,
      title: 'Drop 3 songs into the road trip playlist',
      description: 'Windows-down golden hour energy only.',
      priority: 'low',
      dueDate: isoOffsetDays(2),
      dueTime: null,
      tag: 'vibes',
      assigneeId: mayaId,
      completed: false,
      completedAt: null,
      completedBy: null,
      createdBy: samId,
      reactions: { '🔥': [samId, leoId] },
      createdAt: isoMinutesAgo(240),
      updatedAt: isoMinutesAgo(240),
    },
    {
      id: 'tsk_5',
      groupId: crewId,
      title: 'Book Sunday brunch table for 4',
      description: 'Try Café Luna around 11:30am or fallback to Sunny Side.',
      priority: 'high',
      dueDate: isoOffsetDays(0),
      dueTime: '20:00',
      tag: 'plans',
      assigneeId: samId,
      completed: false,
      completedAt: null,
      completedBy: null,
      createdBy: samId,
      reactions: { '❤️': [mayaId, chloeId] },
      createdAt: isoMinutesAgo(300),
      updatedAt: isoMinutesAgo(300),
    },
    {
      id: 'tsk_6',
      groupId: crewId,
      title: 'Pick up two packs of Instax film',
      description: 'Best Buy or Target on 4th usually stocks the twin pack.',
      priority: 'medium',
      dueDate: isoOffsetDays(3),
      dueTime: null,
      tag: 'trip',
      assigneeId: leoId,
      completed: true,
      completedAt: isoMinutesAgo(95),
      completedBy: leoId,
      createdBy: chloeId,
      reactions: { '👏': [mayaId, samId, chloeId] },
      createdAt: isoMinutesAgo(1400),
      updatedAt: isoMinutesAgo(95),
    },
    {
      id: 'tsk_7',
      groupId: coupleId,
      title: 'Reserve Friday night pottery workshop',
      description: 'Wheel-throwing intro at ClayHaus — 7pm slots look open!',
      priority: 'high',
      dueDate: isoOffsetDays(0),
      dueTime: '18:00',
      tag: 'date night',
      assigneeId: mayaId,
      completed: false,
      completedAt: null,
      completedBy: null,
      createdBy: leoId,
      reactions: { '❤️': [leoId] },
      createdAt: isoMinutesAgo(110),
      updatedAt: isoMinutesAgo(110),
    },
    {
      id: 'tsk_8',
      groupId: coupleId,
      title: 'Save favorite ramen spots to shared map',
      description: 'Need a cozy rainy-day backup for next weekend.',
      priority: 'low',
      dueDate: isoOffsetDays(4),
      dueTime: null,
      tag: 'food',
      assigneeId: leoId,
      completed: false,
      completedAt: null,
      completedBy: null,
      createdBy: mayaId,
      reactions: {},
      createdAt: isoMinutesAgo(500),
      updatedAt: isoMinutesAgo(500),
    },
    {
      id: 'tsk_9',
      groupId: famId,
      title: 'Wrap Mom’s ceramic matcha bowl',
      description: 'Kraft paper + green ribbon is in the hallway closet.',
      priority: 'medium',
      dueDate: isoOffsetDays(1),
      dueTime: '17:00',
      tag: 'gifts',
      assigneeId: mayaId,
      completed: false,
      completedAt: null,
      completedBy: null,
      createdBy: chloeId,
      reactions: { '🍵': [chloeId, samId] },
      createdAt: isoMinutesAgo(400),
      updatedAt: isoMinutesAgo(400),
    },
    {
      id: 'tsk_10',
      groupId: famId,
      title: 'Book Mochi’s yearly vet checkup',
      description: 'Call Dr. Kim — ask for a morning slot before work.',
      priority: 'medium',
      dueDate: isoOffsetDays(2),
      dueTime: null,
      tag: 'pets',
      assigneeId: samId,
      completed: true,
      completedAt: isoMinutesAgo(210),
      completedBy: samId,
      createdBy: chloeId,
      reactions: { '🐶': [mayaId, chloeId] },
      createdAt: isoMinutesAgo(1900),
      updatedAt: isoMinutesAgo(210),
    },
  ];

  const activities = [
    {
      id: uid('act'),
      groupId: aptId,
      actorId: chloeId,
      type: 'task_completed',
      message: 'completed "Water the monstera & pothos"',
      meta: { taskId: 'tsk_3', taskTitle: 'Water the monstera & pothos' },
      createdAt: isoMinutesAgo(42),
    },
    {
      id: uid('act'),
      groupId: crewId,
      actorId: leoId,
      type: 'task_completed',
      message: 'completed "Pick up two packs of Instax film"',
      meta: { taskId: 'tsk_6', taskTitle: 'Pick up two packs of Instax film' },
      createdAt: isoMinutesAgo(95),
    },
    {
      id: uid('act'),
      groupId: coupleId,
      actorId: leoId,
      type: 'task_created',
      message: 'added "Reserve Friday night pottery workshop" for Maya',
      meta: { taskId: 'tsk_7', taskTitle: 'Reserve Friday night pottery workshop' },
      createdAt: isoMinutesAgo(110),
    },
    {
      id: uid('act'),
      groupId: aptId,
      actorId: chloeId,
      type: 'task_created',
      message: 'added "Restock oat milk, eggs & chili crisp"',
      meta: { taskId: 'tsk_1', taskTitle: 'Restock oat milk, eggs & chili crisp' },
      createdAt: isoMinutesAgo(180),
    },
    {
      id: uid('act'),
      groupId: famId,
      actorId: samId,
      type: 'task_completed',
      message: 'completed "Book Mochi’s yearly vet checkup"',
      meta: { taskId: 'tsk_10', taskTitle: 'Book Mochi’s yearly vet checkup' },
      createdAt: isoMinutesAgo(210),
    },
    {
      id: uid('act'),
      groupId: crewId,
      actorId: samId,
      type: 'task_created',
      message: 'added "Drop 3 songs into the road trip playlist"',
      meta: { taskId: 'tsk_4', taskTitle: 'Drop 3 songs into the road trip playlist' },
      createdAt: isoMinutesAgo(240),
    },
  ];

  return {
    users,
    sessions: [],
    groups,
    memberships,
    tasks,
    activities,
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
    this.data = createSeedData();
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
