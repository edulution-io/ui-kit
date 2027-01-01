/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders children content', () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('renders as a div element', () => {
    const { container } = render(<Badge>Badge</Badge>);
    expect(container.firstElementChild.tagName).toBe('DIV');
  });

  it('merges custom className', () => {
    const { container } = render(<Badge className="my-badge">Tag</Badge>);
    expect(container.firstElementChild.className).toContain('my-badge');
  });

  it('applies default variant when none specified', () => {
    const { container } = render(<Badge>Default</Badge>);
    expect(container.firstElementChild.className).toContain('bg-primary');
  });

  it('fills the destructive variant with the danger colour that btn-attention uses', () => {
    const { container } = render(<Badge variant="destructive">Error</Badge>);
    const classes = container.firstElementChild.className.split(' ');
    expect(classes).toContain('bg-colorDanger');
    expect(classes).toContain('text-primary-foreground');
    expect(classes).not.toContain('bg-destructive');
  });

  it('applies secondary variant', () => {
    const { container } = render(<Badge variant="secondary">Info</Badge>);
    expect(container.firstElementChild.className).toContain('bg-accent');
  });

  it('applies outline variant', () => {
    const { container } = render(<Badge variant="outline">Outline</Badge>);
    expect(container.firstElementChild.className).toContain('text-foreground');
  });

  it('always applies fixed height', () => {
    const { container } = render(<Badge>Tag</Badge>);
    expect(container.firstElementChild.className).toContain('h-[36px]');
  });

  it('keeps its fixed height over a height the consumer passes', () => {
    const { container } = render(<Badge className="h-10">Tag</Badge>);
    expect(container.firstElementChild.className).toContain('h-[36px]');
    expect(container.firstElementChild.className).not.toContain('h-10');
  });

  it('renders the small size lower and with smaller text than the default', () => {
    const { container } = render(<Badge size="sm">Tag</Badge>);
    const { className } = container.firstElementChild;
    expect(className).toContain('h-6');
    expect(className).toContain('text-xs');
    expect(className).toContain('px-2');
    expect(className).not.toContain('h-[36px]');
    expect(className).not.toContain('text-base');
    expect(className).not.toContain('px-2.5');
  });

  it('caps its width at the width of its container', () => {
    const { container } = render(<Badge>Tag</Badge>);
    expect(container.firstElementChild.className).toContain('max-w-full');
  });

  it('wraps a text child in a truncating element that carries the full text as its title', () => {
    render(<Badge>A label that is longer than its container</Badge>);

    const label = screen.getByText('A label that is longer than its container');
    expect(label.tagName).toBe('SPAN');
    expect(label.className).toContain('truncate');
    expect(label.className).toContain('min-w-0');
    expect(label).toHaveAttribute('title', 'A label that is longer than its container');
  });

  it('keeps an element child next to the truncating element instead of inside it', () => {
    const { container } = render(
      <Badge>
        Label
        <button type="button">delete</button>
      </Badge>,
    );

    expect(screen.getByRole('button', { name: 'delete' }).parentElement).toBe(container.firstElementChild);
    expect(screen.getByText('Label').querySelector('button')).toBeNull();
  });

  it('renders adjacent text children as one truncating element so the space between them stays', () => {
    const running = true;
    const name = 'sshd';
    const { container } = render(
      <Badge>
        {running ? '●' : '○'} {name}
      </Badge>,
    );

    expect(container.firstElementChild.children).toHaveLength(1);
    const label = container.firstElementChild.firstElementChild;
    expect(label.tagName).toBe('SPAN');
    expect(label.textContent).toBe('● sshd');
    expect(label).toHaveAttribute('title', '● sshd');
  });

  it('joins a number with the text next to it into one title', () => {
    const count = 3;
    render(<Badge>{count} new</Badge>);

    expect(screen.getByText('3 new')).toHaveAttribute('title', '3 new');
  });

  it('keeps text on both sides of an element child in two separate truncating elements', () => {
    const { container } = render(
      <Badge>
        Before
        <button type="button">delete</button>
        After
      </Badge>,
    );

    expect(Array.from(container.firstElementChild.children).map((child) => child.tagName)).toEqual([
      'SPAN',
      'BUTTON',
      'SPAN',
    ]);
    expect(screen.getByText('Before')).toHaveAttribute('title', 'Before');
    expect(screen.getByText('After')).toHaveAttribute('title', 'After');
  });

  it('leaves a badge that holds only elements unwrapped', () => {
    const { container } = render(
      <Badge>
        <em>custom</em>
      </Badge>,
    );

    expect(container.firstElementChild.children).toHaveLength(1);
    expect(container.firstElementChild.firstElementChild.tagName).toBe('EM');
  });

  it('wraps its text onto further lines and grows in height when wrapText is set', () => {
    const { container } = render(<Badge wrapText>A label that is longer than its container</Badge>);

    const label = screen.getByText('A label that is longer than its container');
    expect(label.className.split(' ')).toEqual(expect.arrayContaining(['min-w-0', 'whitespace-normal', 'break-words']));
    expect(label.className).not.toContain('truncate');
    expect(label).toHaveAttribute('title', 'A label that is longer than its container');
    const classes = container.firstElementChild.className.split(' ');
    expect(classes).toEqual(expect.arrayContaining(['h-auto', 'min-h-[36px]']));
    expect(classes).not.toContain('h-[36px]');
  });

  it('keeps the small minimum height when a small badge wraps its text', () => {
    const { container } = render(
      <Badge
        size="sm"
        wrapText
      >
        Tag
      </Badge>,
    );

    const classes = container.firstElementChild.className.split(' ');
    expect(classes).toEqual(expect.arrayContaining(['h-auto', 'min-h-6']));
    expect(classes).not.toContain('h-6');
    expect(screen.getByText('Tag').className.split(' ')).toContain('text-xs');
  });

  it('passes additional HTML attributes', () => {
    render(<Badge data-testid="custom-badge">Tag</Badge>);
    expect(screen.getByTestId('custom-badge')).toBeInTheDocument();
  });

  it('keeps the 36px height and default padding when no size is given', () => {
    const { container } = render(<Badge>Tag</Badge>);
    const badge = container.firstElementChild;

    expect(badge.className).toContain('h-[36px]');
    expect(badge.className).toContain('px-2.5');
    expect(badge.className).not.toContain('h-6');
    expect(screen.getByText('Tag').className).toBe('min-w-0 truncate');
  });

  it('sizes the text span of the small size down too, since the frontend sizes every span itself', () => {
    render(<Badge size="sm">Tag</Badge>);

    expect(screen.getByText('Tag').className.split(' ')).toContain('text-xs');
  });

  it('keeps the small height when a caller passes another height', () => {
    const { container } = render(
      <Badge
        size="sm"
        className="h-9"
      >
        Tag
      </Badge>,
    );

    expect(container.firstElementChild.className.split(' ')).not.toContain('h-9');
    expect(container.firstElementChild.className).toContain('h-6');
  });

  it('lets a caller adjust the small padding', () => {
    const { container } = render(
      <Badge
        size="sm"
        className="px-1.5"
      >
        Tag
      </Badge>,
    );

    expect(container.firstElementChild.className.split(' ')).toContain('px-1.5');
    expect(container.firstElementChild.className.split(' ')).not.toContain('px-2');
  });
});
