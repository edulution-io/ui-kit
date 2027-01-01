/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { createRef } from 'react';
import type { Mock } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DndContext, useDroppable } from '@dnd-kit/core';
import MenuBarItem from './MenuBarItem';
import type { MenuBarItemProps } from './MenuBarItem';

vi.mock('@dnd-kit/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@dnd-kit/core')>();
  return { ...actual, useDroppable: vi.fn(actual.useDroppable), useDndContext: vi.fn(actual.useDndContext) };
});

const droppableDisabledFor = (id: string): boolean | undefined => {
  const { calls } = (useDroppable as unknown as Mock).mock;
  const lastCall = [...calls].reverse().find((c) => (c[0] as { id?: string })?.id === id);
  const [args] = lastCall ?? [];
  return (args as { disabled?: boolean } | undefined)?.disabled;
};

describe('MenuBarItem', () => {
  beforeEach(() => {
    (useDroppable as unknown as Mock).mockClear();
  });

  const defaultProps: MenuBarItemProps = {
    itemId: 'menu-item',
    icon: <span data-testid="icon">Icon</span>,
    label: 'Menu Item',
    isActive: false,
    isExpanded: false,
    activeColorClass: 'bg-secondary',
    collapseLabel: 'Collapse',
    expandLabel: 'Expand',
    backLabel: 'Back',
    itemActionsLabel: 'Actions',
    badgeLabel: (count: number) => `${count} ungelesen`,
    onItemClick: vi.fn(),
    onToggleExpand: vi.fn(),
  };

  it('renders label correctly', () => {
    render(<MenuBarItem {...defaultProps} />);
    expect(screen.getByText('Menu Item')).toBeInTheDocument();
  });

  it('renders icon correctly', () => {
    render(<MenuBarItem {...defaultProps} />);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('forwards ref to the div element', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <MenuBarItem
        ref={ref}
        {...defaultProps}
      />,
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('calls onItemClick when clicked', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    render(
      <MenuBarItem
        {...defaultProps}
        onItemClick={handleClick}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Menu Item' }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies activeColorClass when active', () => {
    render(
      <MenuBarItem
        {...defaultProps}
        isActive
      />,
    );
    const button = screen.getByRole('button', { name: 'Menu Item' });
    expect(button.className).toContain('bg-secondary');
  });

  it('does not apply activeColorClass when inactive', () => {
    render(<MenuBarItem {...defaultProps} />);
    const button = screen.getByRole('button', { name: 'Menu Item' });
    expect(button.className).not.toContain('bg-secondary');
  });

  it('uses the primary theme color for the leading hover indicator', () => {
    render(<MenuBarItem {...defaultProps} />);
    const button = screen.getByRole('button', { name: 'Menu Item' });

    expect(button.className).toContain('before:bg-primary');
    expect(button.className).not.toContain('before:bg-colorSuccess');
  });

  it('renders aggregate badges with compact subtle styling', () => {
    render(
      <MenuBarItem
        {...defaultProps}
        aggregateChildBadges
        childItems={[
          { id: 'child-1', label: 'Child 1', badge: 5 },
          { id: 'child-2', label: 'Child 2', badge: 7 },
        ]}
      />,
    );
    const badge = screen.getByLabelText('12 ungelesen');
    expect(badge.className).toContain('h-4');
    expect(badge.className).toContain('min-w-4');
    expect(badge.className).toContain('bg-accent');
    expect(badge.className).toContain('text-foreground');
    expect(badge.className).toContain('dark:text-primary-foreground');
    expect(badge.className).toContain('text-2xs');
    expect(badge.className).toContain('font-medium');
  });

  it('leaves a child that opts out of the aggregation out of the parent badge', () => {
    render(
      <MenuBarItem
        {...defaultProps}
        aggregateChildBadges
        childItems={[
          { id: 'inbox', label: 'Inbox', badge: 5 },
          { id: 'drafts', label: 'Drafts', badge: 4 },
          { id: 'trash', label: 'Trash', badge: 7, excludeFromBadgeAggregation: true },
        ]}
      />,
    );
    expect(screen.getByLabelText('9 ungelesen')).toBeInTheDocument();
    expect(screen.queryByLabelText('16 ungelesen')).toBeNull();
  });

  it('renders an own badge for a childless item using the same subtle styling', () => {
    render(
      <MenuBarItem
        {...defaultProps}
        badge={5}
      />,
    );
    const badge = screen.getByLabelText('5 ungelesen');
    expect(badge.className).toContain('bg-accent');
    expect(badge.className).toContain('h-4');
    expect(badge.className).toContain('text-2xs');
  });

  it('does not render an own badge once the item has children', () => {
    render(
      <MenuBarItem
        {...defaultProps}
        badge={5}
        childItems={[{ id: 'child-1', label: 'Child 1' }]}
      />,
    );
    expect(screen.queryByLabelText('5 ungelesen')).toBeNull();
  });

  it('reads the badge with the label the caller builds from the count', () => {
    render(
      <MenuBarItem
        {...defaultProps}
        badge={5}
        badgeLabel={(count) => `${count} non lus`}
      />,
    );
    expect(screen.getByLabelText('5 non lus')).toBeInTheDocument();
    expect(screen.queryByLabelText('5 unread')).toBeNull();
  });

  it('names the children region after the item, without an English suffix', () => {
    render(
      <MenuBarItem
        {...defaultProps}
        label="Posteingang"
        isExpanded
        childItems={[{ id: 'child-1', label: 'Child 1', action: vi.fn() }]}
      />,
    );
    expect(screen.getByRole('region', { name: 'Posteingang' })).toBeInTheDocument();
  });

  it('shows expand button when has children', () => {
    render(
      <MenuBarItem
        {...defaultProps}
        childItems={[{ id: 'child-1', label: 'Child 1' }]}
      />,
    );
    expect(screen.getByLabelText('Expand')).toBeInTheDocument();
  });

  it('does not show expand button when no children', () => {
    render(<MenuBarItem {...defaultProps} />);
    expect(screen.queryByLabelText('Expand')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Collapse')).not.toBeInTheDocument();
  });

  it('shows collapse label when expanded', () => {
    render(
      <MenuBarItem
        {...defaultProps}
        isExpanded
        childItems={[{ id: 'child-1', label: 'Child 1' }]}
      />,
    );
    expect(screen.getByLabelText('Collapse')).toBeInTheDocument();
  });

  it('renders child items when expanded', () => {
    render(
      <MenuBarItem
        {...defaultProps}
        isExpanded
        childItems={[
          { id: 'child-1', label: 'Child 1' },
          { id: 'child-2', label: 'Child 2' },
        ]}
      />,
    );
    expect(screen.getByText('Child 1')).toBeInTheDocument();
    expect(screen.getByText('Child 2')).toBeInTheDocument();
  });

  it('calls onChildClick when child is clicked', async () => {
    const user = userEvent.setup();
    const handleChildClick = vi.fn();
    render(
      <MenuBarItem
        {...defaultProps}
        isExpanded
        childItems={[{ id: 'child-1', label: 'Child 1' }]}
        onChildClick={handleChildClick}
      />,
    );
    await user.click(screen.getByText('Child 1'));
    expect(handleChildClick).toHaveBeenCalledWith('child-1');
  });

  it('highlights active child', () => {
    render(
      <MenuBarItem
        {...defaultProps}
        isExpanded
        childItems={[
          { id: 'child-1', label: 'Child 1' },
          { id: 'child-2', label: 'Child 2' },
        ]}
        activeChildId="child-1"
      />,
    );
    const activeChild = screen.getByText('Child 1').closest('button');
    expect(activeChild?.className).toContain('bg-accent');
    expect(activeChild?.className).toContain('font-bold');
  });

  it('calls onItemClick and onToggleExpand when clicking item with collapsed children', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    const handleToggle = vi.fn();
    render(
      <MenuBarItem
        {...defaultProps}
        onItemClick={handleClick}
        onToggleExpand={handleToggle}
        childItems={[{ id: 'child-1', label: 'Child 1' }]}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Menu Item' }));
    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(handleToggle).toHaveBeenCalledTimes(1);
  });

  it('merges custom className', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <MenuBarItem
        ref={ref}
        {...defaultProps}
        className="my-custom-class"
      />,
    );
    expect(ref.current?.className).toContain('my-custom-class');
  });

  describe('nested children (recursive submenus)', () => {
    const nestedChildItems = [
      {
        id: 'child-1',
        label: 'Child 1',
        children: [
          { id: 'grandchild-1', label: 'Grandchild 1' },
          { id: 'grandchild-2', label: 'Grandchild 2' },
        ],
      },
      { id: 'child-2', label: 'Child 2' },
    ];

    it('renders grandchildren when both parent and child are expanded', () => {
      render(
        <MenuBarItem
          {...defaultProps}
          isExpanded
          childItems={nestedChildItems}
          expandedItems={new Set(['child-1'])}
        />,
      );
      expect(screen.getByText('Grandchild 1')).toBeInTheDocument();
      expect(screen.getByText('Grandchild 2')).toBeInTheDocument();
    });

    it('shows chevron on child items that have their own children', () => {
      render(
        <MenuBarItem
          {...defaultProps}
          isExpanded
          childItems={nestedChildItems}
          expandedItems={new Set()}
          collapseLabel="Collapse"
          expandLabel="Expand"
        />,
      );
      expect(screen.getByLabelText('Collapse')).toBeInTheDocument();
      const childExpandButtons = screen.getAllByLabelText('Expand');
      expect(childExpandButtons).toHaveLength(1);
    });

    it('calls onChildClick with correct ID for deeply nested child', async () => {
      const user = userEvent.setup();
      const handleChildClick = vi.fn();
      render(
        <MenuBarItem
          {...defaultProps}
          isExpanded
          childItems={nestedChildItems}
          expandedItems={new Set(['child-1'])}
          onChildClick={handleChildClick}
        />,
      );
      await user.click(screen.getByText('Grandchild 1'));
      expect(handleChildClick).toHaveBeenCalledWith('grandchild-1');
    });

    it('highlights active child at depth 2', () => {
      render(
        <MenuBarItem
          {...defaultProps}
          isExpanded
          childItems={nestedChildItems}
          expandedItems={new Set(['child-1'])}
          activeChildId="grandchild-1"
        />,
      );
      const activeChild = screen.getByText('Grandchild 1').closest('button');
      expect(activeChild?.className).toContain('bg-accent');
      expect(activeChild?.className).toContain('font-bold');
    });

    it('calls onToggleChildExpand when chevron on nested child is clicked', async () => {
      const user = userEvent.setup();
      const handleToggleChildExpand = vi.fn();
      render(
        <MenuBarItem
          {...defaultProps}
          isExpanded
          childItems={nestedChildItems}
          expandedItems={new Set()}
          onToggleChildExpand={handleToggleChildExpand}
          collapseLabel="Collapse"
          expandLabel="Expand"
        />,
      );
      const expandButtons = screen.getAllByLabelText('Expand');
      const childExpandButton = expandButtons[expandButtons.length - 1];
      await user.click(childExpandButton);
      expect(handleToggleChildExpand).toHaveBeenCalledWith('child-1');
    });

    it('does not render grandchildren when child is collapsed', () => {
      render(
        <MenuBarItem
          {...defaultProps}
          isExpanded
          childItems={nestedChildItems}
          expandedItems={new Set()}
        />,
      );
      expect(screen.getByText('Child 1')).toBeInTheDocument();
      expect(screen.getByText('Grandchild 1')).toBeInTheDocument();
      const grandchildRegion = screen.getByText('Grandchild 1').closest('[role="region"]');
      expect(grandchildRegion?.className).toContain('grid-rows-[0fr]');
    });
  });

  describe('drag-and-drop spring-load', () => {
    const dropData = { accepts: 'mail-message', onDrop: vi.fn() };

    it('keeps the droppable enabled for a parent with children but no dropData so it can spring-load', () => {
      render(
        <DndContext>
          <MenuBarItem
            {...defaultProps}
            childItems={[{ id: 'child-1', label: 'Child 1' }]}
          />
        </DndContext>,
      );
      expect(droppableDisabledFor('menu-item-drop')).toBe(false);
    });

    it('disables the droppable for a leaf with no children and no dropData', () => {
      render(
        <DndContext>
          <MenuBarItem {...defaultProps} />
        </DndContext>,
      );
      expect(droppableDisabledFor('menu-item-drop')).toBe(true);
    });

    it('highlights as an active drop target only when it has its own dropData', () => {
      const mock = useDroppable as unknown as Mock;
      const originalImpl = mock.getMockImplementation();
      mock.mockReturnValue({ setNodeRef: vi.fn(), isOver: true });
      try {
        const { rerender } = render(
          <DndContext>
            <MenuBarItem
              {...defaultProps}
              childItems={[{ id: 'child-1', label: 'Child 1' }]}
            />
          </DndContext>,
        );
        expect(screen.getByRole('button', { name: 'Menu Item' }).className).not.toContain('outline-primary');
        rerender(
          <DndContext>
            <MenuBarItem
              {...defaultProps}
              childItems={[{ id: 'child-1', label: 'Child 1' }]}
              dropData={dropData}
            />
          </DndContext>,
        );
        expect(screen.getByRole('button', { name: 'Menu Item' }).className).toContain('outline-primary');
      } finally {
        if (originalImpl) mock.mockImplementation(originalImpl);
      }
    });

    it('spring-loads a collapsed parent open after a drag hovers it', () => {
      vi.useFakeTimers();
      const mock = useDroppable as unknown as Mock;
      const originalImpl = mock.getMockImplementation();
      mock.mockReturnValue({ setNodeRef: vi.fn(), isOver: true });
      try {
        const onToggleExpand = vi.fn();
        render(
          <DndContext>
            <MenuBarItem
              {...defaultProps}
              onToggleExpand={onToggleExpand}
              childItems={[{ id: 'child-1', label: 'Child 1' }]}
            />
          </DndContext>,
        );
        expect(onToggleExpand).not.toHaveBeenCalled();
        act(() => {
          vi.advanceTimersByTime(600);
        });
        expect(onToggleExpand).toHaveBeenCalledTimes(1);
      } finally {
        vi.useRealTimers();
        if (originalImpl) mock.mockImplementation(originalImpl);
      }
    });

    it('does not spring-load an already expanded parent', () => {
      vi.useFakeTimers();
      const mock = useDroppable as unknown as Mock;
      const originalImpl = mock.getMockImplementation();
      mock.mockReturnValue({ setNodeRef: vi.fn(), isOver: true });
      try {
        const onToggleExpand = vi.fn();
        render(
          <DndContext>
            <MenuBarItem
              {...defaultProps}
              isExpanded
              onToggleExpand={onToggleExpand}
              childItems={[{ id: 'child-1', label: 'Child 1' }]}
            />
          </DndContext>,
        );
        act(() => {
          vi.advanceTimersByTime(600);
        });
        expect(onToggleExpand).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
        if (originalImpl) mock.mockImplementation(originalImpl);
      }
    });
  });
});
