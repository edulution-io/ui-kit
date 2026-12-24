/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

vi.mock('./ScrollArea', () => ({
  ScrollArea: ({ children, ...props }: any) => (
    <div
      data-testid="scroll-area"
      {...props}
    >
      {children}
    </div>
  ),
}));

import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import ItemList from './ItemList';

const themeCss = readFileSync(resolve(__dirname, '../styles/theme.css'), 'utf-8');

const readToken = (selectorPattern: RegExp, token: string): number[] => {
  const block = themeCss.match(selectorPattern)?.[1] ?? '';
  const value = block.match(new RegExp(`--${token}:\\s*(\\d+) (\\d+) (\\d+);`));
  return value ? [Number(value[1]), Number(value[2]), Number(value[3])] : [];
};

const luminance = (channels: number[]) => {
  const [r, g, b] = channels.map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (first: number[], second: number[]) => {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
};

const blend = (foreground: number[], background: number[], alpha: number) =>
  foreground.map((channel, index) => channel * alpha + background[index] * (1 - alpha));

const DARK_THEME_BLOCK = /:root,\s*\.dark\s*\{([^}]*)\}/;
const LIGHT_THEME_BLOCK = /\n\.light\s*\{([^}]*)\}/;
const MINIMUM_NON_TEXT_CONTRAST = 3;

describe('ItemList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing when items array is empty', () => {
    const { container } = render(<ItemList items={[]} />);

    expect(container.innerHTML).toBe('');
  });

  it('renders nothing in inline layout when items array is empty', () => {
    const { container } = render(
      <ItemList
        items={[]}
        layout="inline"
      />,
    );

    expect(container.innerHTML).toBe('');
  });

  it('renders single item as a paragraph without scroll area (list layout)', () => {
    render(<ItemList items={[{ id: '1', name: 'Only Item' }]} />);

    expect(screen.getByText('Only Item')).toBeInTheDocument();
    expect(screen.queryByTestId('scroll-area')).not.toBeInTheDocument();
  });

  it('renders multiple items inside a scroll area (list layout)', () => {
    const items = [
      { id: '1', name: 'First' },
      { id: '2', name: 'Second' },
      { id: '3', name: 'Third' },
    ];

    render(<ItemList items={items} />);

    expect(screen.getByTestId('scroll-area')).toBeInTheDocument();
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();
    expect(screen.getByText('Third')).toBeInTheDocument();
  });

  it('renders multiple items as a comma-separated paragraph in inline layout', () => {
    const items = [
      { id: '1', name: 'file_a.txt' },
      { id: '2', name: 'file_b.txt' },
      { id: '3', name: 'file_c.txt' },
    ];

    render(
      <ItemList
        items={items}
        layout="inline"
      />,
    );

    expect(screen.queryByTestId('scroll-area')).not.toBeInTheDocument();
    expect(screen.getByText('file_a.txt, file_b.txt, file_c.txt')).toBeInTheDocument();
  });

  it('renders a single item as comma-joined text (no join separator) in inline layout', () => {
    render(
      <ItemList
        items={[{ id: '1', name: 'solo.txt' }]}
        layout="inline"
      />,
    );

    expect(screen.queryByTestId('scroll-area')).not.toBeInTheDocument();
    expect(screen.getByText('solo.txt')).toBeInTheDocument();
  });

  it('draws a frame whose colour reaches 3:1 against the background in the light and in the dark theme', () => {
    render(
      <ItemList
        items={[
          { id: '1', name: 'First' },
          { id: '2', name: 'Second' },
        ]}
      />,
    );

    const frameClasses = screen.getByTestId('scroll-area').className.split(' ');
    const lightAlpha = Number(frameClasses.find((name) => /^border-border\/\d+$/.test(name))?.split('/')[1]) / 100;
    expect(frameClasses).toContain('border');
    expect(frameClasses).toContain('dark:border-border');

    const lightBackground = readToken(LIGHT_THEME_BLOCK, 'background');
    const lightFrame = blend(readToken(LIGHT_THEME_BLOCK, 'border'), lightBackground, lightAlpha);
    const darkFrame = readToken(DARK_THEME_BLOCK, 'border');
    const darkBackground = readToken(DARK_THEME_BLOCK, 'background');

    expect(contrast(lightFrame, lightBackground)).toBeGreaterThanOrEqual(MINIMUM_NON_TEXT_CONTRAST);
    expect(contrast(darkFrame, darkBackground)).toBeGreaterThanOrEqual(MINIMUM_NON_TEXT_CONTRAST);
  });
});
