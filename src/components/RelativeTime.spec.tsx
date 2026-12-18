/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import type { ComponentProps } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RelativeTime from './RelativeTime';
import { TOUCH_TOOLTIP_AUTO_CLOSE_MS } from '../hooks/useTouchTooltip';
import { TooltipProvider } from './Tooltip';

const NOW = new Date('2026-11-16T12:00:00Z');

const renderRelativeTime = (props: Partial<ComponentProps<typeof RelativeTime>> = {}) =>
  render(
    <TooltipProvider>
      <RelativeTime
        date="2026-11-16T10:00:00Z"
        now={NOW}
        locale="de"
        {...props}
      />
    </TooltipProvider>,
  );

describe('RelativeTime', () => {
  it('renders the relative time in a time element carrying the ISO timestamp', () => {
    renderRelativeTime();

    const time = screen.getByText('vor 2 Stunden');
    expect(time.tagName).toBe('TIME');
    expect(time).toHaveAttribute('dateTime', '2026-11-16T10:00:00.000Z');
  });

  it('shows the full date and time in a tooltip on hover', async () => {
    renderRelativeTime();

    await userEvent.hover(screen.getByText('vor 2 Stunden'));

    expect((await screen.findAllByText(/16\. November 2026.*10:00/)).length).toBeGreaterThan(0);
  });

  it('measures against the current time when no now is passed', () => {
    vi.useFakeTimers({ now: NOW });
    try {
      render(
        <TooltipProvider>
          <RelativeTime
            date="2026-11-16T10:00:00Z"
            locale="de"
          />
        </TooltipProvider>,
      );

      expect(screen.getByText('vor 2 Stunden')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('accepts epoch milliseconds', () => {
    renderRelativeTime({ date: NOW.getTime() - 5 * 60 * 1000 });
    expect(screen.getByText('vor 5 Minuten')).toBeInTheDocument();
  });

  it('accepts a Date object', () => {
    renderRelativeTime({ date: new Date(NOW.getTime() - 3 * 60 * 1000) });
    expect(screen.getByText('vor 3 Minuten')).toBeInTheDocument();
  });

  it('shows a passed label instead of the relative time', () => {
    renderRelativeTime({ label: '10:00' });

    expect(screen.getByText('10:00').tagName).toBe('TIME');
    expect(screen.queryByText('vor 2 Stunden')).not.toBeInTheDocument();
  });

  it('renders nothing for an invalid date', () => {
    const { container } = renderRelativeTime({ date: 'not a date' });

    expect(container).toBeEmptyDOMElement();
  });

  it('passes unitStyle on to the formatter', () => {
    renderRelativeTime({ unitStyle: 'short' });

    expect(screen.getByText('vor 2 Std.').tagName).toBe('TIME');
  });

  it('can be reached with the keyboard and shows the full date on focus', async () => {
    renderRelativeTime();

    await userEvent.tab();

    expect(screen.getByRole('button')).toHaveFocus();
    expect((await screen.findAllByText(/16\. November 2026.*10:00/)).length).toBeGreaterThan(0);
  });

  it('opens the full date with Enter after the tooltip was closed', async () => {
    renderRelativeTime();
    await userEvent.tab();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    await userEvent.keyboard('{Enter}');

    expect(await screen.findByRole('tooltip')).toHaveTextContent(/16\. November 2026/);
  });

  it('shows the full date on a tap and closes it again after a moment', () => {
    vi.useFakeTimers();
    try {
      renderRelativeTime();
      const trigger = screen.getByRole('button');

      fireEvent.pointerDown(trigger, { pointerType: 'touch' });
      fireEvent.click(trigger);

      expect(screen.getByRole('tooltip')).toHaveTextContent(/16\. November 2026/);

      act(() => {
        vi.advanceTimersByTime(TOUCH_TOOLTIP_AUTO_CLOSE_MS);
      });

      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('leaves a mouse click to the default tooltip behaviour', () => {
    renderRelativeTime();
    const trigger = screen.getByRole('button');

    fireEvent.pointerDown(trigger, { pointerType: 'mouse' });
    fireEvent.click(trigger);

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
