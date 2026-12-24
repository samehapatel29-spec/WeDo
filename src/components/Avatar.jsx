import React from 'react';
import { getTheme, getInitials } from '../utils.js';

export function Avatar({ user, size = 'md', ring = false, className = '' }) {
  const theme = getTheme(user?.colorTheme);
  const sizes = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-7 h-7 text-sm',
    md: 'w-9 h-9 text-base',
    lg: 'w-11 h-11 text-xl',
    xl: 'w-16 h-16 text-3xl',
  };

  return (
    <div
      title={user?.name || 'Member'}
      className={`${sizes[size] || sizes.md} rounded-full inline-flex items-center justify-center shrink-0 font-semibold select-none ${
        ring ? 'ring-2 ring-white' : ''
      } ${className}`}
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
        border: `1px solid ${theme.border}`,
      }}
    >
      {user?.avatarEmoji ? (
        <span className="leading-none">{user.avatarEmoji}</span>
      ) : (
        <span className="text-[0.65em] leading-none">{getInitials(user?.name)}</span>
      )}
    </div>
  );
}

export function AvatarStack({ members = [], max = 4, size = 'sm' }) {
  const visible = members.slice(0, max);
  const extra = members.length - visible.length;
  const extraSize = size === 'xs' ? 'w-6 h-6 text-[10px]' : 'w-7 h-7 text-[11px]';

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((member) => (
        <Avatar key={member.id || member.name} user={member} size={size} ring />
      ))}
      {extra > 0 && (
        <div
          className={`${extraSize} rounded-full bg-[#EFECE6] text-[#52525B] font-bold inline-flex items-center justify-center ring-2 ring-white shrink-0`}
        >
          +{extra}
        </div>
      )}
    </div>
  );
}
