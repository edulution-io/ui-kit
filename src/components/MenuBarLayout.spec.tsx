/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import MenuBarLayout from './MenuBarLayout';

describe('MenuBarLayout', () => {
  it('renders children correctly', () => {
    render(<MenuBarLayout isDesktop>Menu content</MenuBarLayout>);
    expect(screen.getByText('Menu content')).toBeInTheDocument();
  });

  it('forwards ref to the inner div element', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <MenuBarLayout
        ref={ref}
        isDesktop
      >
        Ref test
      </MenuBarLayout>,
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('renders as a navigation landmark in desktop mode', () => {
    render(
      <MenuBarLayout
        isDesktop
        data-testid="layout"
      >
        Desktop
      </MenuBarLayout>,
    );
    const navigation = screen.getByText('Desktop').closest('nav');
    expect(navigation).toBeInTheDocument();
  });

  it('uses the plain liquid glass surface of the app sidebar in desktop mode', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <MenuBarLayout
        ref={ref}
        isDesktop
      >
        Desktop
      </MenuBarLayout>,
    );
    expect(ref.current).toHaveClass('liquid-glass');
    expect(ref.current).not.toHaveClass('liquid-glass-panel');
    expect(ref.current).not.toHaveClass('liquid-glass-overlay');
  });

  it('renders as fixed drawer in mobile mode', () => {
    render(
      <MenuBarLayout
        isDesktop={false}
        data-testid="layout"
      >
        Mobile
      </MenuBarLayout>,
    );
    expect(screen.getByText('Mobile').closest('nav')).toHaveClass('fixed');
  });

  it('applies translate-x-0 when mobile drawer is open', () => {
    const { container } = render(
      <MenuBarLayout
        isDesktop={false}
        isOpen
      >
        Open
      </MenuBarLayout>,
    );
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('translate-x-0');
    expect(wrapper.className).not.toContain('-translate-x-full');
  });

  it('uses the tinted liquid glass overlay surface of the mobile app sidebar so it stays legible over page content', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <MenuBarLayout
        ref={ref}
        isDesktop={false}
      >
        Mobile
      </MenuBarLayout>,
    );
    expect(ref.current).toHaveClass('liquid-glass');
    expect(ref.current).toHaveClass('liquid-glass-overlay');
    expect(ref.current).not.toHaveClass('liquid-glass-panel');
  });

  it('widens the mobile drawer by the left safe area and keeps its content clear of it', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <MenuBarLayout
        ref={ref}
        isDesktop={false}
      >
        Mobile
      </MenuBarLayout>,
    );
    expect(ref.current).toHaveClass('w-[calc(16rem+env(safe-area-inset-left))]', 'pl-[env(safe-area-inset-left)]');
  });

  it('caps the mobile drawer at the width it is slid out by, so a large text scale leaves none of it on screen when closed', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <MenuBarLayout
        ref={ref}
        isDesktop={false}
        isOpen={false}
      >
        Closed
      </MenuBarLayout>,
    );
    expect(ref.current).toHaveClass('max-w-full');
  });

  it.each([true, false])('caps its content in rem without the theme variable (isDesktop: %s)', (isDesktop) => {
    render(<MenuBarLayout isDesktop={isDesktop}>Capped</MenuBarLayout>);

    expect(screen.getByText('Capped')).toHaveClass('max-w-[var(--menubar-max-width,18.75rem)]');
  });

  it('applies -translate-x-full when mobile drawer is closed', () => {
    const { container } = render(
      <MenuBarLayout
        isDesktop={false}
        isOpen={false}
      >
        Closed
      </MenuBarLayout>,
    );
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('-translate-x-full');
  });

  it.each([
    [true, false],
    [false, true],
  ])(
    'keeps the mobile drawer out of reach of screen readers and the keyboard while closed (open: %s)',
    (isOpen, inert) => {
      render(
        <MenuBarLayout
          isDesktop={false}
          isOpen={isOpen}
        >
          Drawer
        </MenuBarLayout>,
      );

      expect(screen.getByText('Drawer').closest('nav')?.hasAttribute('inert')).toBe(inert);
    },
  );

  it('updates the drawer when it opens and closes again', () => {
    const { rerender } = render(<MenuBarLayout isDesktop={false}>Drawer</MenuBarLayout>);
    const drawer = () => screen.getByText('Drawer').closest('nav');

    rerender(
      <MenuBarLayout
        isDesktop={false}
        isOpen
      >
        Drawer
      </MenuBarLayout>,
    );
    expect(drawer()?.hasAttribute('inert')).toBe(false);

    rerender(<MenuBarLayout isDesktop={false}>Drawer</MenuBarLayout>);
    expect(drawer()?.hasAttribute('inert')).toBe(true);
  });

  it('keeps the closed drawer out of reach after switching from the desktop layout', () => {
    const { rerender } = render(<MenuBarLayout isDesktop>Drawer</MenuBarLayout>);

    rerender(<MenuBarLayout isDesktop={false}>Drawer</MenuBarLayout>);

    expect(screen.getByText('Drawer').closest('nav')?.hasAttribute('inert')).toBe(true);
  });

  it.each([true, false])(
    'keeps the desktop menu usable after any number of switches from the drawer (open: %s)',
    (isOpen) => {
      const layout = (isDesktop: boolean) => (
        <MenuBarLayout
          isDesktop={isDesktop}
          isOpen={isOpen}
        >
          Menu
        </MenuBarLayout>
      );
      const { rerender } = render(layout(true));
      const menu = () => screen.getByText('Menu').closest('nav');

      [false, true, false, true].forEach((isDesktop) => {
        rerender(layout(isDesktop));
        expect(menu()?.hasAttribute('inert')).toBe(!isDesktop && !isOpen);
      });
    },
  );

  it('keeps a menu the consumer made inert out of reach across a layout switch', () => {
    const layout = (isDesktop: boolean) => (
      <MenuBarLayout
        isDesktop={isDesktop}
        inert
      >
        Menu
      </MenuBarLayout>
    );
    const { rerender } = render(layout(false));

    rerender(layout(true));

    expect(screen.getByText('Menu').closest('nav')?.hasAttribute('inert')).toBe(true);
  });

  it('keeps the closed drawer out of reach after the consumer lifts its own inert', () => {
    const { rerender } = render(
      <MenuBarLayout
        isDesktop={false}
        inert
      >
        Menu
      </MenuBarLayout>,
    );

    rerender(
      <MenuBarLayout
        isDesktop={false}
        inert={false}
      >
        Menu
      </MenuBarLayout>,
    );

    expect(screen.getByText('Menu').closest('nav')?.hasAttribute('inert')).toBe(true);
  });

  it('merges custom className', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <MenuBarLayout
        ref={ref}
        isDesktop
        className="my-custom-class"
      >
        Styled
      </MenuBarLayout>,
    );
    expect(ref.current?.className).toContain('my-custom-class');
  });
});
