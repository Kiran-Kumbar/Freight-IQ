'use client';

import { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize    = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:     ButtonVariant;
  size?:        ButtonSize;
  loading?:     boolean;
  leftIcon?:    React.ReactNode;
  rightIcon?:   React.ReactNode;
  fullWidth?:   boolean;
}

const base =
  'inline-flex items-center justify-center gap-2 font-semibold rounded-lg border ' +
  'transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 ' +
  'disabled:opacity-50 disabled:pointer-events-none select-none';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-white border-primary ' +
    'hover:bg-primary-light focus:ring-accent/40 active:scale-[.98]',
  secondary:
    'bg-surface text-primary border-border ' +
    'hover:bg-background focus:ring-accent/30 active:scale-[.98]',
  ghost:
    'bg-transparent text-text-secondary border-transparent ' +
    'hover:bg-background hover:text-primary focus:ring-accent/30 active:scale-[.98]',
  danger:
    'bg-danger text-white border-danger ' +
    'hover:bg-red-700 focus:ring-red-400 active:scale-[.98]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'text-xs  px-3   py-1.5 h-8',
  md: 'text-sm  px-4   py-2   h-10',
  lg: 'text-base px-6  py-2.5 h-12',
};

const spinnerSizes: Record<ButtonSize, 'sm' | 'md'> = {
  sm: 'sm',
  md: 'sm',
  lg: 'md',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          base,
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && 'w-full',
          className,
        )}
        {...props}
      >
        {loading ? (
          <Spinner size={spinnerSizes[size]} color={variant === 'primary' || variant === 'danger' ? 'white' : 'accent'} />
        ) : (
          leftIcon
        )}
        {children}
        {!loading && rightIcon}
      </button>
    );
  },
);

Button.displayName = 'Button';
