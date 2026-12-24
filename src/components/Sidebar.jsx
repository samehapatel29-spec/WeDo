import React from 'react';
import { Home, Activity, Plus, LogOut } from 'lucide-react';
import { Logo } from './Logo.jsx';
import { Avatar } from './Avatar.jsx';
import { getTheme } from '../utils.js';

export function Sidebar({
  user,
  groups,
  activeView,
  activeGroupId,
  liveStatus,
  onNavigate,
  onCreateGroup,
  onLogout,
}) {
  return (
    <aside className="hidden md:flex md:flex-col w-[264px] shrink-0 h-screen sticky top-0 border-r border-[#ECE8E0] bg-[#FCFBF9] px-4 py-5">
      {/* Brand + live badge */}
      <div className="flex items-center justify-between px-1.5 mb-6">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="cursor-pointer"
        >
          <Logo size="md" />
        </button>
        <div
          title={liveStatus === 'live' ? 'Real-time updates active' : 'Reconnecting...'}
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-white border border-[#ECE8E0] text-[10px] font-bold text-[#52525B]"
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              liveStatus === 'live' ? 'bg-[#3DA672] animate-live-dot' : 'bg-[#D99B00]'
            }`}
          />
          {liveStatus === 'live' ? 'live' : 'sync'}
        </div>
      </div>

      {/* Main Nav */}
      <nav className="space-y-1">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-[13.5px] font-semibold transition-all cursor-pointer ${
            activeView === 'dashboard'
              ? 'bg-[#18181B] text-white shadow-sm'
              : 'text-[#52525B] hover:bg-[#F2EFE9] hover:text-[#18181B]'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('activity')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-[13.5px] font-semibold transition-all cursor-pointer ${
            activeView === 'activity'
              ? 'bg-[#18181B] text-white shadow-sm'
              : 'text-[#52525B] hover:bg-[#F2EFE9] hover:text-[#18181B]'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Squad Feed</span>
        </button>
      </nav>

      {/* Groups section */}
      <div className="mt-7 flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between px-2.5 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A8A93]">
            Groups ({groups.length})
          </span>
          <button
            type="button"
            onClick={onCreateGroup}
            title="New group"
            className="w-6 h-6 rounded-lg hover:bg-[#ECE8E0] flex items-center justify-center text-[#52525B] hover:text-[#18181B] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1 pr-0.5">
          {groups.length === 0 ? (
            <button
              type="button"
              onClick={onCreateGroup}
              className="w-full p-3 rounded-2xl border border-dashed border-[#D6D1C7] text-xs font-medium text-[#71717A] hover:border-[#18181B] hover:text-[#18181B] transition-colors cursor-pointer"
            >
              + Create your first group
            </button>
          ) : (
            groups.map((g) => {
              const selected = activeView === 'group' && activeGroupId === g.id;
              const theme = getTheme(g.theme);
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onNavigate('group', g.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-2xl transition-all cursor-pointer group ${
                    selected
                      ? 'bg-white border border-[#E5E0D7] shadow-sm text-[#18181B]'
                      : 'border border-transparent text-[#52525B] hover:bg-[#F2EFE9] hover:text-[#18181B]'
                  }`}
                >
                  <span
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0"
                    style={{ backgroundColor: theme.bg }}
                  >
                    {g.emoji}
                  </span>
                  <div className="flex-1 min-w-0 text-left">
                    <div className="text-[13px] font-semibold truncate">{g.name}</div>
                    <div className="text-[10.5px] text-[#8A8A93]">
                      {g.memberCount} {g.memberCount === 1 ? 'member' : 'members'}
                    </div>
                  </div>
                  {g.stats?.activeTasks > 0 && (
                    <span
                      className="px-1.5 py-0.5 rounded-full text-[10.5px] font-bold shrink-0"
                      style={{ backgroundColor: theme.bg, color: theme.text }}
                    >
                      {g.stats.activeTasks}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* User card */}
      <div className="mt-4 pt-3 border-t border-[#ECE8E0] flex items-center gap-2">
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className={`flex-1 flex items-center gap-2.5 p-2 rounded-2xl transition-colors min-w-0 cursor-pointer ${
            activeView === 'profile' ? 'bg-white border border-[#E5E0D7] shadow-sm' : 'hover:bg-[#F2EFE9]'
          }`}
        >
          <Avatar user={user} size="sm" />
          <div className="min-w-0 text-left">
            <div className="text-[13px] font-bold text-[#18181B] truncate">{user?.name}</div>
            <div className="text-[11px] text-[#8A8A93] truncate">@{user?.handle}</div>
          </div>
        </button>
        <button
          type="button"
          onClick={onLogout}
          title="Sign out"
          className="w-9 h-9 rounded-xl hover:bg-[#FFE5E1] text-[#8A8A93] hover:text-[#B73222] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
