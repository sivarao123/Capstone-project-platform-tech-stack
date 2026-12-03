import React from 'react';
import { cn } from '@/lib/utils';

export function Badge({ className, variant = 'default', children, ...props }) {
  const variants = {
    default: 'bg-stone-100 text-slate-700 border-stone-200',
    success: 'bg-green-50  text-green-700  border-green-200',
    warning: 'bg-amber-50  text-amber-700  border-amber-200',
    info:    'bg-blue-50   text-blue-700   border-blue-200',
    danger:  'bg-red-50    text-red-700    border-red-200',
    purple:  'bg-orange-50 text-orange-800 border-orange-200',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
