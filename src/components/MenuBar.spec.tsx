/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MenuBar from './MenuBar';
import type { MenuBarProps, MenuBarConfig } from './MenuBar';

const createConfig = (overrides?: Partial<MenuBarConfig>): MenuBarConfig => ({
  title: 'Test App',
  icon: <span data-testid="header-icon">Icon</span>,
  color: 'bg-primary',
  onHeaderClick: vi.fn(),
  items: [
    {
      id: 'item-1',
      label: 'Item 1',
      icon: <span data-testid="item-1-icon">I1</span>,
      action: vi.fn(),
    },
    {
      id: 'item-2',
      label: 'Item 2',
      icon: <span data-testid="item-2-icon">I2</span>,
      action: vi.fn(),
      children: [
        { id: 'child-1', label: 'Child 1', action: vi.fn() },
        { id: 'child-2', label: 'Child 2', action: vi.fn() },
      ],
    },
  ],
  ...overrides,
});

const defaultProps: Omit<MenuBarProps, 'config'> = {
  activeItemId: 'item-1',
  isOpen: false,
  onOpenChange: vi.fn(),
  collapseLabel: 'Collapse',
  expandLabel: 'Expand',
  backLabel: 'Back',
  itemActionsLabel: 'Actions',
  badgeLabel: (count: number) => `${count} ungelesen`,
};

let matchMediaMatches = false;

beforeEach(() => {
  matchMediaMatches = false;
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: matchMediaMatches,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
});

