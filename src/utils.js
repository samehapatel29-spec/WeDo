export const THEMES = {
  matcha: {
    key: 'matcha',
    label: 'Matcha',
    bg: '#E6F3EB',
    soft: '#F2F9F5',
    border: '#CBE5D5',
    text: '#225941',
    accent: '#2F7A59',
    dot: '#4DA67E',
  },
  lavender: {
    key: 'lavender',
    label: 'Lavender',
    bg: '#EFEAFF',
    soft: '#F7F4FF',
    border: '#DDD2FF',
    text: '#4E32AD',
    accent: '#6847D9',
    dot: '#8D72EE',
  },
  peach: {
    key: 'peach',
    label: 'Peach',
    bg: '#FFEBE0',
    soft: '#FFF5EF',
    border: '#FCD5BF',
    text: '#AE411F',
    accent: '#D85A33',
    dot: '#F07D58',
  },
  sky: {
    key: 'sky',
    label: 'Sky',
    bg: '#E3F2FF',
    soft: '#F2F9FF',
    border: '#C5E2FD',
    text: '#1B5A96',
    accent: '#2877C2',
    dot: '#56A0E6',
  },
  butter: {
    key: 'butter',
    label: 'Butter',
    bg: '#FFF4C8',
    soft: '#FFFBE8',
    border: '#F5E193',
    text: '#825F00',
    accent: '#B58500',
    dot: '#E0AE1B',
  },
  blush: {
    key: 'blush',
    label: 'Blush',
    bg: '#FFE6EF',
    soft: '#FFF3F8',
    border: '#FACBDB',
    text: '#A12650',
    accent: '#CC386A',
    dot: '#E86591',
  },
};

export const THEME_LIST = Object.values(THEMES);

export function getTheme(key) {
  return THEMES[key] || THEMES.lavender;
}

export const PRIORITIES = {
  low: {
    key: 'low',
    label: 'Chill',
    bg: '#E8F4ED',
    text: '#226347',
    dot: '#3C9B71',
    rank: 2,
  },
  medium: {
    key: 'medium',
    label: 'Soon',
    bg: '#FFF3D1',
    text: '#8C6200',
    dot: '#D99B00',
    rank: 1,
  },
  high: {
    key: 'high',
    label: 'Urgent',
    bg: '#FFE5E1',
    text: '#B73222',
    dot: '#E04D3B',
    rank: 0,
  },
};

export const GROUP_CATEGORIES = [
  { label: 'Friends', emoji: '🪩' },
  { label: 'Roommates', emoji: '🏠' },
  { label: 'Couples', emoji: '🍓' },
  { label: 'Family', emoji: '🌿' },
  { label: 'Travel', emoji: '✈️' },
  { label: 'Study', emoji: '📚' },
  { label: 'Fitness', emoji: '⚡' },
  { label: 'Project', emoji: '🎨' },
];

export const EMOJI_CHOICES = [
  '🏠', '🪩', '🍓', '🌿', '✈️', '☕', '🎧', '🌸',
  '🍵', '✨', '🔥', '🐶', '🎨', '📚', '🍜', '⚡',
  '🌙', '🛍️', '🎉', '💫', '🏖️', '🧸', '🎯', '🪴',
];

export const QUICK_REACTIONS = ['🔥', '👏', '❤️', '🙏', '😂', '✨'];

export function getTodayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getOffsetDateISO(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatDueBadge(dueDate, dueTime, completed = false) {
  if (!dueDate) return null;
  const today = getTodayISO();
  const tomorrow = getOffsetDateISO(1);

  let label = '';
  let state = 'upcoming';

  if (dueDate < today) {
    state = completed ? 'done' : 'overdue';
    const dt = new Date(`${dueDate}T12:00:00`);
    label = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } else if (dueDate === today) {
    state = completed ? 'done' : 'today';
    label = 'Today';
  } else if (dueDate === tomorrow) {
    state = 'tomorrow';
    label = 'Tomorrow';
  } else {
    const dt = new Date(`${dueDate}T12:00:00`);
    label = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  if (dueTime) {
    const [h, m] = dueTime.split(':').map(Number);
    if (!Number.isNaN(h) && !Number.isNaN(m)) {
      const ampm = h >= 12 ? 'pm' : 'am';
      const h12 = h % 12 || 12;
      label += ` · ${h12}${m > 0 ? `:${String(m).padStart(2, '0')}` : ''}${ampm}`;
    }
  }

  return { label, state };
}

export function timeAgo(iso) {
  if (!iso) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 45) return 'just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 5) return 'Still up';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 22) return 'Good evening';
  return 'Late night mode';
}

export function inviteUrlForCode(code) {
  return `${window.location.origin}/invite/${code}`;
}

export async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  try {
    document.execCommand('copy');
    return true;
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

export function getInitials(name = '?') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}
