/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import type MenuBarConfigItem from '../components/MenuBarConfigItem';

export interface FilterMenuTreeResult {
  visibleItems: MenuBarConfigItem[];
  autoExpandIds: Set<string>;
}

const FINAL_SIGMA = /ς/g;

const normalize = (text: string): string => text.trim().toLocaleLowerCase().replace(FINAL_SIGMA, 'σ');

export interface FilterMenuTreeOptions {
  matchLeavesOnly?: boolean;
}

const filterMenuTreeByQuery = (
  items: MenuBarConfigItem[],
  query: string,
  { matchLeavesOnly = false }: FilterMenuTreeOptions = {},
): FilterMenuTreeResult => {
  const trimmed = normalize(query);
  if (!trimmed) return { visibleItems: items, autoExpandIds: new Set() };

  const autoExpandIds = new Set<string>();

  const walk = (item: MenuBarConfigItem): MenuBarConfigItem | null => {
    const isLeaf = item.children === undefined;
    const selfMatches = (isLeaf || !matchLeavesOnly) && normalize(item.label).includes(trimmed);
    if (selfMatches) {
      return item;
    }
    const filteredChildren = (item.children ?? [])
      .map(walk)
      .filter((child): child is MenuBarConfigItem => child !== null);
    if (filteredChildren.length === 0) return null;
    autoExpandIds.add(item.id);
    return { ...item, children: filteredChildren };
  };

  const visibleItems = items.map(walk).filter((item): item is MenuBarConfigItem => item !== null);

  return { visibleItems, autoExpandIds };
};

export default filterMenuTreeByQuery;
