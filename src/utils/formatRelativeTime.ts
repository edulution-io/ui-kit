/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const WEEK_MS = 7 * DAY_MS;
const MONTH_MS = 30 * DAY_MS;
const YEAR_MS = 365 * DAY_MS;

const TIME_OF_DAY_STEPS: { unit: Intl.RelativeTimeFormatUnit; ms: number; below: number }[] = [
  { unit: 'second', ms: SECOND_MS, below: MINUTE_MS },
  { unit: 'minute', ms: MINUTE_MS, below: HOUR_MS },
  { unit: 'hour', ms: HOUR_MS, below: DAY_MS },
];

const CALENDAR_STEPS: { unit: Intl.RelativeTimeFormatUnit; days: number; below: number }[] = [
  { unit: 'week', days: WEEK_MS / DAY_MS, below: MONTH_MS / DAY_MS },
  { unit: 'month', days: MONTH_MS / DAY_MS, below: YEAR_MS / DAY_MS },
  { unit: 'year', days: YEAR_MS / DAY_MS, below: Number.POSITIVE_INFINITY },
];

const DAYS_PER_WEEK = WEEK_MS / DAY_MS;

const startOfDay = (date: Date): number => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const DEFAULT_STYLE: Intl.RelativeTimeFormatStyle = 'long';

const formatRelativeTime = (
  date: Date,
  now: Date,
  locale?: string,
  style: Intl.RelativeTimeFormatStyle = DEFAULT_STYLE,
): string => {
  const diffMs = date.getTime() - now.getTime();
  const absoluteMs = Math.abs(diffMs);

  const timeOfDayStep = TIME_OF_DAY_STEPS.find((step) => absoluteMs < step.below);
  if (timeOfDayStep) {
    const value = absoluteMs < MINUTE_MS ? 0 : Math.trunc(diffMs / timeOfDayStep.ms);
    return new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style }).format(value, timeOfDayStep.unit);
  }

  const calendarDays = Math.round((startOfDay(date) - startOfDay(now)) / DAY_MS);
  if (Math.abs(calendarDays) < DAYS_PER_WEEK) {
    return new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style }).format(calendarDays, 'day');
  }

  const calendarStep =
    CALENDAR_STEPS.find((step) => Math.abs(calendarDays) < step.below) ?? CALENDAR_STEPS[CALENDAR_STEPS.length - 1];
  return new Intl.RelativeTimeFormat(locale, { numeric: 'always', style }).format(
    Math.trunc(calendarDays / calendarStep.days),
    calendarStep.unit,
  );
};

export default formatRelativeTime;
