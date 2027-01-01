/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { render, screen } from '@testing-library/react';
import CountBadge from './CountBadge';

describe('CountBadge', () => {
  it('renders the count', () => {
    render(<CountBadge count={5} />);

    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('clamps counts above the default max to "99+"', () => {
    render(<CountBadge count={150} />);

    expect(screen.getByText('99+')).toBeInTheDocument();
  });

  it('clamps counts above a custom max', () => {
    render(
      <CountBadge
        count={42}
        max={9}
      />,
    );

    expect(screen.getByText('9+')).toBeInTheDocument();
  });

  it('applies a passed className alongside the base classes', () => {
    render(
      <CountBadge
        count={1}
        className="ml-2"
      />,
    );

    const badge = screen.getByText('1');
    expect(badge).toHaveClass('ml-2');
    expect(badge).toHaveClass('bg-accent');
  });

  it('forwards arbitrary span attributes such as aria-label', () => {
    render(
      <CountBadge
        count={3}
        aria-label="3 unread"
      />,
    );

    expect(screen.getByLabelText('3 unread')).toBeInTheDocument();
  });

  it('keeps the default look of every existing caller when no variant is passed', () => {
    render(<CountBadge count={2} />);

    expect(screen.getByText('2').className.split(' ').sort()).toEqual(
      [
        'inline-flex',
        'h-4',
        'min-w-4',
        'items-center',
        'justify-center',
        'gap-0.5',
        'rounded-full',
        'px-1',
        'text-2xs',
        'font-medium',
        'tabular-nums',
        'leading-none',
        'bg-accent',
        'text-foreground',
        'dark:text-primary-foreground',
      ].sort(),
    );
  });

  it.each([
    ['emphasized', 'bg-primary', 'text-primary-foreground'],
    ['muted', 'bg-muted', 'text-muted-foreground'],
  ] as const)('paints the %s variant with %s and %s', (variant, background, text) => {
    render(
      <CountBadge
        count={4}
        variant={variant}
      />,
    );

    const badge = screen.getByText('4');
    expect(badge).toHaveClass(background, text);
    expect(badge).not.toHaveClass('bg-accent');
  });

  it('renders an icon before the count', () => {
    render(
      <CountBadge
        count={3}
        icon={<svg data-testid="icon" />}
      />,
    );

    const badge = screen.getByText('3');
    expect(badge.firstChild).toBe(screen.getByTestId('icon'));
  });
});
