/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import React from 'react';
import { act, render } from '@testing-library/react';
import CircleLoader from './CircleLoader';

const FRAMES_A_SCRIPT_NEEDS_TO_ROTATE = 3;

const waitForAnimationFrame = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });

const getSpinner = (container: HTMLElement) => container.querySelector('[data-edu-motion="essential"]') as HTMLElement;

describe('CircleLoader', () => {
  it('renders the loader container', () => {
    const { container } = render(<CircleLoader />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper).toBeInTheDocument();
    expect(wrapper.className).toContain('relative');
  });

  it('applies default height and width classes', () => {
    const { container } = render(<CircleLoader />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('h-12');
    expect(wrapper.className).toContain('w-12');
  });

  it('applies custom height and width classes', () => {
    const { container } = render(
      <CircleLoader
        height="h-8"
        width="w-8"
      />,
    );
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('h-8');
    expect(wrapper.className).toContain('w-8');
  });

  it('applies custom className', () => {
    const { container } = render(<CircleLoader className="my-loader" />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('my-loader');
  });

  it('marks the spinner as essential motion so reduced motion keeps it turning', () => {
    const { container } = render(<CircleLoader />);
    expect(getSpinner(container)).toHaveAttribute('data-edu-motion', 'essential');
  });

  it('uses light mode border classes when forceLightMode is true', () => {
    const { container } = render(<CircleLoader forceLightMode />);
    const spinner = getSpinner(container);
    expect(spinner.className).toContain('border-lightGrey');
    expect(spinner.className).toContain('border-t-primary');
  });

  it('uses default border classes when forceLightMode is false', () => {
    const { container } = render(<CircleLoader />);
    const spinner = getSpinner(container);
    expect(spinner.className).toContain('border-accent');
    expect(spinner.className).toContain('border-t-primary');
  });

  it('applies custom transitionDurationMS to animation style', () => {
    const { container } = render(<CircleLoader transitionDurationMS={2000} />);
    const spinner = getSpinner(container);
    expect(spinner.style.animationDuration).toBe('2s');
  });

  it('names the spin animation by its Tailwind class, so a consumer of the published kit generates the keyframes', () => {
    const { container } = render(<CircleLoader />);
    expect(getSpinner(container)).toHaveClass('animate-spin');
  });

  it('turns by the CSS spin animation alone, without a script writing the transform each frame', async () => {
    const { container } = render(<CircleLoader />);
    const spinner = getSpinner(container);
    for (let frame = 0; frame < FRAMES_A_SCRIPT_NEEDS_TO_ROTATE; frame += 1) {
      await act(() => waitForAnimationFrame());
    }

    expect(spinner).toHaveClass('animate-spin');
    expect(spinner.style.transform).toBe('');
  });
});
