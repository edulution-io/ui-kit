/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import * as React from 'react';
import cn from '../utils/cn';
import getLabelInitials from '../utils/getLabelInitials';
import { Avatar, AvatarFallback, AvatarImage } from './Avatar';

export interface AvatarGroupItem {
  /** Stable key of the person. */
  id: string;
  /** Name shown as tooltip and used for the initials. */
  label: string;
  /** Optional picture; the initials show while it loads or when it fails. */
  imageSrc?: string;
  /** Initials to show instead of the ones derived from `label`. */
  initials?: string;
}

export interface AvatarGroupProps {
  /** The people to show, in display order. */
  items: AvatarGroupItem[];
  /** Avatars shown before the rest collapses into a `+N` bubble. Defaults to 3. */
  max?: number;
  /** Accessible name of the group, e.g. "Participants". */
  'aria-label'?: string;
  /** Tooltip of the whole group, e.g. "5 participants". */
  title?: string;
  /** Extra classes for the group container. */
  className?: string;
  /** Extra classes for every avatar and the overflow bubble, e.g. a size. */
  avatarClassName?: string;
}

const DEFAULT_MAX_AVATARS = 3;

const AVATAR_CLASSES = 'h-7 w-7 text-xs ring-2 ring-background';

const AvatarGroup: React.FC<AvatarGroupProps> = ({
  items,
  max = DEFAULT_MAX_AVATARS,
  'aria-label': ariaLabel,
  title,
  className,
  avatarClassName,
}) => {
  const visibleItems = items.slice(0, Math.max(max, 0));
  const hiddenItems = items.slice(visibleItems.length);
  const hiddenLabels = hiddenItems.map((item) => item.label).join(', ');

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      title={title}
      className={cn('flex items-center -space-x-2', className)}
    >
      {visibleItems.map((item) => (
        <Avatar
          key={item.id}
          role="img"
          aria-label={item.label}
          title={item.label}
          className={cn(AVATAR_CLASSES, avatarClassName)}
        >
          {item.imageSrc && (
            <AvatarImage
              src={item.imageSrc}
              alt=""
            />
          )}
          <AvatarFallback aria-hidden>{item.initials ?? getLabelInitials(item.label)}</AvatarFallback>
        </Avatar>
      ))}
      {hiddenItems.length > 0 && (
        <Avatar
          role="img"
          aria-label={hiddenLabels}
          title={hiddenLabels}
          className={cn(AVATAR_CLASSES, avatarClassName)}
        >
          <AvatarFallback
            aria-hidden
            className="font-medium text-muted-foreground"
          >
            +{hiddenItems.length}
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};

export default AvatarGroup;
