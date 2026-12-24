/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import React from 'react';

vi.mock('@radix-ui/react-avatar', () => {
  const Root = React.forwardRef(({ children, ...props }: any, ref: any) => (
    <span
      ref={ref}
      {...props}
    >
      {children}
    </span>
  ));
  Root.displayName = 'Avatar';
  const Image = React.forwardRef((props: any, ref: any) => (
    <img
      ref={ref}
      alt={props.alt}
      {...props}
    />
  ));
  Image.displayName = 'AvatarImage';
  const Fallback = React.forwardRef(({ children, ...props }: any, ref: any) => (
    <span
      ref={ref}
      {...props}
    >
      {children}
    </span>
  ));
  Fallback.displayName = 'AvatarFallback';
  return { Root, Image, Fallback };
});

import { render, screen } from '@testing-library/react';
import AvatarGroup from './AvatarGroup';

const PEOPLE = [
  { id: 'a', label: 'Anna Schmidt' },
  { id: 'b', label: 'Ben Meyer' },
  { id: 'c', label: 'Carla Weber' },
  { id: 'd', label: 'Dana Roth' },
  { id: 'e', label: 'Emil Kurz' },
];

describe('AvatarGroup', () => {
  it('shows the first three people by default and folds the rest into +N', () => {
    render(
      <AvatarGroup
        items={PEOPLE}
        aria-label="Teilnehmer"
      />,
    );

    expect(screen.getByRole('group', { name: 'Teilnehmer' })).toBeInTheDocument();
    expect(screen.getByText('AS')).toBeInTheDocument();
    expect(screen.getByText('BM')).toBeInTheDocument();
    expect(screen.getByText('CW')).toBeInTheDocument();
    expect(screen.queryByText('DR')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Dana Roth, Emil Kurz' })).toHaveAttribute('title', 'Dana Roth, Emil Kurz');
    expect(screen.getByText('+2')).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders the overflow bubble as an avatar with the same classes as the people', () => {
    render(
      <AvatarGroup
        items={PEOPLE}
        max={1}
      />,
    );

    const person = screen.getByRole('img', { name: 'Anna Schmidt' });
    const bubble = screen.getByRole('img', { name: 'Ben Meyer, Carla Weber, Dana Roth, Emil Kurz' });
    expect(bubble.className).toBe(person.className);
    expect(bubble).toContainElement(screen.getByText('+4'));
  });

  it('shows the passed initials instead of deriving them from the label', () => {
    render(<AvatarGroup items={[{ id: 'a', label: 'max.mustermann', initials: 'MA' }]} />);

    expect(screen.getByText('MA')).toBeInTheDocument();
    expect(screen.queryByText('MM')).not.toBeInTheDocument();
  });

  it('puts the title on the group', () => {
    render(
      <AvatarGroup
        items={PEOPLE}
        aria-label="Teilnehmer"
        title="5 Teilnehmer"
      />,
    );

    expect(screen.getByRole('group', { name: 'Teilnehmer' })).toHaveAttribute('title', '5 Teilnehmer');
  });

  it('shows everyone without an overflow bubble when they fit into max', () => {
    render(
      <AvatarGroup
        items={PEOPLE.slice(0, 2)}
        max={2}
      />,
    );

    expect(screen.getByText('AS')).toBeInTheDocument();
    expect(screen.getByText('BM')).toBeInTheDocument();
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it('collapses everyone into the bubble for max 0', () => {
    render(
      <AvatarGroup
        items={PEOPLE.slice(0, 2)}
        max={0}
      />,
    );

    expect(screen.queryByText('AS')).not.toBeInTheDocument();
    expect(screen.getByText('+2')).toBeInTheDocument();
  });

  it('treats a negative max like 0 and folds everyone into the bubble', () => {
    render(
      <AvatarGroup
        items={PEOPLE.slice(0, 2)}
        max={-1}
      />,
    );

    expect(screen.queryByText('AS')).not.toBeInTheDocument();
    expect(screen.queryByText('BM')).not.toBeInTheDocument();
    expect(screen.getByText('+2')).toBeInTheDocument();
  });

  it('puts avatarClassName on every avatar and on the bubble', () => {
    render(
      <AvatarGroup
        items={PEOPLE}
        max={2}
        avatarClassName="h-10 w-10"
      />,
    );

    const avatars = screen.getAllByRole('img');
    expect(avatars).toHaveLength(3);
    avatars.forEach((avatar) => expect(avatar).toHaveClass('h-10', 'w-10'));
  });

  it('renders nothing but the container for an empty list', () => {
    render(
      <AvatarGroup
        items={[]}
        aria-label="Teilnehmer"
      />,
    );

    expect(screen.getByRole('group', { name: 'Teilnehmer' })).toBeEmptyDOMElement();
  });

  it('names every person and the folded ones for screen readers instead of their initials', () => {
    render(
      <AvatarGroup
        items={PEOPLE}
        max={2}
      />,
    );

    expect(screen.getByRole('img', { name: 'Anna Schmidt' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Ben Meyer' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Carla Weber, Dana Roth, Emil Kurz' })).toHaveTextContent('+3');
    expect(screen.getByText('AS')).toHaveAttribute('aria-hidden', 'true');
  });

  it('folds exactly one person into +1 when the list is one longer than max', () => {
    render(
      <AvatarGroup
        items={PEOPLE.slice(0, 4)}
        max={3}
      />,
    );

    expect(screen.getByText('+1')).toBeInTheDocument();
  });

  it('renders the picture of a person with imageSrc and keeps the avatar named after them', () => {
    const { container } = render(
      <AvatarGroup items={[{ id: 'a', label: 'Anna Schmidt', imageSrc: '/avatars/anna.png' }]} />,
    );

    const avatar = screen.getByRole('img', { name: 'Anna Schmidt' });
    const image = container.querySelector('img');
    expect(image).toHaveAttribute('src', '/avatars/anna.png');
    expect(image).toHaveAttribute('alt', '');
    expect(avatar.contains(image)).toBe(true);
  });

  it('renders no picture for a person without imageSrc', () => {
    const { container } = render(<AvatarGroup items={[{ id: 'a', label: 'Anna Schmidt' }]} />);

    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('AS')).toBeInTheDocument();
  });
});
