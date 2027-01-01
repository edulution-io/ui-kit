/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './Collapsible';

const renderCollapsible = (defaultOpen?: boolean) =>
  render(
    <Collapsible defaultOpen={defaultOpen}>
      <CollapsibleTrigger>Toggle</CollapsibleTrigger>
      <CollapsibleContent className="extra">Body</CollapsibleContent>
    </Collapsible>,
  );

describe('Collapsible', () => {
  it('hides the content until the trigger opens it', async () => {
    renderCollapsible();

    expect(screen.queryByText('Body')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Toggle' })).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(screen.getByRole('button', { name: 'Toggle' }));

    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Toggle' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('starts open with defaultOpen and keeps the height animation next to a passed className', () => {
    renderCollapsible(true);

    const content = screen.getByText('Body');
    expect(content).toHaveClass('extra');
    expect(content).toHaveClass('data-[state=open]:animate-collapsible-down');
    expect(content).toHaveClass('overflow-hidden');
  });
});
