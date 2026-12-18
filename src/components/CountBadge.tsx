/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import cn from '../utils/cn';
import formatCountBadge from '../utils/formatCountBadge';

const countBadgeVariants = cva(
  'inline-flex h-4 min-w-4 items-center justify-center gap-0.5 rounded-full px-1 text-2xs font-medium tabular-nums leading-none',
  {
    variants: {
      variant: {
        default: 'bg-accent text-foreground dark:text-primary-foreground',
        emphasized: 'bg-primary text-primary-foreground',
        muted: 'bg-muted text-muted-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type CountBadgeVariant = NonNullable<VariantProps<typeof countBadgeVariants>['variant']>;

export interface CountBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  count: number;
  max?: number;
  /** Colour of the badge: `default` (today's accent look), `emphasized` (primary, e.g. something unread) or `muted`. */
  variant?: CountBadgeVariant;
  /** Optional icon rendered before the count. */
  icon?: React.ReactNode;
}

const CountBadge: React.FC<CountBadgeProps> = ({ count, max, variant, icon, className, ...props }) => (
  <span
    className={cn(countBadgeVariants({ variant }), className)}
    {...props}
  >
    {icon}
    {formatCountBadge(count, max)}
  </span>
);

export { countBadgeVariants };

export default CountBadge;
