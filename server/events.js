import { db } from './db.js';

// Map of userId -> Set<Response>
const clients = new Map();

export function addClient(userId, res) {
  if (!clients.has(userId)) {
    clients.set(userId, new Set());
  }
  clients.get(userId).add(res);
}

export function removeClient(userId, res) {
  const set = clients.get(userId);
  if (!set) return;
  set.delete(res);
  if (set.size === 0) clients.delete(userId);
}

function sendSse(res, event, data) {
  try {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  } catch {
    // Ignore closed sockets; cleanup happens on req close
  }
}

export function broadcastToUsers(userIds, event, payload) {
  const uniqueIds = new Set(userIds);
  for (const uid of uniqueIds) {
    const set = clients.get(uid);
    if (!set) continue;
    for (const res of set) {
      sendSse(res, event, payload);
    }
  }
}

export function broadcastToGroup(groupId, event, payload, extraUserIds = []) {
  const memberIds = db.groupMemberIds(groupId);
  broadcastToUsers([...memberIds, ...extraUserIds], event, payload);
}

export function heartbeat() {
  for (const set of clients.values()) {
    for (const res of set) {
      try {
        res.write(': ping\n\n');
      } catch {
        // Ignore closed socket
      }
    }
  }
}

export function connectedCount() {
  let total = 0;
  for (const set of clients.values()) total += set.size;
  return total;
}
