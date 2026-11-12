import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, children, ...props }, ref) => {
    return (
      <div className="relative inline-block w-full">
        <select
          ref={ref}
          className={cn(
            'w-full appearance-none bg-zinc-950/80 border border-zinc-800 rounded-lg pl-3 pr-8 py-2 text-sm text-zinc-100',
            'focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/30 transition-all cursor-pointer',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error && 'border-rose-500/80',
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="absolute right-2.5 top-3 w-4 h-4 text-zinc-500 pointer-events-none" />
      </div>
    );
  }
);

Select.displayName = 'Select';

