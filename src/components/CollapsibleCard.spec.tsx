/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CollapsibleCard from './CollapsibleCard';

describe('CollapsibleCard', () => {
  it('shows header and preview while collapsed and the content after a click on the header', async () => {
    render(
      <CollapsibleCard
        title="Anna Schmidt"
        preview="Danke für die Info"
        trailing={<span>10:42</span>}
        data-testid="card"
      >
        Full message
      </CollapsibleCard>,
    );

    expect(screen.getByText('Anna Schmidt')).toBeInTheDocument();
    expect(screen.getByText('Danke für die Info')).toBeInTheDocument();
    expect(screen.getByText('10:42')).toBeInTheDocument();
    expect(screen.queryByText('Full message')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button'));

    expect(screen.getByText('Full message')).toBeInTheDocument();
    expect(screen.getByTestId('card')).toHaveAttribute('data-state', 'open');
  });

  it('keeps trailing controls outside the toggle button so they do not toggle the card', async () => {
    const onOpenChange = vi.fn();
    const onStar = vi.fn();
    render(
      <CollapsibleCard
        title="Anna"
        onOpenChange={onOpenChange}
        trailing={
          <button
            type="button"
            onClick={onStar}
          >
            Star
          </button>
        }
      >
        Body
      </CollapsibleCard>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Star' }));

    expect(onStar).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Anna' }).contains(screen.getByRole('button', { name: 'Star' }))).toBe(
      false,
    );
  });

  it('follows the controlled open state and reports toggles', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <CollapsibleCard
        title="Anna"
        open={false}
        onOpenChange={onOpenChange}
      >
        Body
      </CollapsibleCard>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Anna' }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText('Body')).not.toBeInTheDocument();

    rerender(
      <CollapsibleCard
        title="Anna"
        open
        onOpenChange={onOpenChange}
      >
        Body
      </CollapsibleCard>,
    );
    expect(screen.getByText('Body')).toBeInTheDocument();
  });

  it('marks an unread card with the primary rail and a bold title', () => {
    render(
      <CollapsibleCard
        title="Anna"
        isUnread
        data-testid="card"
      />,
    );

    expect(screen.getByTestId('card')).toHaveClass('border-l-primary');
    expect(screen.getByTestId('card')).toHaveAttribute('data-unread', 'true');
    expect(screen.getByText('Anna')).toHaveClass('font-semibold');
  });

  it('leaves a read card on the neutral rail', () => {
    render(
      <CollapsibleCard
        title="Anna"
        data-testid="card"
      />,
    );

    expect(screen.getByTestId('card')).toHaveClass('border-l-accent-light');
    expect(screen.getByTestId('card')).not.toHaveAttribute('data-unread');
    expect(screen.getByText('Anna')).not.toHaveClass('font-semibold');
  });

  it('names the toggle button with toggleLabel', () => {
    render(
      <CollapsibleCard
        title="Anna"
        toggleLabel="Nachricht von Anna aufklappen"
      />,
    );

    expect(screen.getByRole('button', { name: 'Nachricht von Anna aufklappen' })).toBeInTheDocument();
  });

  it('highlights the current card with the active background', () => {
    render(
      <CollapsibleCard
        title="Anna"
        isActive
        data-testid="card"
      />,
    );

    expect(screen.getByTestId('card')).toHaveClass('bg-muted-light');
  });

  it('leaves a card that is not current without the active background', () => {
    render(
      <CollapsibleCard
        title="Anna"
        data-testid="card"
      />,
    );

    expect(screen.getByTestId('card')).not.toHaveClass('bg-muted-light');
  });

  it('keeps the preview of a collapsed card visible inside an expanded card', () => {
    render(
      <CollapsibleCard
        title="Outer"
        defaultOpen
      >
        <CollapsibleCard
          title="Inner"
          preview="Inner preview"
        />
      </CollapsibleCard>,
    );

    const innerPreview = screen.getByText('Inner preview');
    const groupName = innerPreview.className.match(/group-data-\[state=open\]\/(\S+?):hidden/)?.[1];
    expect(groupName).toBeDefined();

    const groupAncestors: HTMLElement[] = [];
    for (let node = innerPreview.parentElement; node; node = node.parentElement) {
      if (node.classList.contains(`group/${groupName}`)) groupAncestors.push(node);
    }

    expect(groupAncestors.length).toBeGreaterThan(0);
    groupAncestors.forEach((ancestor) => expect(ancestor).toHaveAttribute('data-state', 'closed'));
  });

  it('hides the preview once its own card opens', async () => {
    render(
      <CollapsibleCard
        title="Anna"
        preview="Danke für die Info"
      />,
    );

    const preview = screen.getByText('Danke für die Info');
    const groupName = preview.className.match(/group-data-\[state=open\]\/(\S+?):hidden/)?.[1];

    await userEvent.click(screen.getByRole('button'));

    expect(preview.closest(`.group\\/${groupName}`)).toHaveAttribute('data-state', 'open');
  });

  it('keeps the header calm on hover, with only a focus ring for keyboard users', () => {
    render(<CollapsibleCard title="Anna" />);

    const header = screen.getByRole('button', { name: 'Anna' });
    expect(header.className).not.toMatch(/hover:bg-/);
    expect(header).toHaveClass('focus-visible:ring-1');
  });

  it('renders leading and meta inside the toggle button', () => {
    render(
      <CollapsibleCard
        title="Anna"
        leading={<span data-testid="lead" />}
        meta={<span>Inbox</span>}
        toggleLabel="Toggle"
      >
        Body
      </CollapsibleCard>,
    );

    const toggle = screen.getByRole('button', { name: 'Toggle' });
    expect(toggle).toContainElement(screen.getByTestId('lead'));
    expect(toggle).toContainElement(screen.getByText('Inbox'));
  });

  it('merges className into the card and contentClassName into the content', () => {
    render(
      <CollapsibleCard
        title="Anna"
        defaultOpen
        className="custom-card"
        contentClassName="custom-content"
        data-testid="card"
      >
        Body
      </CollapsibleCard>,
    );

    expect(screen.getByTestId('card')).toHaveClass('custom-card', 'rounded-lg');
    expect(screen.getByText('Body')).toHaveClass('custom-content', 'px-3');
  });
});
