import { Slot } from '@radix-ui/react-slot';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ComponentProps } from 'react';

type ButtonProps = ComponentProps<'button'> & {
  asChild?: boolean;
  variant?: 'gold' | 'outline' | 'dark' | 'ghost';
};

export function Button({ asChild, variant = 'gold', className, ...props }: ButtonProps) {
  const Component = asChild ? Slot : 'button';
  return <Component className={twMerge(clsx('btn', 'btn-' + variant, className))} {...props}/>;
}
