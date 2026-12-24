import React from 'react';
import { Home, Users, Activity, User, Plus } from 'lucide-react';

export function MobileNav({ activeView, onNavigate, onQuickAdd }) {
  const items = [
    { key: 'dashboard', label: 'Home', icon: Home },
    { key: 'groups', label: 'Groups', icon: Users },
    { key: 'add', label: 'Add', icon: Plus, primary: true },
    { key: 'activity', label: 'Feed', icon: Activity },
    { key: 'profile', label: 'You', icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-3 left-3 right-3 z-40">
      <div className="mx-auto max-w-sm bg-[#18181B]/95 backdrop-blur-md text-white rounded-full px-2 py-1.5 shadow-2xl border border-white/10 flex items-center justify-between">
        {items.map((item) => {
          const Icon = item.icon;
          if (item.primary) {
            return (
              <button
                key={item.key}
                type="button"
                onClick={onQuickAdd}
                aria-label="Add task"
                className="w-11 h-11 rounded-full bg-[#B8F2D0] text-[#18181B] flex items-center justify-center shadow-lg active:scale-90 transition-transform cursor-pointer"
              >
                <Icon className="w-5 h-5 stroke-[2.6]" />
              </button>
            );
          }

          const isActive =
            activeView === item.key || (item.key === 'groups' && activeView === 'group');
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                isActive ? 'text-white bg-white/15' : 'text-white/55 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-semibold leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
