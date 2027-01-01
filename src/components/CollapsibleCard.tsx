/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import * as React from 'react';
import cn from '../utils/cn';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './Collapsible';

export interface CollapsibleCardProps {
  /** Header title, e.g. the sender of a message. */
  title: React.ReactNode;
  /** Leading header slot, e.g. an `Avatar`. */
  leading?: React.ReactNode;
  /** Inline content after the title, e.g. a folder chip. */
  meta?: React.ReactNode;
  /** One-line summary shown under the title while the card is collapsed. */
  preview?: React.ReactNode;
  /** Trailing header slot outside the toggle button, so it may hold its own controls (time, icons, actions). */
  trailing?: React.ReactNode;
  /** Marks the card unread: primary left rail and a bold title. */
  isUnread?: boolean;
  /** Marks the card as the current item: highlighted background. */
  isActive?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called with the next open state whenever the header toggles the card. */
  onOpenChange?: (open: boolean) => void;
  /** Accessible name of the toggle button when the title alone does not describe it. */
  toggleLabel?: string;
  /** Extra classes for the card container. */
  className?: string;
  /** Extra classes for the expanded content area. */
  contentClassName?: string;
  /** Test id rendered on the card container. */
  'data-testid'?: string;
  /** The expanded content. */
  children?: React.ReactNode;
}

const CollapsibleCard: React.FC<CollapsibleCardProps> = ({
  title,
  leading,
  meta,
  preview,
  trailing,
  isUnread = false,
  isActive = false,
  open,
  defaultOpen,
  onOpenChange,
  toggleLabel,
  className,
  contentClassName,
  'data-testid': dataTestId,
  children,
}) => (
  <Collapsible
    open={open}
    defaultOpen={defaultOpen}
    onOpenChange={onOpenChange}
    data-testid={dataTestId}
    data-unread={isUnread || undefined}
    className={cn(
      'rounded-lg border border-l-2 border-accent-light transition-colors',
      isUnread ? 'border-l-primary' : 'border-l-accent-light',
      isActive && 'bg-muted-light dark:bg-muted-background',
      className,
    )}
  >
    <div className="flex items-center gap-2 pr-3">
      <CollapsibleTrigger
        aria-label={toggleLabel}
        className="group/toggle flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring"
      >
        {leading}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex min-w-0 items-center gap-2">
            <span className={cn('min-w-0 truncate', isUnread && 'font-semibold')}>{title}</span>
            {meta}
          </span>
          {preview && (
            <span className="truncate text-xs text-muted-foreground group-data-[state=open]/toggle:hidden">
              {preview}
            </span>
          )}
        </span>
      </CollapsibleTrigger>
      {trailing && <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">{trailing}</div>}
    </div>
    <CollapsibleContent>
      <div className={cn('min-w-0 max-w-full px-3 pb-4 pt-2', contentClassName)}>{children}</div>
    </CollapsibleContent>
  </Collapsible>
);

export default CollapsibleCard;
