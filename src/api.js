const TOKEN_KEY = 'wedo_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage quota errors
  }
}

export async function apiRequest(path, { method = 'GET', body } = {}) {
  const token = getStoredToken();
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(path, {
    method,
    headers,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  getMe: () => apiRequest('/api/me'),
  signup: (payload) => apiRequest('/api/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/api/auth/login', { method: 'POST', body: payload }),
  demoLogin: () => apiRequest('/api/auth/demo', { method: 'POST' }),
  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
  updateProfile: (payload) => apiRequest('/api/me', { method: 'PATCH', body: payload }),

  getInvite: (code) => apiRequest(`/api/invites/${encodeURIComponent(code)}`),
  joinInvite: (code) => apiRequest(`/api/invites/${encodeURIComponent(code)}/join`, { method: 'POST' }),

  createGroup: (payload) => apiRequest('/api/groups', { method: 'POST', body: payload }),
  updateGroup: (groupId, payload) =>
    apiRequest(`/api/groups/${encodeURIComponent(groupId)}`, { method: 'PATCH', body: payload }),
  deleteGroup: (groupId) =>
    apiRequest(`/api/groups/${encodeURIComponent(groupId)}`, { method: 'DELETE' }),
  regenerateInvite: (groupId) =>
    apiRequest(`/api/groups/${encodeURIComponent(groupId)}/invite/regenerate`, { method: 'POST' }),

  updateMemberRole: (groupId, userId, role) =>
    apiRequest(`/api/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      body: { role },
    }),
  removeMember: (groupId, userId) =>
    apiRequest(`/api/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    }),

  createTask: (groupId, payload) =>
    apiRequest(`/api/groups/${encodeURIComponent(groupId)}/tasks`, { method: 'POST', body: payload }),
  updateTask: (taskId, payload) =>
    apiRequest(`/api/tasks/${encodeURIComponent(taskId)}`, { method: 'PATCH', body: payload }),
  deleteTask: (taskId) =>
    apiRequest(`/api/tasks/${encodeURIComponent(taskId)}`, { method: 'DELETE' }),
  toggleReaction: (taskId, emoji) =>
    apiRequest(`/api/tasks/${encodeURIComponent(taskId)}/react`, { method: 'POST', body: { emoji } }),

  getActivity: (groupId) =>
    apiRequest(groupId ? `/api/activity?groupId=${encodeURIComponent(groupId)}` : '/api/activity'),
};

export function subscribeEvents(handlers, onStatusChange) {
  const token = getStoredToken();
  const url = token ? `/api/events?token=${encodeURIComponent(token)}` : '/api/events';
  const es = new EventSource(url, { withCredentials: true });

  es.onopen = () => onStatusChange?.('live');
  es.onerror = () => onStatusChange?.('reconnecting');

  for (const [eventName, fn] of Object.entries(handlers)) {
    es.addEventListener(eventName, (ev) => {
      try {
        fn(JSON.parse(ev.data));
      } catch (err) {
        console.error('Failed to parse SSE event', eventName, err);
      }
    });
  }

  return () => es.close();
}
