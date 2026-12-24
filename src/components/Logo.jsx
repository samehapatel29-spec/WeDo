import React from 'react';

export function Logo({ size = 'md', showTag = false }) {
  const sizes = {
    sm: { box: 'w-8 h-8 rounded-[10px]', svg: 'w-4 h-4', text: 'text-lg' },
    md: { box: 'w-9 h-9 rounded-[12px]', svg: 'w-5 h-5', text: 'text-xl' },
    lg: { box: 'w-11 h-11 rounded-[14px]', svg: 'w-6 h-6', text: 'text-2xl' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${s.box} bg-[#18181B] flex items-center justify-center shadow-sm shrink-0`}
      >
        <svg viewBox="0 0 24 24" className={s.svg} fill="none">
          <path
            d="M5.5 12.8L9.8 17.1L18.5 7.4"
            stroke="#B8F2D0"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-display font-extrabold tracking-tight text-[#18181B] ${s.text}`}>
          We<span className="text-[#2F7A59]">Do</span>
        </span>
        {showTag && (
          <span className="text-[11px] font-medium text-[#71717A] mt-0.5">
            do life together
          </span>
        )}
      </div>
    </div>
  );
}
