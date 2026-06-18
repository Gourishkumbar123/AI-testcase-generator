'use client';

import { forwardRef, InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => {
    const checkboxId = id || label?.toLowerCase().replace(/\s/g, '-');

    return (
      <div className="flex items-center">
        <div className="relative">
          <input
            ref={ref}
            type="checkbox"
            id={checkboxId}
            className="peer sr-only"
            {...props}
          />
          <div className={cn(
            'flex h-5 w-5 items-center justify-center rounded border cursor-pointer',
            'transition-colors duration-200',
            'peer-checked:bg-primary peer-checked:border-primary',
            'peer-focus:ring-2 peer-focus:ring-primary peer-focus:ring-offset-2',
            'peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
            className
          )}>
            <Check className="h-3.5 w-3.5 text-white opacity-0 peer-checked:opacity-100" />
          </div>
        </div>
        {label && (
          <label htmlFor={checkboxId} className="ml-2 text-sm text-slate-700 cursor-pointer">
            {label}
          </label>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';

export { Checkbox };
