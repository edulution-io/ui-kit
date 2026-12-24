/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const themeCssPath = [
  resolve(process.cwd(), '../../libs/ui-kit/src/styles/theme.css'),
  resolve(process.cwd(), 'libs/ui-kit/src/styles/theme.css'),
].find((path) => existsSync(path));
const themeCss = readFileSync(themeCssPath ?? '', 'utf-8');

describe('liquid glass panel theme styles', () => {
  it('keeps panel backgrounds more specific than Tailwind background utilities', () => {
    expect(themeCss).toContain('html :is(.liquid-glass-panel, .liquid-glass.liquid-glass-panel)');
    expect(themeCss).toContain('.light :is(.liquid-glass-panel, .liquid-glass.liquid-glass-panel)');
  });

  it('prefixes every backdrop-filter declaration with -webkit-backdrop-filter for Safari', () => {
    const lines = themeCss.split('\n');
    const declarationIndexes = lines.reduce<number[]>((indexes, line, index) => {
      if (/^\s*backdrop-filter\s*:/.test(line)) {
        indexes.push(index);
      }
      return indexes;
    }, []);

    expect(declarationIndexes.length).toBeGreaterThan(0);

    declarationIndexes.forEach((index) => {
      const previousLine = lines[index - 1] ?? '';
      expect(previousLine, `missing -webkit-backdrop-filter before "${lines[index].trim()}"`).toMatch(
        /^\s*-webkit-backdrop-filter\s*:/,
      );
    });
  });
});

describe('safe area theme styles', () => {
  it('keeps the side safe-area padding more specific than Tailwind padding utilities', () => {
    expect(themeCss).toMatch(
      /html \.safe-area-inset-x \{\s*padding-left: env\(safe-area-inset-left\);\s*padding-right: env\(safe-area-inset-right\);\s*\}/,
    );
  });
});

describe('menu bar width cap', () => {
  it('is set in rem, so the menu bar content grows with the text scale like the panel around it', () => {
    expect(themeCss).toMatch(/--menubar-max-width: 18\.75rem;/);
  });
});

describe('published theme example', () => {
  const readmePath = resolve(dirname(themeCssPath ?? ''), '../../README.md');
  const readme = readFileSync(readmePath, 'utf-8');
  const exampleCss = readme.match(/## CSS Variables[\s\S]*?```css\n([\s\S]*?)```/)?.[1] ?? '';
  const colorDeclarations = [...exampleCss.matchAll(/^\s*--([a-z-]+):\s*([^;]+);/gm)].filter(
    ([, name]) => name !== 'radius',
  );

  it('declares colour tokens as RGB channel triplets, the format the Tailwind preset consumes', () => {
    expect(colorDeclarations.length).toBeGreaterThan(0);

    colorDeclarations.forEach(([, name, value]) => {
      expect(value, `--${name} must be "R G B", not a hex or rgb() value`).toMatch(/^\d{1,3} \d{1,3} \d{1,3}$/);
    });
  });

  it('declares a --border whose ItemList frame (60% opacity) reaches 3:1 against --background', () => {
    const channels = (name: string) =>
      (colorDeclarations.find(([, declared]) => declared === name)?.[2] ?? '').split(' ').map(Number);
    const toLinear = (value: number) => {
      const normalized = value / 255;
      return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
    };
    const luminance = ([r, g, b]: number[]) => 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
    const background = channels('background');
    const frame = channels('border').map((channel, index) => channel * 0.6 + background[index] * 0.4);
    const [lighter, darker] = [luminance(frame), luminance(background)].sort((a, b) => b - a);

    expect((lighter + 0.05) / (darker + 0.05)).toBeGreaterThanOrEqual(3);
  });
});
