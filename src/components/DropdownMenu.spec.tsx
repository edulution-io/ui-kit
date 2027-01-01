/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

vi.mock('@fortawesome/react-fontawesome', () => ({
  FontAwesomeIcon: ({ className }: { className?: string }) => (
    <span
      data-testid="fa-icon"
      className={className}
    />
  ),
}));

import { useState } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
} from './DropdownMenu';
import { Dialog, DialogContent, DialogTitle } from './Dialog';

const firePenPointerDown = (element: Element) => {
  const event = new MouseEvent('pointerdown', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'pointerType', { value: 'pen' });
  fireEvent(element, event);
};

describe('DropdownMenu', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders trigger button', () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item 1</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    expect(screen.getByText('Open Menu')).toBeInTheDocument();
  });

  it('opens menu when trigger is clicked', async () => {
    const user = userEvent.setup();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item 1</DropdownMenuItem>
          <DropdownMenuItem>Item 2</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByText('Open Menu'));

    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('uses the contrast-safe glass panel surface for menu content', async () => {
    const user = userEvent.setup();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item 1</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByText('Open Menu'));

    let node = screen.getByText('Item 1').parentElement;
    while (node && !node.className.includes('liquid-glass-panel')) {
      node = node.parentElement;
    }

    expect(node).toBeInTheDocument();
    expect(node?.className).toContain('text-foreground');
  });

  it('applies a hover/highlight background to menu items', async () => {
    const user = userEvent.setup();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item 1</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByText('Open Menu'));

    const item = screen.getByText('Item 1').closest('[role="menuitem"]');
    expect(item?.className).toContain('focus:bg-accent');
    expect(item?.className).toContain('data-[highlighted]:bg-accent');
  });

  it('calls onClick handler when item is clicked', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={handleClick}>Action Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByText('Open Menu'));
    await user.click(screen.getByText('Action Item'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('renders label element', async () => {
    const user = userEvent.setup();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>My Label</DropdownMenuLabel>
          <DropdownMenuItem>Item 1</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByText('Open Menu'));

    expect(screen.getByText('My Label')).toBeInTheDocument();
  });

  it('renders separator', async () => {
    const user = userEvent.setup();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item 1</DropdownMenuItem>
          <DropdownMenuSeparator data-testid="separator" />
          <DropdownMenuItem>Item 2</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByText('Open Menu'));

    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('renders shortcut text', async () => {
    const user = userEvent.setup();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>
            Save
            <DropdownMenuShortcut>Ctrl+S</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByText('Open Menu'));

    expect(screen.getByText('Ctrl+S')).toBeInTheDocument();
  });

  it('renders checkbox item with checked state', async () => {
    const user = userEvent.setup();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked>Show Toolbar</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={false}>Show Sidebar</DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByText('Open Menu'));

    expect(screen.getByText('Show Toolbar')).toBeInTheDocument();
    expect(screen.getByText('Show Sidebar')).toBeInTheDocument();
  });

  it('disabled item has pointer-events-none styling', async () => {
    const user = userEvent.setup();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem disabled>Disabled Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByText('Open Menu'));

    const disabledItem = screen.getByText('Disabled Item').closest('[data-disabled]');
    expect(disabledItem).toBeInTheDocument();
  });

  it('does not show menu content before trigger is clicked', () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Hidden Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    expect(screen.queryByText('Hidden Item')).not.toBeInTheDocument();
  });

  it('synthesizes a click on pen pointerdown for a menu item', async () => {
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    });
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={handleClick}>Action Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByText('Open Menu'));
    firePenPointerDown(screen.getByText('Action Item'));

    expect(handleClick).toHaveBeenCalledTimes(1);
    rafSpy.mockRestore();
  });

  it('does not double-invoke onClick on a touch tap', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button type="button">Open Menu</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={handleClick}>Action Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByText('Open Menu'));
    const item = screen.getByText('Action Item');
    fireEvent.touchStart(item, { touches: [{ clientX: 0, clientY: 0 }] });
    fireEvent.click(item);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});

const CLOSING_ANIMATION = 'closing';

