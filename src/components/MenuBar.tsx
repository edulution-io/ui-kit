/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import * as React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useMediaQuery from '../hooks/useMediaQuery';
import usePopoverOutsideDismiss from '../hooks/usePopoverOutsideDismiss';
import buildActionMap from '../utils/buildActionMap';
import filterMenuTreeByQuery from '../utils/filterMenuTreeByQuery';
import findInTree from '../utils/findInTree';
import findPathToNode from '../utils/findPathToNode';
import type MenuBarConfigItem from './MenuBarConfigItem';
import MenuBarLayout from './MenuBarLayout';
import MenuBarHeader from './MenuBarHeader';
import MenuBarItem from './MenuBarItem';
import MenuBarItemGroupLabel from './MenuBarItemGroupLabel';
import MenuBarItemList from './MenuBarItemList';
import MenuBarSearchInput from './MenuBarSearchInput';

const MOBILE_QUERY = '(max-width: 767px)';
const TABLET_QUERY = '(min-width: 768px) and (max-width: 1023px)';

export interface MenuBarConfig {
  title: string;
  icon: React.ReactNode;
  color: string;
  onHeaderClick: () => void;
  items: MenuBarConfigItem[];
  search?: {
    query: string;
    onQueryChange: (query: string) => void;
    onSubmit?: (query: string) => void;
    placeholder: string;
    clearLabel: string;
    noMatchesLabel: string;
    /**
     * When true, only items without children match the query; a parent shows up for its matching children but
     * never for its own label.
     */
    matchLeavesOnly?: boolean;
  };
}

export type MenuBarProps = {
  config: MenuBarConfig;
  activeItemId: string;
  /**
   * Predicate evaluated against every child (at any depth) to determine which one is
   * currently active. The matching child is highlighted and its ancestors are
   * auto-expanded. Memoize with `useCallback` to avoid unnecessary re-walks.
   */
  isChildActive?: (item: MenuBarConfigItem) => boolean;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  forceMobileLayout?: boolean;
  collapseLabel: string;
  expandLabel: string;
  footer?: React.ReactNode;
  className?: string;
  /**
   * Extra classes for the header row that holds the menu title, merged into `MenuBarHeader`'s
   * own classes. Use it to fit the title into a row the host draws over the menu, e.g. beside
   * a native close button.
   */
  headerClassName?: string;
  /**
   * Fires whenever a child (at any depth) is clicked, before its own `action` runs.
   * Use this to track the clicked child id at the parent level, e.g. for active-state
   * highlighting when the active child cannot be derived from the route alone.
   */
  onChildClick?: (childId: string) => void;
  /**
   * Maximum depth rendered as inline expandable accordions. Nodes deeper than this
   * switch to a drill-down view (tap to descend, back button to ascend). Defaults to 5.
   */
  maxDepth?: number;
  /**
   * Label for the drill-down back button shown when descending past `maxDepth`.
   * Pass a translated string.
   */
  backLabel: string;
  /**
   * When true, collapsed parents display the sum of all descendant `badge` values.
   * The aggregated badge hides automatically when the parent is expanded, to avoid
   * duplicating what the children already show.
   */
  aggregateChildBadges?: boolean;
  /**
   * When true, expanding one top-level item does not collapse sibling top-level items;
   * multiple top-level sections may stay open simultaneously. Defaults to false
   * (classic accordion behaviour).
   */
  allowMultipleTopLevelExpanded?: boolean;
  /**
   * Accessible label for the per-item context-action (three-dot) trigger rendered when an
   * item provides `contextActions`. Pass a translated string.
   */
  itemActionsLabel: string;
  /**
   * Accessible label for an item's count badge, built from the count. Pass a translated string.
   */
  badgeLabel: (count: number) => string;
};

const getActiveColorClass = (color: string) => color.split(':')[1] ?? color;