describe('MenuBar', () => {
  it('renders header with title (icon slot was removed)', () => {
    const config = createConfig();
    render(
      <MenuBar
        {...defaultProps}
        config={config}
      />,
    );
    expect(screen.getByText('Test App')).toBeInTheDocument();
    expect(screen.queryByTestId('header-icon')).not.toBeInTheDocument();
  });

  it('renders all menu items', () => {
    const config = createConfig();
    render(
      <MenuBar
        {...defaultProps}
        config={config}
      />,
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('calls onHeaderClick when header is clicked', async () => {
    const user = userEvent.setup();
    const config = createConfig();
    render(
      <MenuBar
        {...defaultProps}
        config={config}
      />,
    );
    await user.click(screen.getByRole('button', { name: /Test App/i }).closest('button'));
    expect(config.onHeaderClick).toHaveBeenCalledTimes(1);
  });

  it('calls item action when item is clicked', async () => {
    const user = userEvent.setup();
    const config = createConfig();
    render(
      <MenuBar
        {...defaultProps}
        config={config}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Item 1' }));
    expect(config.items[0].action).toHaveBeenCalledTimes(1);
  });

  it('applies active color class to active item', () => {
    const config = createConfig();
    render(
      <MenuBar
        {...defaultProps}
        config={config}
        activeItemId="item-1"
      />,
    );
    const itemButton = screen.getByRole('button', { name: 'Item 1' });
    expect(itemButton.className).toContain('bg-primary');
  });

  it('auto-expands active item with children', () => {
    const config = createConfig();
    render(
      <MenuBar
        {...defaultProps}
        config={config}
        activeItemId="item-2"
      />,
    );
    expect(screen.getByText('Child 1')).toBeInTheDocument();
    expect(screen.getByText('Child 2')).toBeInTheDocument();
  });

  it('calls child action when child is clicked', async () => {
    const user = userEvent.setup();
    const config = createConfig();
    render(
      <MenuBar
        {...defaultProps}
        config={config}
        activeItemId="item-2"
      />,
    );
    await user.click(screen.getByText('Child 1'));
    expect(config.items[1].children[0].action).toHaveBeenCalledTimes(1);
  });

  it('highlights active child', () => {
    const config = createConfig();
    render(
      <MenuBar
        {...defaultProps}
        config={config}
        activeItemId="item-2"
        isChildActive={(item) => item.id === 'child-1'}
      />,
    );
    const activeChild = screen.getByText('Child 1').closest('button');
    expect(activeChild?.className).toContain('bg-accent');
  });

  it('renders footer when provided', () => {
    const config = createConfig();
    render(
      <MenuBar
        {...defaultProps}
        config={config}
        footer={<div data-testid="footer">Footer</div>}
      />,
    );
    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });

  it('merges headerClassName into the header row and keeps its own classes', () => {
    render(
      <MenuBar
        {...defaultProps}
        config={createConfig()}
        headerClassName="pl-12"
      />,
    );

    const header = screen.getByRole('heading', { name: 'Test App' }).closest('button')?.parentElement;
    expect(header).toHaveClass('pl-12', 'pt-2', 'pb-6');
  });

  it.each([
    ['desktop', false],
    ['mobile', true],
  ])('renders as a navigation landmark named after the app in %s mode', (_mode, matches) => {
    matchMediaMatches = matches;
    const config = createConfig();
    render(
      <MenuBar
        {...defaultProps}
        config={config}
      />,
    );
    expect(screen.getByRole('navigation', { name: 'Test App' })).toContainElement(screen.getByText('Test App'));
  });

  describe('mobile drawer', () => {
    const renderOpenDrawer = (config: MenuBarConfig, onOpenChange = vi.fn()) => {
      matchMediaMatches = true;
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="item-2"
          isOpen
          onOpenChange={onOpenChange}
        />,
      );
      return onOpenChange;
    };

    it('stays open after a child marked keepMenuOpen is tapped, and still runs its action', async () => {
      const user = userEvent.setup();
      const config = createConfig();
      config.items[1].children = [{ id: 'toggle', label: 'Toggle', action: vi.fn(), keepMenuOpen: true }];
      const onOpenChange = renderOpenDrawer(config);

      await user.click(screen.getByText('Toggle'));

      expect(config.items[1].children[0].action).toHaveBeenCalledTimes(1);
      expect(onOpenChange).not.toHaveBeenCalledWith(false);
    });

    it('stays open after a top-level item marked keepMenuOpen is tapped', async () => {
      const user = userEvent.setup();
      const config = createConfig();
      config.items[0].keepMenuOpen = true;
      const onOpenChange = renderOpenDrawer(config);

      await user.click(screen.getByText('Item 1'));

      expect(config.items[0].action).toHaveBeenCalledTimes(1);
      expect(onOpenChange).not.toHaveBeenCalledWith(false);
    });

    it('still closes after an unmarked top-level item is tapped, and runs its action', async () => {
      const user = userEvent.setup();
      const config = createConfig();
      const onOpenChange = renderOpenDrawer(config);

      await user.click(screen.getByText('Item 1'));

      expect(config.items[0].action).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('still closes after an unmarked child is tapped', async () => {
      const user = userEvent.setup();
      const onOpenChange = renderOpenDrawer(createConfig());

      await user.click(screen.getByText('Child 1'));

      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('lets long item and child names wrap to two lines in the drawer', () => {
      const config = createConfig();
      config.items[1].label = 'Subscribed calendars of the whole school';
      renderOpenDrawer(config);

      const drawerLabel = screen.getByText('Subscribed calendars of the whole school');
      const drawerChildLabel = screen.getByText('Child 1');
      const drawer = drawerLabel.closest('[data-layout="drawer"]');
      expect(drawer).toBeInTheDocument();
      expect(drawerLabel).toHaveClass('line-clamp-2', 'whitespace-normal');
      expect(drawerChildLabel).toHaveClass('line-clamp-2', 'whitespace-normal');
    });

    it('wraps long labels in the desktop sidebar too, so a large text scale does not cut them', () => {
      render(
        <MenuBar
          {...defaultProps}
          config={createConfig()}
        />,
      );

      [screen.getByText('Item 1'), screen.getByText('Child 1')].forEach((label) => {
        expect(label).toHaveClass('line-clamp-2', 'whitespace-normal', 'hyphens-auto', 'break-words');
        expect(label).not.toHaveClass('truncate');
      });
    });

    it('does not mark the desktop sidebar as a drawer', () => {
      render(
        <MenuBar
          {...defaultProps}
          config={createConfig()}
        />,
      );

      expect(screen.getByText('Item 1').closest('[data-layout="drawer"]')).toBeNull();
    });

    it('stays open while a pointer goes down inside a popover rendered outside it, and closes on any other outside pointer', () => {
      const onOpenChange = renderOpenDrawer(createConfig());
      const popover = document.createElement('div');
      popover.setAttribute('data-radix-popper-content-wrapper', '');
      const popoverItem = document.createElement('button');
      popover.appendChild(popoverItem);
      document.body.appendChild(popover);

      fireEvent.pointerDown(popoverItem);
      expect(onOpenChange).not.toHaveBeenCalledWith(false);

      fireEvent.pointerDown(document.body);
      expect(onOpenChange).toHaveBeenCalledWith(false);
      popover.remove();
    });
  });

  describe('deeply nested submenus', () => {
    const createNestedConfig = () =>
      createConfig({
        items: [
          {
            id: 'item-1',
            label: 'Item 1',
            icon: <span data-testid="item-1-icon">I1</span>,
            action: vi.fn(),
            children: [
              {
                id: 'child-1',
                label: 'Child 1',
                action: vi.fn(),
                children: [
                  { id: 'grandchild-1', label: 'Grandchild 1', action: vi.fn() },
                  { id: 'grandchild-2', label: 'Grandchild 2', action: vi.fn() },
                ],
              },
              { id: 'child-2', label: 'Child 2', action: vi.fn() },
            ],
          },
        ],
      });

    it('auto-expands ancestors of active child at depth 2', () => {
      const config = createNestedConfig();
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="item-1"
          isChildActive={(item) => item.id === 'grandchild-1'}
        />,
      );
      expect(screen.getByText('Child 1')).toBeInTheDocument();
      expect(screen.getByText('Grandchild 1')).toBeInTheDocument();
    });

    it('calls correct action for deeply nested child click', async () => {
      const user = userEvent.setup();
      const config = createNestedConfig();
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="item-1"
          isChildActive={(item) => item.id === 'grandchild-1'}
        />,
      );
      await user.click(screen.getByText('Grandchild 1'));
      const grandchild = config.items[0].children?.[0].children?.[0];
      expect(grandchild?.action).toHaveBeenCalledTimes(1);
    });

    it('single-level children still work identically (backward compat)', async () => {
      const user = userEvent.setup();
      const config = createConfig();
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="item-2"
        />,
      );
      await user.click(screen.getByText('Child 1'));
      expect(config.items[1].children?.[0].action).toHaveBeenCalledTimes(1);
    });

    it('does not highlight any child when isChildActive returns false everywhere', () => {
      const config = createNestedConfig();
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="item-1"
          isChildActive={() => false}
        />,
      );
      const grandchild = screen.getByText('Grandchild 1').closest('button');
      expect(grandchild?.className).not.toContain('font-bold');
    });

    it('fires onChildClick before the child action runs', async () => {
      const user = userEvent.setup();
      const onChildClick = vi.fn();
      const childAction = vi.fn();
      const config = createConfig({
        items: [
          {
            id: 'item-1',
            label: 'Item 1',
            icon: <span>I1</span>,
            action: vi.fn(),
            children: [{ id: 'child-1', label: 'Child 1', action: childAction }],
          },
        ],
      });
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="item-1"
          onChildClick={onChildClick}
        />,
      );
      await user.click(screen.getByText('Child 1'));
      expect(onChildClick).toHaveBeenCalledWith('child-1');
      expect(childAction).toHaveBeenCalledTimes(1);
      const onChildClickOrder = onChildClick.mock.invocationCallOrder[0];
      const childActionOrder = childAction.mock.invocationCallOrder[0];
      expect(onChildClickOrder).toBeLessThan(childActionOrder);
    });

    it('switches to drill-down view at maxDepth and restores via back button', async () => {
      const user = userEvent.setup();
      const config = createNestedConfig();
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="item-1"
          maxDepth={0}
          backLabel="Zurück"
        />,
      );
      expect(screen.queryByRole('button', { name: 'Zurück' })).not.toBeInTheDocument();
      expect(screen.queryByText('Grandchild 1')).not.toBeInTheDocument();
      await user.click(screen.getByText('Child 1'));
      const backButton = screen.getByRole('button', { name: 'Zurück' });
      expect(backButton).toBeInTheDocument();
      expect(screen.getByText('Grandchild 1')).toBeInTheDocument();
      expect(screen.getByText('Grandchild 2')).toBeInTheDocument();
      await user.click(backButton);
      expect(screen.queryByRole('button', { name: 'Zurück' })).not.toBeInTheDocument();
      expect(screen.queryByText('Grandchild 1')).not.toBeInTheDocument();
      expect(screen.getByText('Child 1')).toBeInTheDocument();
    });

    it('collapses previous top-level when activeItemId changes (single-expand)', () => {
      const config = createConfig();
      const { rerender } = render(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="item-2"
        />,
      );
      expect(screen.getByText('Child 1')).toBeInTheDocument();
      const item2ChildrenRegion = screen.getByText('Child 1').closest('[role="region"]');
      expect(item2ChildrenRegion?.className).toContain('grid-rows-[1fr]');

      rerender(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="item-1"
        />,
      );
      const collapsedRegion = screen.getByText('Child 1').closest('[role="region"]');
      expect(collapsedRegion?.className).toContain('grid-rows-[0fr]');
    });

    it('preserves drill-down state across parent re-renders with fresh config refs', async () => {
      const user = userEvent.setup();
      const makeConfig = () => createNestedConfig();
      const { rerender } = render(
        <MenuBar
          {...defaultProps}
          config={makeConfig()}
          activeItemId="item-1"
          maxDepth={0}
          backLabel="Zurück"
        />,
      );
      await user.click(screen.getByText('Child 1'));
      expect(screen.getByRole('button', { name: 'Zurück' })).toBeInTheDocument();
      expect(screen.getByText('Grandchild 1')).toBeInTheDocument();
      rerender(
        <MenuBar
          {...defaultProps}
          config={makeConfig()}
          activeItemId="item-1"
          maxDepth={0}
          backLabel="Zurück"
        />,
      );
      expect(screen.getByRole('button', { name: 'Zurück' })).toBeInTheDocument();
      expect(screen.getByText('Grandchild 1')).toBeInTheDocument();
    });

    it('reflects updated isChildActive predicate on re-render', () => {
      const config = createNestedConfig();
      const { rerender } = render(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="item-1"
          isChildActive={(item) => item.id === 'grandchild-1'}
        />,
      );
      expect(screen.getByText('Grandchild 1').closest('button')?.className).toContain('font-bold');
      rerender(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="item-1"
          isChildActive={(item) => item.id === 'grandchild-2'}
        />,
      );
      expect(screen.getByText('Grandchild 2').closest('button')?.className).toContain('font-bold');
      expect(screen.getByText('Grandchild 1').closest('button')?.className).not.toContain('font-bold');
    });
  });

  describe('context actions (kebab) integration', () => {
    it('renders the kebab trigger on a top-level item that supplies contextActions', () => {
      const config = createConfig({
        items: [
          {
            id: 'item-1',
            label: 'Item 1',
            icon: <span>I1</span>,
            action: vi.fn(),
            contextActions: [{ id: 'rename', label: 'Rename', onClick: vi.fn() }],
          },
        ],
      });
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          itemActionsLabel="Manage entry"
        />,
      );
      expect(screen.getByRole('button', { name: 'Manage entry' })).toBeInTheDocument();
    });

    it('does not render a kebab when an item has no contextActions', () => {
      const config = createConfig();
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          itemActionsLabel="Manage entry"
        />,
      );
      expect(screen.queryByRole('button', { name: 'Manage entry' })).not.toBeInTheDocument();
    });

    it('opens the kebab menu and invokes the action onClick through MenuBarItem', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      const config = createConfig({
        items: [
          {
            id: 'item-1',
            label: 'Item 1',
            icon: <span>I1</span>,
            action: vi.fn(),
            contextActions: [{ id: 'rename', label: 'Rename', onClick }],
          },
        ],
      });
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          itemActionsLabel="Manage entry"
        />,
      );
      await user.click(screen.getByRole('button', { name: 'Manage entry' }));
      await user.click(screen.getByText('Rename'));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('propagates itemActionsLabel down to a child kebab via MenuBarSubItem', () => {
      const config = createConfig({
        items: [
          {
            id: 'item-1',
            label: 'Item 1',
            icon: <span>I1</span>,
            action: vi.fn(),
            children: [
              {
                id: 'child-1',
                label: 'Child 1',
                action: vi.fn(),
                contextActions: [{ id: 'delete', label: 'Delete', onClick: vi.fn() }],
              },
            ],
          },
        ],
      });
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="item-1"
          itemActionsLabel="Manage entry"
        />,
      );
      expect(screen.getByRole('button', { name: 'Manage entry' })).toBeInTheDocument();
    });
  });

  describe('section grouping (groupLabel)', () => {
    const createGroupedConfig = (): MenuBarConfig =>
      createConfig({
        items: [
          { id: 'classes', label: 'Classes', icon: <span>C</span>, action: vi.fn(), groupLabel: 'Conversations' },
          { id: 'projects', label: 'Projects', icon: <span>P</span>, action: vi.fn(), groupLabel: 'Conversations' },
          { id: 'ai', label: 'AI Chat', icon: <span>A</span>, action: vi.fn(), groupLabel: 'Assistant' },
        ],
      });

    it('renders a section header for each group exactly once', () => {
      render(
        <MenuBar
          {...defaultProps}
          config={createGroupedConfig()}
          activeItemId="classes"
        />,
      );
      expect(screen.getAllByText('Conversations')).toHaveLength(1);
      expect(screen.getAllByText('Assistant')).toHaveLength(1);
    });

    it('keeps every grouped item visible under its header', () => {
      render(
        <MenuBar
          {...defaultProps}
          config={createGroupedConfig()}
          activeItemId="classes"
        />,
      );
      expect(screen.getByText('Classes')).toBeInTheDocument();
      expect(screen.getByText('Projects')).toBeInTheDocument();
      expect(screen.getByText('AI Chat')).toBeInTheDocument();
    });

    it('renders no section header when items have no groupLabel', () => {
      render(
        <MenuBar
          {...defaultProps}
          config={createConfig()}
        />,
      );
      expect(screen.queryByText('Conversations')).not.toBeInTheDocument();
      expect(screen.queryByText('Assistant')).not.toBeInTheDocument();
    });
  });

  describe('search integration (opt-in)', () => {
    const createDeepConfig = (searchOverride?: MenuBarConfig['search']): MenuBarConfig =>
      createConfig({
        items: [
          {
            id: 'root',
            label: 'Root',
            icon: <span>R</span>,
            action: vi.fn(),
            children: [
              {
                id: 'branch-a',
                label: 'BranchAlpha',
                action: vi.fn(),
                children: [
                  { id: 'leaf-target', label: 'TargetLeaf', action: vi.fn() },
                  { id: 'leaf-other', label: 'OtherLeaf', action: vi.fn() },
                ],
              },
              { id: 'branch-b', label: 'BranchBeta', action: vi.fn() },
            ],
          },
          {
            id: 'sibling',
            label: 'Sibling',
            icon: <span>S</span>,
            action: vi.fn(),
          },
        ],
        search: searchOverride,
      });

    it('does not render a search input when config.search is absent', () => {
      const config = createDeepConfig();
      render(
        <MenuBar
          {...defaultProps}
          config={config}
        />,
      );
      expect(screen.queryByPlaceholderText('Find…')).not.toBeInTheDocument();
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('renders the search input with the consumer placeholder when config.search is set', () => {
      const config = createDeepConfig({
        query: '',
        onQueryChange: vi.fn(),
        placeholder: 'Find pages',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
      });
      render(
        <MenuBar
          {...defaultProps}
          config={config}
        />,
      );
      expect(screen.getByPlaceholderText('Find pages')).toBeInTheDocument();
    });

    it('leaves items visible when the query is empty', () => {
      const config = createDeepConfig({
        query: '',
        onQueryChange: vi.fn(),
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
      });
      render(
        <MenuBar
          {...defaultProps}
          config={config}
        />,
      );
      expect(screen.getByText('Root')).toBeInTheDocument();
      expect(screen.getByText('Sibling')).toBeInTheDocument();
    });

    it('treats a whitespace-only query as empty (no filtering)', () => {
      const config = createDeepConfig({
        query: '   ',
        onQueryChange: vi.fn(),
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
      });
      render(
        <MenuBar
          {...defaultProps}
          config={config}
        />,
      );
      expect(screen.getByText('Root')).toBeInTheDocument();
      expect(screen.getByText('Sibling')).toBeInTheDocument();
      expect(screen.queryByText('No matches')).not.toBeInTheDocument();
    });

    it('announces the empty state through a status region that is already mounted while matches exist', () => {
      const search = {
        query: 'sibling',
        onQueryChange: vi.fn(),
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
      };
      const { rerender } = render(
        <MenuBar
          {...defaultProps}
          config={createDeepConfig(search)}
        />,
      );
      const region = screen.getByRole('status');
      expect(region).toBeEmptyDOMElement();

      rerender(
        <MenuBar
          {...defaultProps}
          config={createDeepConfig({ ...search, query: 'zzzz' })}
        />,
      );
      expect(screen.getByRole('status')).toBe(region);
      expect(region).toHaveTextContent('No matches');
    });

    it('keeps a top-level match visible and filters siblings out', () => {
      const config = createDeepConfig({
        query: 'sibling',
        onQueryChange: vi.fn(),
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
      });
      render(
        <MenuBar
          {...defaultProps}
          config={config}
        />,
      );
      expect(screen.getByText('Sibling')).toBeInTheDocument();
      expect(screen.queryByText('Root')).not.toBeInTheDocument();
    });

    it('auto-expands ancestors when only a deep descendant matches', () => {
      const config = createDeepConfig({
        query: 'targetleaf',
        onQueryChange: vi.fn(),
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
      });
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="sibling"
        />,
      );
      expect(screen.getByText('Root')).toBeInTheDocument();
      expect(screen.getByText('BranchAlpha')).toBeInTheDocument();
      expect(screen.getByText('TargetLeaf')).toBeInTheDocument();
      expect(screen.queryByText('OtherLeaf')).not.toBeInTheDocument();
      expect(screen.queryByText('BranchBeta')).not.toBeInTheDocument();
      expect(screen.queryByText('Sibling')).not.toBeInTheDocument();
    });

    it('matches case-insensitively', () => {
      const config = createDeepConfig({
        query: 'SIBLING',
        onQueryChange: vi.fn(),
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
      });
      render(
        <MenuBar
          {...defaultProps}
          config={config}
        />,
      );
      expect(screen.getByText('Sibling')).toBeInTheDocument();
    });

    it('renders the consumer no-matches label when nothing matches', () => {
      const config = createDeepConfig({
        query: 'zzz-no-hit',
        onQueryChange: vi.fn(),
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'Nothing here',
      });
      render(
        <MenuBar
          {...defaultProps}
          config={config}
        />,
      );
      expect(screen.getByText('Nothing here')).toBeInTheDocument();
      expect(screen.queryByText('Root')).not.toBeInTheDocument();
    });

    it('calls onQueryChange with empty string when the clear button is pressed', async () => {
      const onQueryChange = vi.fn();
      const config = createDeepConfig({
        query: 'sibling',
        onQueryChange,
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
      });
      const user = userEvent.setup();
      render(
        <MenuBar
          {...defaultProps}
          config={config}
        />,
      );
      await user.click(screen.getByRole('button', { name: 'Leeren' }));
      expect(onQueryChange).toHaveBeenCalledWith('');
    });

    it('clears via Escape without bubbling the key event to wrapping dialogs', async () => {
      const onQueryChange = vi.fn();
      const parentKeyDown = vi.fn();
      const config = createDeepConfig({
        query: 'sibling',
        onQueryChange,
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
      });
      const user = userEvent.setup();
      render(
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        <div onKeyDown={parentKeyDown}>
          <MenuBar
            {...defaultProps}
            config={config}
          />
        </div>,
      );
      screen.getByPlaceholderText('Find').focus();
      await user.keyboard('{Escape}');
      expect(onQueryChange).toHaveBeenCalledWith('');
      expect(parentKeyDown).not.toHaveBeenCalled();
    });

    it('fires onSubmit with the trimmed query on Enter', async () => {
      const onSubmit = vi.fn();
      const config = createDeepConfig({
        query: '  target  ',
        onQueryChange: vi.fn(),
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
        onSubmit,
      });
      const user = userEvent.setup();
      render(
        <MenuBar
          {...defaultProps}
          config={config}
        />,
      );
      screen.getByPlaceholderText('Find').focus();
      await user.keyboard('{Enter}');
      expect(onSubmit).toHaveBeenCalledWith('target');
    });

    it('does not fire onSubmit on Enter when the query is effectively empty', async () => {
      const onSubmit = vi.fn();
      const config = createDeepConfig({
        query: '   ',
        onQueryChange: vi.fn(),
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
        onSubmit,
      });
      const user = userEvent.setup();
      render(
        <MenuBar
          {...defaultProps}
          config={config}
        />,
      );
      screen.getByPlaceholderText('Find').focus();
      await user.keyboard('{Enter}');
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('still renders the search input in mobile layout', () => {
      matchMediaMatches = true;
      const config = createDeepConfig({
        query: '',
        onQueryChange: vi.fn(),
        placeholder: 'Find mobile',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
      });
      render(
        <MenuBar
          {...defaultProps}
          config={config}
          isOpen
        />,
      );
      expect(screen.getByPlaceholderText('Find mobile')).toBeInTheDocument();
    });

    it('restores the original expansion state after the query clears', () => {
      const config = createDeepConfig({
        query: 'targetleaf',
        onQueryChange: vi.fn(),
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
      });
      const { rerender } = render(
        <MenuBar
          {...defaultProps}
          config={config}
          activeItemId="sibling"
        />,
      );
      expect(screen.getByText('TargetLeaf')).toBeInTheDocument();
      expect(screen.queryByText('Sibling')).not.toBeInTheDocument();

      const clearedConfig = createDeepConfig({
        query: '',
        onQueryChange: vi.fn(),
        placeholder: 'Find',
        clearLabel: 'Leeren',
        noMatchesLabel: 'No matches',
      });
      rerender(
        <MenuBar
          {...defaultProps}
          config={clearedConfig}
          activeItemId="sibling"
        />,
      );
      expect(screen.getByText('Sibling')).toBeInTheDocument();
      const rootRegion = screen.getByText('BranchAlpha').closest('[role="region"]');
      expect(rootRegion?.className).toContain('grid-rows-[0fr]');
    });
  });
});
