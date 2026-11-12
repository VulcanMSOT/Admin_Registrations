import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'w-full bg-zinc-950/70 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600',
          'focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/30 transition-all',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          error && 'border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/30',
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';