const MenuBar: React.FC<MenuBarProps> = ({
  config,
  activeItemId,
  isChildActive,
  isOpen,
  onOpenChange,
  forceMobileLayout = false,
  collapseLabel,
  expandLabel,
  footer,
  className,
  headerClassName,
  onChildClick: onChildClickProp,
  maxDepth = 5,
  backLabel,
  aggregateChildBadges = false,
  allowMultipleTopLevelExpanded = false,
  itemActionsLabel,
  badgeLabel,
}) => {
  const menuBarRef = useRef<HTMLDivElement>(null);
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const isTablet = useMediaQuery(TABLET_QUERY);
  const isDesktop = !isMobile && !isTablet && !forceMobileLayout;

  const searchQuery = config.search?.query ?? '';
  const { visibleItems, autoExpandIds } = useMemo(
    () => filterMenuTreeByQuery(config.items, searchQuery, { matchLeavesOnly: config.search?.matchLeavesOnly }),
    [config.items, searchQuery, config.search?.matchLeavesOnly],
  );

  const isNoMatch = Boolean(config.search) && searchQuery.trim().length > 0 && visibleItems.length === 0;

  const activeChildId = useMemo(
    () => (isChildActive ? findInTree(config.items, isChildActive)?.id : undefined),
    [config.items, isChildActive],
  );

  const [expandedItems, setExpandedItems] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    if (allowMultipleTopLevelExpanded) {
      config.items.forEach((item) => initial.add(item.id));
    }
    if (activeItemId) initial.add(activeItemId);
    return initial;
  });

  const configItemsRef = useRef(config.items);
  configItemsRef.current = config.items;

  const topLevelIds = useMemo(() => new Set(config.items.map((item) => item.id)), [config.items]);

  useEffect(() => {
    setExpandedItems((prev) => {
      const next = new Set<string>();
      if (allowMultipleTopLevelExpanded) {
        prev.forEach((id) => {
          if (topLevelIds.has(id)) next.add(id);
        });
      }
      if (activeItemId) next.add(activeItemId);
      if (activeChildId) {
        findPathToNode(configItemsRef.current, activeChildId).forEach((id) => next.add(id));
      }
      return next;
    });
  }, [activeItemId, activeChildId, allowMultipleTopLevelExpanded, topLevelIds]);

  const effectiveExpandedItems = useMemo(() => {
    if (autoExpandIds.size === 0) return expandedItems;
    const merged = new Set(expandedItems);
    autoExpandIds.forEach((id) => merged.add(id));
    return merged;
  }, [expandedItems, autoExpandIds]);

  const toggleChildExpanded = useCallback((itemId: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  }, []);

  const toggleTopLevelExpanded = useCallback(
    (itemId: string) => {
      setExpandedItems((prev) => {
        if (prev.has(itemId)) {
          const next = new Set(prev);
          next.delete(itemId);
          return next;
        }
        if (allowMultipleTopLevelExpanded) {
          const next = new Set(prev);
          next.add(itemId);
          return next;
        }
        const next = new Set<string>();
        prev.forEach((id) => {
          if (!topLevelIds.has(id)) next.add(id);
        });
        next.add(itemId);
        return next;
      });
    },
    [allowMultipleTopLevelExpanded, topLevelIds],
  );

  const closeMobileMenu = useCallback(() => {
    if (!isDesktop) {
      onOpenChange(false);
    }
  }, [isDesktop, onOpenChange]);

  usePopoverOutsideDismiss(menuBarRef, closeMobileMenu);

  const activeColorClass = getActiveColorClass(config.color);
  const actionMap = useMemo(() => buildActionMap(config.items), [config.items]);

  const closeMobileMenuAfterClickOn = useCallback(
    (id: string) => {
      const keepsMenuOpen = findInTree(config.items, (item) => item.id === id)?.keepMenuOpen;
      if (!keepsMenuOpen) {
        closeMobileMenu();
      }
    },
    [config.items, closeMobileMenu],
  );

  const handleItemClick = useCallback(
    (id: string) => {
      closeMobileMenuAfterClickOn(id);
      actionMap.get(id)?.();
    },
    [closeMobileMenuAfterClickOn, actionMap],
  );

  const handleChildClick = useCallback(
    (childId: string) => {
      closeMobileMenuAfterClickOn(childId);
      onChildClickProp?.(childId);
      actionMap.get(childId)?.();
    },
    [closeMobileMenuAfterClickOn, onChildClickProp, actionMap],
  );

  return (
    <MenuBarLayout
      ref={menuBarRef}
      aria-label={config.title}
      isDesktop={isDesktop}
      isOpen={isOpen}
      className={className}
    >
      <MenuBarHeader
        icon={config.icon}
        title={config.title}
        onHeaderClick={config.onHeaderClick}
        className={headerClassName}
      />

      {config.search && (
        <MenuBarSearchInput
          query={config.search.query}
          onQueryChange={config.search.onQueryChange}
          onSubmit={config.search.onSubmit}
          placeholder={config.search.placeholder}
          clearLabel={config.search.clearLabel}
        />
      )}

      <MenuBarItemList>
        {config.search && (
          <div
            role="status"
            className={isNoMatch ? 'px-4 py-6 text-center text-sm text-muted-foreground' : 'sr-only'}
          >
            {isNoMatch ? config.search.noMatchesLabel : null}
          </div>
        )}
        {!isNoMatch &&
          visibleItems.map((item, index) => {
            const isActive = activeItemId === item.id;
            const previousGroupLabel = index > 0 ? visibleItems[index - 1].groupLabel : undefined;
            const groupLabel = item.groupLabel && item.groupLabel !== previousGroupLabel ? item.groupLabel : undefined;
            return (
              <React.Fragment key={item.id}>
                {groupLabel !== undefined && (
                  <MenuBarItemGroupLabel
                    label={groupLabel}
                    withSeparator={index > 0}
                  />
                )}
                <MenuBarItem
                  itemId={item.id}
                  icon={item.icon}
                  label={item.label}
                  badge={item.badge}
                  isActive={isActive}
                  isExpanded={effectiveExpandedItems.has(item.id)}
                  activeColorClass={activeColorClass}
                  collapseLabel={collapseLabel}
                  expandLabel={expandLabel}
                  childItems={item.children}
                  activeChildId={activeChildId}
                  expandedItems={effectiveExpandedItems}
                  onItemClick={() => handleItemClick(item.id)}
                  onToggleExpand={() => toggleTopLevelExpanded(item.id)}
                  onChildClick={handleChildClick}
                  onToggleChildExpand={toggleChildExpanded}
                  maxDepth={maxDepth}
                  backLabel={backLabel}
                  aggregateChildBadges={aggregateChildBadges}
                  dropData={item.dropData}
                  contextActions={item.contextActions}
                  itemActionsLabel={itemActionsLabel}
                  badgeLabel={badgeLabel}
                />
              </React.Fragment>
            );
          })}
      </MenuBarItemList>

      {footer}
    </MenuBarLayout>
  );
};

export default MenuBar;
