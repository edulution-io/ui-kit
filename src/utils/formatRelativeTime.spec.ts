/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import formatRelativeTime from './formatRelativeTime';

const NOW = new Date('2026-11-16T12:00:00Z');

const before = (ms: number) => new Date(NOW.getTime() - ms);

const after = (ms: number) => new Date(NOW.getTime() + ms);

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe('formatRelativeTime', () => {
  it.each([
    [before(20 * 1000), 'jetzt'],
    [before(5 * MINUTE), 'vor 5 Minuten'],
    [before(2 * HOUR), 'vor 2 Stunden'],
    [before(DAY), 'gestern'],
    [before(3 * DAY), 'vor 3 Tagen'],
    [before(14 * DAY), 'vor 2 Wochen'],
    [before(90 * DAY), 'vor 3 Monaten'],
    [before(800 * DAY), 'vor 2 Jahren'],
  ])('formats %s as %j in German', (date, expected) => {
    expect(formatRelativeTime(date, NOW, 'de')).toBe(expected);
  });

  it('formats a future time forward', () => {
    expect(formatRelativeTime(new Date(NOW.getTime() + 3 * HOUR), NOW, 'en')).toBe('in 3 hours');
  });

  it('rounds toward the reference time instead of up', () => {
    expect(formatRelativeTime(before(119 * MINUTE), NOW, 'en')).toBe('1 hour ago');
  });

  it('names the calendar day for mails older than a day, not the elapsed 24-hour blocks', () => {
    const monday = new Date(2026, 10, 16, 10, 0);

    expect(formatRelativeTime(new Date(2026, 10, 14, 20, 0), monday, 'de')).toBe('vorgestern');
    expect(formatRelativeTime(new Date(2026, 10, 15, 8, 0), monday, 'de')).toBe('gestern');
  });

  it('keeps hours across midnight while less than a day has passed', () => {
    expect(formatRelativeTime(new Date(2026, 10, 15, 23, 30), new Date(2026, 10, 16, 1, 0), 'de')).toBe('vor 1 Stunde');
  });

  it('switches units at the exact step boundaries', () => {
    expect(formatRelativeTime(before(59 * MINUTE), NOW, 'en')).toBe('59 minutes ago');
    expect(formatRelativeTime(before(60 * MINUTE), NOW, 'en')).toBe('1 hour ago');
    expect(formatRelativeTime(before(23 * HOUR), NOW, 'en')).toBe('23 hours ago');
  });

  it('counts weeks, months and years without calendar words that would name the wrong period', () => {
    expect(formatRelativeTime(before(13 * DAY), NOW, 'de')).toBe('vor 1 Woche');
    expect(formatRelativeTime(before(364 * DAY), NOW, 'de')).toBe('vor 12 Monaten');
  });

  it.each([
    [6, 'vor 6 Tagen'],
    [7, 'vor 1 Woche'],
    [29, 'vor 4 Wochen'],
    [30, 'vor 1 Monat'],
    [365, 'vor 1 Jahr'],
  ])('switches the calendar unit at the boundary of %i days ago to %j', (days, expected) => {
    expect(formatRelativeTime(before(days * DAY), NOW, 'de')).toBe(expected);
  });

  it.each([
    [1, 'morgen'],
    [14, 'in 2 Wochen'],
  ])('formats %i days ahead forward as %j', (days, expected) => {
    expect(formatRelativeTime(after(days * DAY), NOW, 'de')).toBe(expected);
  });

  it('abbreviates the units with the short and narrow styles', () => {
    expect(formatRelativeTime(before(2 * HOUR), NOW, 'de', 'short')).toBe('vor 2 Std.');
    expect(formatRelativeTime(before(14 * DAY), NOW, 'de', 'narrow')).toBe('vor 2 Wo.');
  });

  it('keeps the long style by default', () => {
    expect(formatRelativeTime(before(2 * HOUR), NOW, 'de')).toBe(
      formatRelativeTime(before(2 * HOUR), NOW, 'de', 'long'),
    );
    expect(formatRelativeTime(before(14 * DAY), NOW, 'de')).toBe('vor 2 Wochen');
  });
});