const simulateClosingAnimation = () => {
  const readStyles = window.getComputedStyle.bind(window);
  vi.stubGlobal('CSS', { ...window.CSS, escape: (value: string) => value });
  vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudoElement) => {
    const styles = readStyles(element, pseudoElement);
    if (element.getAttribute('role') !== 'menu') return styles;
    return new Proxy(styles, {
      get: (target, property) => {
        if (property === 'animationName') {
          return element.getAttribute('data-state') === 'closed' ? CLOSING_ANIMATION : 'none';
        }
        const value = Reflect.get(target, property) as unknown;
        return typeof value === 'function' ? (value.bind(target) as unknown) : value;
      },
    });
  });
};

const endClosingAnimation = async (menu: HTMLElement) => {
  const animationEnd = new Event('animationend', { bubbles: true });
  Object.defineProperty(animationEnd, 'animationName', { value: CLOSING_ANIMATION });
  fireEvent(menu, animationEnd);
  await waitFor(() => expect(menu).not.toBeInTheDocument());
  await act(
    () =>
      new Promise<void>((resolve) => {
        setTimeout(resolve, 20);
      }),
  );
};

const MenuOpeningDialog = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger>Create</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => setIsDialogOpen(true)}>New event</DropdownMenuItem>
          <DropdownMenuItem>Nothing</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={isDialogOpen}>
        <DialogContent
          closeLabel="Close"
          aria-describedby={undefined}
        >
          <DialogTitle>Event</DialogTitle>
          <input aria-label="Title" />
        </DialogContent>
      </Dialog>
    </>
  );
};

describe('DropdownMenu focus after its closing animation', () => {
  beforeEach(simulateClosingAnimation);

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('keeps the text typed into a dialog an item opened while the menu was still closing', async () => {
    const user = userEvent.setup();
    render(<MenuOpeningDialog />);

    await user.click(screen.getByText('Create'));
    const menu = screen.getByRole('menu');
    await user.click(screen.getByText('New event'));
    const title = screen.getByLabelText('Title');
    title.focus();
    await user.keyboard('AB');
    expect(menu).toBeInTheDocument();
    await endClosingAnimation(menu);
    await user.keyboard('CD');

    expect(title).toHaveFocus();
    expect(title).toHaveValue('ABCD');
  });

  it('returns focus to the trigger when nothing else has taken it', async () => {
    const user = userEvent.setup();
    render(<MenuOpeningDialog />);

    await user.click(screen.getByText('Create'));
    const menu = screen.getByRole('menu');
    await user.click(screen.getByText('Nothing'));
    await endClosingAnimation(menu);

    expect(screen.getByText('Create')).toHaveFocus();
  });

  it('runs the handler the consumer passed for the closing focus', async () => {
    const user = userEvent.setup();
    const onCloseAutoFocus = vi.fn((event: Event) => event.preventDefault());
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Create</DropdownMenuTrigger>
        <DropdownMenuContent onCloseAutoFocus={onCloseAutoFocus}>
          <DropdownMenuItem>Nothing</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByText('Create'));
    const menu = screen.getByRole('menu');
    await user.click(screen.getByText('Nothing'));
    await endClosingAnimation(menu);

    expect(onCloseAutoFocus).toHaveBeenCalledOnce();
    expect(screen.getByText('Create')).not.toHaveFocus();
  });

  it('returns focus to the trigger of a non-modal menu on Escape after an earlier close by clicking a field', async () => {
    const user = userEvent.setup();
    render(
      <>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger>Create</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Nothing</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <input aria-label="Search" />
      </>,
    );

    await user.click(screen.getByText('Create'));
    const firstMenu = screen.getByRole('menu');
    await user.click(screen.getByLabelText('Search'));
    await endClosingAnimation(firstMenu);
    expect(screen.getByLabelText('Search')).toHaveFocus();

    await user.click(screen.getByText('Create'));
    const secondMenu = screen.getByRole('menu');
    await user.keyboard('{Escape}');
    await endClosingAnimation(secondMenu);

    expect(screen.getByText('Create')).toHaveFocus();
  });
});
