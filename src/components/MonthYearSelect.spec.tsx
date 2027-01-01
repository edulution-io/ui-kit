/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MonthYearSelect from './MonthYearSelect';

const OPTIONS = Array.from({ length: 12 }, (_, index) => ({ value: index, label: `Month ${index + 1}` }));
const TRIGGER_LABEL = 'Choose month';

const renderSelect = () =>
  render(
    <MonthYearSelect
      label="Month 1"
      ariaLabel={TRIGGER_LABEL}
      options={OPTIONS}
      selected={0}
      onSelect={vi.fn()}
    />,
  );

describe('MonthYearSelect', () => {
  it('keeps the thin scrollbar on its compact option list', async () => {
    const user = userEvent.setup();
    renderSelect();

    screen.getByRole('button', { name: TRIGGER_LABEL }).focus();
    await user.keyboard('{Enter}');

    const menu = await screen.findByRole('menu');
    expect(menu).toHaveClass('overflow-y-auto');
    expect(menu).toHaveClass('scrollbar-thin');
  });
});
