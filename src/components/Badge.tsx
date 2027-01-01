/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import cn from '../utils/cn';

const badgeVariants = cva(
  'cursor-default inline-flex max-w-full items-center rounded-lg border px-2.5 py-0.5 text-base transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80',
        secondary: 'border-transparent bg-accent hover:bg-secondary/80',
        destructive: 'border-transparent bg-colorDanger text-primary-foreground shadow',
        outline: 'text-foreground',
      },
      size: {
        default: '',
        sm: 'px-2 text-xs font-semibold',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

const BADGE_HEIGHTS = {
  default: 'h-[36px]',
  sm: 'h-6',
} as const;

const WRAPPING_BADGE_HEIGHTS = {
  default: 'h-auto min-h-[36px]',
  sm: 'h-auto min-h-6',
} as const;

export type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';

export type BadgeSize = keyof typeof BADGE_HEIGHTS;

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {
  wrapText?: boolean;
}

const isText = (child: React.ReactNode): child is string | number =>
  typeof child === 'string' || typeof child === 'number';

const joinAdjacentText = (children: React.ReactNode): React.ReactNode[] =>
  React.Children.toArray(children).reduce<React.ReactNode[]>((joined, child) => {
    const previous = joined[joined.length - 1];
    if (isText(child) && isText(previous)) return [...joined.slice(0, -1), `${previous}${child}`];
    return [...joined, child];
  }, []);

const Badge = ({ className, variant, size, wrapText = false, children, ...props }: BadgeProps) => (
  <div
    className={cn(
      badgeVariants({ variant, size }),
      className,
      (wrapText ? WRAPPING_BADGE_HEIGHTS : BADGE_HEIGHTS)[size ?? 'default'],
    )}
    {...props}
  >
    {React.Children.map(joinAdjacentText(children), (child) =>
      isText(child) ? (
        <span
          className={cn('min-w-0', wrapText ? 'whitespace-normal break-words' : 'truncate', size === 'sm' && 'text-xs')}
          title={String(child)}
        >
          {child}
        </span>
      ) : (
        child
      ),
    )}
  </div>
);

export { Badge, badgeVariants };
