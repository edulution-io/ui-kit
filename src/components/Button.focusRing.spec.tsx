/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { render, screen } from '@testing-library/react';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import { Button } from './Button';
import type { ButtonVariant } from './Button';
import tailwindConfig from '../../tailwind.config';

const compileCss = async (className: string) => {
  const result = await postcss([
    tailwindcss({ ...tailwindConfig, content: [{ raw: `<div class="${className}"></div>` }] }),
  ]).process('@tailwind utilities;', { from: undefined });
  return result.css;
};

describe.each<ButtonVariant>(['btn-ghost', 'btn-window-control'])('Button %s focus ring in compiled CSS', (variant) => {
  it('turns the ring off on plain focus and on only for :focus-visible, declared after it', async () => {
    render(<Button variant={variant}>Control</Button>);
    const css = await compileCss(screen.getByRole('button').className);

    const focusIndex = css.indexOf(':focus {');
    const focusVisibleIndex = css.indexOf(':focus-visible {');
    expect(focusIndex).toBeGreaterThan(-1);
    expect(focusVisibleIndex).toBeGreaterThan(focusIndex);
    expect(css.slice(focusIndex, focusVisibleIndex)).toContain('0px');
    expect(css.slice(focusVisibleIndex)).toContain('box-shadow');
    expect(css.slice(focusVisibleIndex)).not.toMatch(/\.focus-visible\\:ring-0/);
  });
});
