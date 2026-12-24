/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

const MAX_INITIALS = 2;

const getLabelInitials = (label?: string, emptyFallback = '?'): string => {
  const display = (label ?? '').trim();
  const [localPart] = display.split('@');
  const words = (localPart || display).split(/[\s.]+/).filter(Boolean);

  if (words.length === 0) return emptyFallback;
  if (words.length === 1) return Array.from(words[0]).slice(0, MAX_INITIALS).join('').toUpperCase();

  return `${Array.from(words[0])[0]}${Array.from(words[words.length - 1])[0]}`.toUpperCase();
};

export default getLabelInitials;
