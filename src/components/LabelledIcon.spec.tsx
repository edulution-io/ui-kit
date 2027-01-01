/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { faCheckDouble } from '@fortawesome/free-solid-svg-icons';
import LabelledIcon from './LabelledIcon';

describe('LabelledIcon', () => {
  it('names the icon for screen readers and shows the label as its tooltip', () => {
    render(
      <LabelledIcon
        icon={faCheckDouble}
        label="Gelesen von Lisa Schäfer"
      />,
    );

    const icon = screen.getByRole('img', { name: 'Gelesen von Lisa Schäfer' });
    expect(icon).toHaveAttribute('title', 'Gelesen von Lisa Schäfer');
  });

  it('exposes one named image, so a screen reader does not also reach the svg inside', () => {
    const { container } = render(
      <LabelledIcon
        icon={faCheckDouble}
        label="Gelesen"
      />,
    );

    expect(screen.getAllByRole('img')).toHaveLength(1);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('passes the icon props on to the svg', () => {
    const { container } = render(
      <LabelledIcon
        icon={faCheckDouble}
        label="Gelesen"
        className="h-4 w-4 text-green-500"
      />,
    );

    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('data-icon', 'check-double');
    expect(svg?.classList.toString()).toContain('text-green-500');
  });
});
