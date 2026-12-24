/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import getLabelInitials from './getLabelInitials';

describe('getLabelInitials', () => {
  it.each([
    ['Anna Schmidt', 'AS'],
    ['Anna Maria Schmidt', 'AS'],
    ['Ünal Özdemir', 'ÜÖ'],
    ['anna.schmidt@schule.de', 'AS'],
    ['admin@schule.de', 'AD'],
    ['max-mustermann', 'MA'],
    ['admin', 'AD'],
    ['Jane   Doe', 'JD'],
    ['first.middle.last@x.y', 'FL'],
    ['😀 Max', '😀M'],
    ['😀', '😀'],
    ['  ', '?'],
    ['', '?'],
  ])('turns %j into %j', (label, initials) => {
    expect(getLabelInitials(label)).toBe(initials);
  });

  it('returns the empty fallback for a missing or blank label', () => {
    expect(getLabelInitials(undefined)).toBe('?');
    expect(getLabelInitials('  ', '-')).toBe('-');
    expect(getLabelInitials('Alice', '-')).toBe('AL');
  });
});
