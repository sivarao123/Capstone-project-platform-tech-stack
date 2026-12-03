import React from 'react';
import { cn } from '@/lib/utils';

export const Button = React.forwardRef(
  ({ className, variant = 'primary', size = 'md', isLoading = false, children, disabled, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center rounded-xl font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer';

    const variants = {
      primary:   'bg-orange-700 text-white hover:bg-orange-800',
      secondary: 'border border-orange-100 bg-orange-50 text-stone-950 hover:bg-orange-100',
      outline:   'border border-stone-300 bg-white text-slate-800 hover:bg-stone-50',
      ghost:     'bg-transparent text-slate-600 hover:bg-stone-100 hover:text-slate-900',
      danger:    'bg-red-600 text-white hover:bg-red-700',
    };

    const sizes = {
      sm: 'min-h-9 px-3.5 py-1.5 text-xs gap-1.5',
      md: 'min-h-10 px-4 py-2 text-sm gap-2',
      lg: 'min-h-12 px-5 py-2.5 text-sm gap-2',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && (
          <svg aria-hidden="true" className="-ml-1 mr-1.5 size-3.5 text-current motion-safe:animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
