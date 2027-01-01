/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import React, { useRef } from 'react';
import cn from '../utils/cn';
import formatRelativeTime from '../utils/formatRelativeTime';
import useTouchTooltip from '../hooks/useTouchTooltip';
import { Tooltip, TooltipContent, TooltipTrigger } from './Tooltip';

export interface RelativeTimeProps {
  /** The point in time; a `Date`, an ISO string or epoch milliseconds. */
  date: Date | string | number;
  /** BCP 47 locale, e.g. `de`. Defaults to the browser locale. */
  locale?: string;
  /** Reference time; defaults to the time of rendering. */
  now?: Date;
  /** Unit length of the relative time: `long` ("vor 2 Stunden", default), `short` ("vor 2 Std.") or `narrow`. */
  unitStyle?: Intl.RelativeTimeFormatStyle;
  /** Shows this text instead of the relative time, e.g. a client's own short format; the tooltip keeps the full date. */
  label?: React.ReactNode;
  /** Extra classes for the `<time>` element. */
  className?: string;
}

const OPEN_KEYS = ['Enter', ' '];

const FULL_DATE_FORMAT: Intl.DateTimeFormatOptions = { dateStyle: 'full', timeStyle: 'short' };

const RelativeTime: React.FC<RelativeTimeProps> = ({ date, locale, now, unitStyle, label, className }) => {
  const { open, setOpen, openOnTouch } = useTouchTooltip();
  const isTouchOpenRef = useRef(false);
  const value = date instanceof Date ? date : new Date(date);

  if (Number.isNaN(value.getTime())) return null;

  const fullDate = new Intl.DateTimeFormat(locale, FULL_DATE_FORMAT).format(value);

  const handlePointerDown = (event: React.PointerEvent<HTMLSpanElement>) => {
    isTouchOpenRef.current = openOnTouch(event.pointerType);
    if (isTouchOpenRef.current) event.preventDefault();
  };

  const handleClick = (event: React.MouseEvent<HTMLSpanElement>) => {
    if (!isTouchOpenRef.current) return;
    isTouchOpenRef.current = false;
    event.preventDefault();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLSpanElement>) => {
    if (!OPEN_KEYS.includes(event.key)) return;
    event.preventDefault();
    setOpen(true);
  };

  return (
    <Tooltip
      open={open}
      onOpenChange={setOpen}
    >
      <TooltipTrigger asChild>
        <span
          role="button"
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          className="rounded-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <time
            dateTime={value.toISOString()}
            className={cn('whitespace-nowrap tabular-nums', className)}
          >
            {label ?? formatRelativeTime(value, now ?? new Date(), locale, unitStyle)}
          </time>
        </span>
      </TooltipTrigger>
      <TooltipContent>{fullDate}</TooltipContent>
    </Tooltip>
  );
};

export default RelativeTime;
