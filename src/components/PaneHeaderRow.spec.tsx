/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import PaneHeaderRow from './PaneHeaderRow';

describe('PaneHeaderRow', () => {
  it('renders its children in the shared header row of the list and detail panes', () => {
    render(<PaneHeaderRow data-testid="row">Title</PaneHeaderRow>);

    const row = screen.getByTestId('row');
    expect(row).toHaveTextContent('Title');
    expect(row).toHaveClass(
      'flex',
      'h-14',
      'items-center',
      'justify-between',
      'border-b',
      'border-accent-light',
      'px-4',
    );
  });

  it('adds the given classes to the row', () => {
    render(
      <PaneHeaderRow
        data-testid="row"
        className="gap-3"
      />,
    );

    expect(screen.getByTestId('row')).toHaveClass('h-14', 'gap-3');
  });
});
