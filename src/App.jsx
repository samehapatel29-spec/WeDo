import React, { useState, useEffect, useCallback, useRef } from 'react';
import { api, setStoredToken, subscribeEvents } from './api.js';
import { Logo } from './components/Logo.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { MobileNav } from './components/MobileNav.jsx';
import { AuthView } from './components/AuthView.jsx';
import { InviteView } from './components/InviteView.jsx';
import { DashboardView } from './components/DashboardView.jsx';
import { GroupView } from './components/GroupView.jsx';
import { GroupsDirectoryView } from './components/GroupsDirectoryView.jsx';
import { GlobalActivityView } from './components/GlobalActivityView.jsx';
import { ProfileView } from './components/ProfileView.jsx';
import { TaskModal } from './components/TaskModal.jsx';
import { GroupModal } from './components/GroupModal.jsx';
import { InviteModal } from './components/InviteModal.jsx';
import { ToastStack } from './components/ToastStack.jsx';

function parseInviteCodeFromPath() {
  const match = window.location.pathname.match(/^\/invite\/([^/]+)\/?$/i);
  return match ? decodeURIComponent(match[1]) : null;
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState(null);
  const [groups, setGroups] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [liveStatus, setLiveStatus] = useState('reconnecting');

  // Navigation state
  const [activeView, setActiveView] = useState('dashboard'); // dashboard | group | groups | activity | profile
  const [activeGroupId, setActiveGroupId] = useState(null);

  // Invite link flow
  const [inviteCode, setInviteCode] = useState(() => parseInviteCodeFromPath());
  const [inviteState, setInviteState] = useState({ loading: false, data: null, error: null, joining: false });
  const [showAuthForInvite, setShowAuthForInvite] = useState(false);

  // Modals
  const [taskModal, setTaskModal] = useState({ open: false, task: null, groupId: null });
  const [groupModal, setGroupModal] = useState({ open: false, group: null });
  const [inviteModal, setInviteModal] = useState({ open: false, groupId: null });

  // Toasts
  const [toasts, setToasts] = useState([]);
  const userIdRef = useRef(null);
  userIdRef.current = user?.id;

  const pushToast = useCallback((message, { kind = 'info', actionLabel, onAction } = {}) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, kind, actionLabel, onAction }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, actionLabel ? 5500 : 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const hydrate = useCallback((data) => {
    setUser(data.user);
    setGroups(data.groups || []);
    setTasks(data.tasks || []);
    setActivities(data.activities || []);
  }, []);

  // Recompute group stats accurately whenever tasks change client-side
  const syncGroupStats = useCallback((nextTasks, prevGroups) => {
    return prevGroups.map((g) => {
      const gTasks = nextTasks.filter((t) => t.groupId === g.id);
      const completedTasks = gTasks.filter((t) => t.completed).length;
      return {
        ...g,
        stats: {
          totalTasks: gTasks.length,
          completedTasks,
          activeTasks: gTasks.length - completedTasks,
        },
        members: (g.members || []).map((m) => ({
          ...m,
          completedCount: gTasks.filter((t) => t.completed && t.completedBy === m.id).length,
          assignedCount: gTasks.filter((t) => !t.completed && t.assigneeId === m.id).length,
        })),
      };
    });
  }, []);

  // Boot session
  useEffect(() => {
    let active = true;
    api
      .getMe()
      .then((data) => {
        if (!active) return;
        hydrate(data);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
      })
      .finally(() => {
        if (active) setBooting(false);
      });
    return () => {
      active = false;
    };
  }, [hydrate]);

  // Load invite preview whenever inviteCode is present
  useEffect(() => {
    if (!inviteCode) return;
    let active = true;
    setInviteState({ loading: true, data: null, error: null, joining: false });
    api
      .getInvite(inviteCode)
      .then((res) => {
        if (active) {
          setInviteState({ loading: false, data: res.invite, error: null, joining: false });
        }
      })
      .catch((err) => {
        if (active) {
          setInviteState({ loading: false, data: null, error: err.message, joining: false });
        }
      });
    return () => {
      active = false;
    };
  }, [inviteCode]);

  // Real-time SSE subscription
  useEffect(() => {
    if (!user?.id) return;

    const unsubscribe = subscribeEvents(
      {
        'task:created': ({ task, actorId, notice }) => {
          setTasks((prev) => {
            if (prev.some((t) => t.id === task.id)) return prev;
            const next = [task, ...prev];
            setGroups((gs) => syncGroupStats(next, gs));
            return next;
          });
          if (actorId !== userIdRef.current && notice) {
            pushToast(notice, { kind: 'info' });
          }
        },
        'task:updated': ({ task, actorId, notice, toggled }) => {
          setTasks((prev) => {
            const exists = prev.some((t) => t.id === task.id);
            const next = exists
              ? prev.map((t) => (t.id === task.id ? task : t))
              : [task, ...prev];
            setGroups((gs) => syncGroupStats(next, gs));
            return next;
          });
          if (actorId !== userIdRef.current && toggled && notice) {
            pushToast(notice, { kind: 'success' });
          }
        },
        'task:deleted': ({ taskId }) => {
          setTasks((prev) => {
            const next = prev.filter((t) => t.id !== taskId);
            setGroups((gs) => syncGroupStats(next, gs));
            return next;
          });
        },
        'group:updated': ({ group, notice }) => {
          setGroups((prev) => {
            const exists = prev.some((g) => g.id === group.id);
            return exists ? prev.map((g) => (g.id === group.id ? group : g)) : [...prev, group];
          });
          if (notice) pushToast(notice, { kind: 'info' });
        },
        'group:deleted': ({ groupId, groupName, actorId, removed }) => {
          setGroups((prev) => prev.filter((g) => g.id !== groupId));
          setTasks((prev) => prev.filter((t) => t.groupId !== groupId));
          setActivities((prev) => prev.filter((a) => a.groupId !== groupId));
          setActiveGroupId((curr) => {
            if (curr === groupId) {
              setActiveView('dashboard');
              return null;
            }
            return curr;
          });
          if (actorId !== userIdRef.current) {
            pushToast(
              removed
                ? `You were removed from ${groupName}.`
                : `${groupName} was deleted.`,
              { kind: 'info' }
            );
          }
        },
        'activity:created': ({ activity }) => {
          setActivities((prev) => {
            if (prev.some((a) => a.id === activity.id)) return prev;
            return [activity, ...prev].slice(0, 100);
          });
        },
        'member:profile_updated': ({ user: updated }) => {
          if (updated.id === userIdRef.current) setUser(updated);
          setGroups((prev) =>
            prev.map((g) => ({
              ...g,
              members: (g.members || []).map((m) =>
                m.id === updated.id
                  ? {
                      ...m,
                      name: updated.name,
                      handle: updated.handle,
                      avatarEmoji: updated.avatarEmoji,
                      colorTheme: updated.colorTheme,
                    }
                  : m
              ),
            }))
          );
        },
      },
      setLiveStatus
    );

    return unsubscribe;
  }, [user?.id, pushToast, syncGroupStats]);

  // Clear invite path helper
  function clearInvite() {
    setInviteCode(null);
    setShowAuthForInvite(false);
    if (window.location.pathname.startsWith('/invite/')) {
      window.history.replaceState({}, '', '/');
    }
  }

  // Auth actions
  async function handleJoinInvite() {
    if (!inviteCode) return;
    setInviteState((s) => ({ ...s, joining: true }));
    try {
      const res = await api.joinInvite(inviteCode);
      setGroups((prev) => {
        const exists = prev.some((g) => g.id === res.group.id);
        return exists ? prev.map((g) => (g.id === res.group.id ? res.group : g)) : [...prev, res.group];
      });
      setTasks((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const merged = [...prev, ...(res.tasks || []).filter((t) => !existingIds.has(t.id))];
        return merged;
      });
      setActivities((prev) => {
        const existingIds = new Set(prev.map((a) => a.id));
        const merged = [...(res.activities || []).filter((a) => !existingIds.has(a.id)), ...prev];
        return merged.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 100);
      });
      setActiveGroupId(res.group.id);
      setActiveView('group');
      clearInvite();
      pushToast(
        res.alreadyMember
          ? `You’re already in ${res.group.name} ${res.group.emoji}`
          : `Welcome to ${res.group.name} ${res.group.emoji}`,
        { kind: 'success' }
      );
    } catch (err) {
      pushToast(err.message, { kind: 'error' });
      setInviteState((s) => ({ ...s, joining: false }));
    }
  }

  async function handleAuthSuccess(res) {
    setStoredToken(res.token);
    hydrate(res);
    if (inviteCode) {
      setShowAuthForInvite(false);
    } else {
      setActiveView('dashboard');
    }
  }

  async function handleLogin(creds) {
    const res = await api.login(creds);
    await handleAuthSuccess(res);
  }

  async function handleSignup(payload) {
    const res = await api.signup(payload);
    await handleAuthSuccess(res);
  }

  async function handleDemoLogin() {
    const res = await api.demoLogin();
    await handleAuthSuccess(res);
    pushToast('Signed in as Maya Lin (Demo Squad) ✨', { kind: 'success' });
  }

  async function handleLogout() {
    try {
      await api.logout();
    } catch {
      // Clear local state regardless
    }
    setStoredToken(null);
    setUser(null);
    setGroups([]);
    setTasks([]);
    setActivities([]);
    setActiveGroupId(null);
    setActiveView('dashboard');
  }

  async function handleSaveProfile(payload) {
    const res = await api.updateProfile(payload);
    setUser(res.user);
    pushToast('Profile updated!', { kind: 'success' });
  }

  // Group actions
  async function handleSaveGroup(payload) {
    if (payload.id) {
      const res = await api.updateGroup(payload.id, payload);
      setGroups((prev) => prev.map((g) => (g.id === res.group.id ? res.group : g)));
      pushToast(`Updated ${res.group.name}`, { kind: 'success' });
    } else {
      const res = await api.createGroup(payload);
      setGroups((prev) => [...prev, res.group]);
      if (res.activity) {
        setActivities((prev) => [res.activity, ...prev]);
      }
      setActiveGroupId(res.group.id);
      setActiveView('group');
      pushToast(`Created ${res.group.name} ${res.group.emoji}`, { kind: 'success' });
    }
  }

  async function handleDeleteGroup(groupId) {
    try {
      await api.deleteGroup(groupId);
      setGroups((prev) => prev.filter((g) => g.id !== groupId));
      setTasks((prev) => prev.filter((t) => t.groupId !== groupId));
      setActivities((prev) => prev.filter((a) => a.groupId !== groupId));
      setActiveGroupId(null);
      setActiveView('dashboard');
      pushToast('Group deleted.', { kind: 'info' });
    } catch (err) {
      pushToast(err.message, { kind: 'error' });
    }
  }

  async function handleRegenerateInvite(groupId) {
    try {
      const res = await api.regenerateInvite(groupId);
      setGroups((prev) => prev.map((g) => (g.id === res.group.id ? res.group : g)));
      pushToast('Fresh invite link ready!', { kind: 'success' });
    } catch (err) {
      pushToast(err.message, { kind: 'error' });
    }
  }

  async function handleToggleInviteEnabled(groupId, enabled) {
    try {
      const res = await api.updateGroup(groupId, { inviteEnabled: enabled });
      setGroups((prev) => prev.map((g) => (g.id === res.group.id ? res.group : g)));
      pushToast(enabled ? 'Invite link active' : 'Invite link paused', { kind: 'info' });
    } catch (err) {
      pushToast(err.message, { kind: 'error' });
    }
  }

  async function handleChangeRole(groupId, userId, role) {
    try {
      const res = await api.updateMemberRole(groupId, userId, role);
      setGroups((prev) => prev.map((g) => (g.id === res.group.id ? res.group : g)));
      pushToast(`Updated member role to ${role}`, { kind: 'success' });
    } catch (err) {
      pushToast(err.message, { kind: 'error' });
    }
  }

  async function handleRemoveMember(groupId, userId, isSelf) {
    try {
      await api.removeMember(groupId, userId);
      if (isSelf) {
        setGroups((prev) => prev.filter((g) => g.id !== groupId));
        setTasks((prev) => prev.filter((t) => t.groupId !== groupId));
        setActiveGroupId(null);
        setActiveView('dashboard');
        pushToast('You left the group.', { kind: 'info' });
      } else {
        setGroups((prev) =>
          prev.map((g) =>
            g.id === groupId
              ? {
                  ...g,
                  members: g.members.filter((m) => m.id !== userId),
                  memberCount: Math.max(0, g.memberCount - 1),
                }
              : g
          )
        );
        setTasks((prev) =>
          prev.map((t) => (t.groupId === groupId && t.assigneeId === userId ? { ...t, assigneeId: null } : t))
        );
        pushToast('Member removed.', { kind: 'info' });
      }
    } catch (err) {
      pushToast(err.message, { kind: 'error' });
    }
  }

  // Task actions
  async function handleQuickAddTask(groupId, title) {
    const res = await api.createTask(groupId, { title, priority: 'medium' });
    setTasks((prev) => {
      if (prev.some((t) => t.id === res.task.id)) return prev;
      const next = [res.task, ...prev];
      setGroups((gs) => syncGroupStats(next, gs));
      return next;
    });
    if (res.activity) {
      setActivities((prev) => (prev.some((a) => a.id === res.activity.id) ? prev : [res.activity, ...prev]));
    }
  }

  async function handleSaveTask(payload) {
    if (payload.id) {
      const res = await api.updateTask(payload.id, payload);
      setTasks((prev) => {
        const next = prev.map((t) => (t.id === res.task.id ? res.task : t));
        setGroups((gs) => syncGroupStats(next, gs));
        return next;
      });
      pushToast('Task updated', { kind: 'success' });
    } else {
      const res = await api.createTask(payload.groupId, payload);
      setTasks((prev) => {
        if (prev.some((t) => t.id === res.task.id)) return prev;
        const next = [res.task, ...prev];
        setGroups((gs) => syncGroupStats(next, gs));
        return next;
      });
      pushToast('Task dropped ✨', { kind: 'success' });
    }
  }

  async function handleToggleTask(task, nextCompleted) {
    // Optimistic update
    setTasks((prev) => {
      const next = prev.map((t) =>
        t.id === task.id
          ? {
              ...t,
              completed: nextCompleted,
              completedAt: nextCompleted ? new Date().toISOString() : null,
              completedBy: nextCompleted ? user.id : null,
            }
          : t
      );
      setGroups((gs) => syncGroupStats(next, gs));
      return next;
    });

    try {
      const res = await api.updateTask(task.id, { completed: nextCompleted });
      setTasks((prev) => {
        const next = prev.map((t) => (t.id === res.task.id ? res.task : t));
        setGroups((gs) => syncGroupStats(next, gs));
        return next;
      });
    } catch (err) {
      // Revert on failure
      setTasks((prev) => {
        const next = prev.map((t) => (t.id === task.id ? task : t));
        setGroups((gs) => syncGroupStats(next, gs));
        return next;
      });
      pushToast(err.message, { kind: 'error' });
    }
  }

  async function handleDeleteTask(task) {
    const snapshot = task;
    setTasks((prev) => {
      const next = prev.filter((t) => t.id !== task.id);
      setGroups((gs) => syncGroupStats(next, gs));
      return next;
    });

    try {
      await api.deleteTask(task.id);
      pushToast(`Deleted "${snapshot.title}"`, {
        kind: 'info',
        actionLabel: 'Undo',
        onAction: async () => {
          try {
            const restored = await api.createTask(snapshot.groupId, {
              title: snapshot.title,
              description: snapshot.description,
              priority: snapshot.priority,
              dueDate: snapshot.dueDate,
              dueTime: snapshot.dueTime,
              tag: snapshot.tag,
              assigneeId: snapshot.assigneeId,
            });
            setTasks((prev) => {
              const next = [restored.task, ...prev];
              setGroups((gs) => syncGroupStats(next, gs));
              return next;
            });
            pushToast('Task restored!', { kind: 'success' });
          } catch {
            pushToast('Could not undo delete.', { kind: 'error' });
          }
        },
      });
    } catch (err) {
      setTasks((prev) => {
        const next = [snapshot, ...prev];
        setGroups((gs) => syncGroupStats(next, gs));
        return next;
      });
      pushToast(err.message, { kind: 'error' });
    }
  }

  async function handleReactTask(taskId, emoji) {
    try {
      const res = await api.toggleReaction(taskId, emoji);
      setTasks((prev) => prev.map((t) => (t.id === res.task.id ? res.task : t)));
    } catch (err) {
      pushToast(err.message, { kind: 'error' });
    }
  }

  function handleNavigate(view, groupId = null) {
    setActiveView(view);
    if (groupId) setActiveGroupId(groupId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Loading state
  if (booting) {
    return (
      <div className="min-h-screen bg-warm-dots flex flex-col items-center justify-center gap-3">
        <Logo size="lg" />
        <p className="text-xs font-semibold text-[#8A8A93]">loading your squads...</p>
      </div>
    );
  }

  // Invite route view
  if (inviteCode && !showAuthForInvite) {
    return (
      <>
        <InviteView
          invite={inviteState.data}
          error={inviteState.error}
          loading={inviteState.loading}
          joining={inviteState.joining}
          isLoggedIn={Boolean(user)}
          onJoin={handleJoinInvite}
          onAuthFirst={() => setShowAuthForInvite(true)}
          onGoHome={clearInvite}
        />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Unauthenticated view
  if (!user) {
    return (
      <>
        <AuthView
          onLogin={handleLogin}
          onSignup={handleSignup}
          onDemoLogin={handleDemoLogin}
          invitePreview={inviteState.data}
        />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const activeGroup = groups.find((g) => g.id === activeGroupId) || null;
  const inviteModalGroup = groups.find((g) => g.id === inviteModal.groupId) || null;

  return (
    <div className="min-h-screen bg-warm-dots flex">
      {/* Desktop Sidebar */}
      <Sidebar
        user={user}
        groups={groups}
        activeView={activeView}
        activeGroupId={activeGroupId}
        liveStatus={liveStatus}
        onNavigate={handleNavigate}
        onCreateGroup={() => setGroupModal({ open: true, group: null })}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile sticky top header */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#ECE8E0]">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="cursor-pointer"
          >
            <Logo size="sm" />
          </button>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#ECE8E0] text-[10.5px] font-bold text-[#52525B]">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                liveStatus === 'live' ? 'bg-[#3DA672] animate-live-dot' : 'bg-[#D99B00]'
              }`}
            />
            {liveStatus === 'live' ? 'live' : 'sync'}
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-28 md:pb-12">
          {activeView === 'dashboard' && (
            <DashboardView
              user={user}
              groups={groups}
              tasks={tasks}
              activities={activities}
              onOpenGroup={(gid) => handleNavigate('group', gid)}
              onCreateGroup={() => setGroupModal({ open: true, group: null })}
              onNewTask={(gid) => setTaskModal({ open: true, task: null, groupId: gid })}
              onToggleTask={handleToggleTask}
              onEditTask={(task) => setTaskModal({ open: true, task, groupId: task.groupId })}
              onDeleteTask={handleDeleteTask}
              onReactTask={handleReactTask}
              onOpenActivity={() => handleNavigate('activity')}
              onInviteGroup={(g) => setInviteModal({ open: true, groupId: g.id })}
            />
          )}

          {activeView === 'group' && activeGroup && (
            <GroupView
              group={activeGroup}
              tasks={tasks}
              activities={activities}
              currentUserId={user.id}
              onBack={() => handleNavigate('groups')}
              onQuickAddTask={handleQuickAddTask}
              onNewTask={(gid) => setTaskModal({ open: true, task: null, groupId: gid })}
              onToggleTask={handleToggleTask}
              onEditTask={(task) => setTaskModal({ open: true, task, groupId: task.groupId })}
              onDeleteTask={handleDeleteTask}
              onReactTask={handleReactTask}
              onOpenInvite={(g) => setInviteModal({ open: true, groupId: g.id })}
              onEditGroup={(g) => setGroupModal({ open: true, group: g })}
              onDeleteGroup={handleDeleteGroup}
              onChangeRole={handleChangeRole}
              onRemoveMember={handleRemoveMember}
            />
          )}

          {activeView === 'groups' && (
            <GroupsDirectoryView
              groups={groups}
              onOpenGroup={(gid) => handleNavigate('group', gid)}
              onCreateGroup={() => setGroupModal({ open: true, group: null })}
              onInviteGroup={(g) => setInviteModal({ open: true, groupId: g.id })}
            />
          )}

          {activeView === 'activity' && (
            <GlobalActivityView
              activities={activities}
              currentUserId={user.id}
              onOpenGroup={(gid) => handleNavigate('group', gid)}
            />
          )}

          {activeView === 'profile' && (
            <ProfileView
              user={user}
              groups={groups}
              tasks={tasks}
              onSaveProfile={handleSaveProfile}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>

      {/* Mobile bottom floating navigation */}
      <MobileNav
        activeView={activeView}
        onNavigate={(v) => handleNavigate(v)}
        onQuickAdd={() => {
          if (groups.length === 0) {
            setGroupModal({ open: true, group: null });
          } else {
            const targetGroupId = activeView === 'group' && activeGroupId ? activeGroupId : groups[0].id;
            setTaskModal({ open: true, task: null, groupId: targetGroupId });
          }
        }}
      />

      {/* Modals */}
      <TaskModal
        open={taskModal.open}
        task={taskModal.task}
        group={groups.find((g) => g.id === taskModal.groupId)}
        groups={groups}
        currentUserId={user.id}
        onClose={() => setTaskModal({ open: false, task: null, groupId: null })}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />

      <GroupModal
        open={groupModal.open}
        group={groupModal.group}
        onClose={() => setGroupModal({ open: false, group: null })}
        onSave={handleSaveGroup}
      />

      <InviteModal
        open={inviteModal.open}
        group={inviteModalGroup}
        onClose={() => setInviteModal({ open: false, groupId: null })}
        onRegenerate={handleRegenerateInvite}
        onToggleEnabled={handleToggleInviteEnabled}
      />

      {/* Live Toast Notifications */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
