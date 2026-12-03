import React, { useId } from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef(
  ({ className, type = 'text', label, error, helperText, id, endAdornment, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const descriptionId = error || helperText ? inputId + '-description' : undefined;

    return (
      <div className="w-full space-y-1">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-semibold text-slate-800">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            id={inputId}
            type={type}
            ref={ref}
            aria-invalid={error ? true : undefined}
            aria-describedby={descriptionId}
            className={cn(
              'flex h-10 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-700/20 transition-colors disabled:cursor-not-allowed disabled:opacity-50',
              error && 'border-red-400 focus:border-red-600 focus:ring-red-600/20',
              endAdornment && 'pr-12',
              className
            )}
            {...props}
          />
          {endAdornment && (
            <div className="absolute inset-y-0 right-1 flex items-center">{endAdornment}</div>
          )}
        </div>
        {error ? (
          <p id={descriptionId} className="text-sm text-red-700">{error}</p>
        ) : helperText ? (
          <p id={descriptionId} className="text-xs text-slate-600">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
