/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import * as React from 'react';
import cn from '../utils/cn';

export type MenuBarLayoutProps = React.HTMLAttributes<HTMLElement> & {
  isOpen?: boolean;
  isDesktop: boolean;
};

const MenuBarLayout = React.forwardRef<HTMLDivElement, MenuBarLayoutProps>(
  ({ isOpen = false, isDesktop, className, children, ...props }, ref) => {
    const navRef = React.useRef<HTMLElement>(null);
    const isInert = Boolean(props.inert) || (!isDesktop && !isOpen);

    React.useEffect(() => {
      navRef.current?.toggleAttribute('inert', isInert);
    });

    if (isDesktop) {
      return (
        <nav
          ref={navRef}
          className="relative flex h-full min-h-0"
          {...props}
        >
          <div
            ref={ref}
            className={cn(
              'liquid-glass h-full w-64 overflow-hidden !rounded-lg border-0 transition-all duration-300',
              className,
            )}
          >
            <div className="flex h-full min-h-0 max-w-[var(--menubar-max-width,18.75rem)] flex-col">{children}</div>
          </div>
        </nav>
      );
    }

    return (
      <nav
        ref={navRef}
        className={cn(
          'fixed left-0 top-0 z-50 h-full w-full transform transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        {...props}
      >
        <div
          ref={ref}
          data-layout="drawer"
          className={cn(
            'liquid-glass liquid-glass-overlay fixed left-0 h-full w-[calc(16rem+env(safe-area-inset-left))] max-w-full overflow-x-hidden !rounded-lg border-0',
            'pl-[env(safe-area-inset-left)] pt-[var(--mobile-top-bar-height,0px)]',
            className,
          )}
        >
          <div className="flex h-full min-h-0 max-w-[var(--menubar-max-width,18.75rem)] flex-col">{children}</div>
        </div>
      </nav>
    );
  },
);

MenuBarLayout.displayName = 'MenuBarLayout';

export default MenuBarLayout;
