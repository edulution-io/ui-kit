/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import * as React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SelectionWizard from './SelectionWizard';
import type { SelectionWizardLabels, SelectionWizardStep } from './selectionWizardInternals';

const { mediaQueryMatches } = vi.hoisted(() => ({ mediaQueryMatches: vi.fn<(query: string) => boolean>() }));

vi.mock('../../hooks/useMediaQuery', () => ({
  default: (query: string) => mediaQueryMatches(query),
}));

const LABELS: SelectionWizardLabels = { back: 'Back', next: 'Next', submit: 'Finish', close: 'Close' };

const STEPS: SelectionWizardStep[] = [
  { id: 'only', title: 'Only step', isComplete: true, render: () => <button type="button">inside</button> },
];

const Harness = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
      >
        open
      </button>
      {isOpen && (
        <SelectionWizard
          as="adaptive"
          title="Pick"
          isOpen
          onClose={() => setIsOpen(false)}
          onSubmit={() => setIsOpen(false)}
          steps={STEPS}
          activeStepId="only"
          onActiveStepChange={() => {}}
          labels={LABELS}
        />
      )}
    </>
  );
};

describe.each([false, true])('SelectionWizard focus restore (narrow=%s)', (isNarrow) => {
  beforeEach(() => {
    mediaQueryMatches.mockReset();
    mediaQueryMatches.mockReturnValue(isNarrow);
  });

  it('returns focus to the element that opened it when Escape closes it', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Harness />);
    const openButton = screen.getByRole('button', { name: 'open' });

    await user.click(openButton);
    await screen.findByRole('dialog', { name: 'Pick' });
    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(openButton).toHaveFocus());
  });

  it('returns focus to the element that opened it when the submit button closes it', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Harness />);
    const openButton = screen.getByRole('button', { name: 'open' });

    await user.click(openButton);
    await screen.findByRole('dialog', { name: 'Pick' });
    await user.click(screen.getByRole('button', { name: 'Finish' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(openButton).toHaveFocus());
  });
});

const FlipHarness = ({ isOpenerKept = true }: { isOpenerKept?: boolean }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isOpenerShown, setIsOpenerShown] = React.useState(true);
  return (
    <>
      {isOpenerShown && (
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            if (!isOpenerKept) setIsOpenerShown(false);
          }}
        >
          open
        </button>
      )}
      <button type="button">other</button>
      <SelectionWizard
        as="adaptive"
        title="Pick"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onSubmit={() => setIsOpen(false)}
        steps={STEPS}
        activeStepId="only"
        onActiveStepChange={() => {}}
        labels={LABELS}
      />
    </>
  );
};

describe('SelectionWizard focus restore of a wizard that stays mounted', () => {
  beforeEach(() => {
    mediaQueryMatches.mockReset();
    mediaQueryMatches.mockReturnValue(false);
  });

  it('returns focus to the opener when isOpen flips to false', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<FlipHarness />);
    const openButton = screen.getByRole('button', { name: 'open' });

    await user.click(openButton);
    await screen.findByRole('dialog', { name: 'Pick' });
    await user.click(screen.getByRole('button', { name: 'Finish' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(openButton).toHaveFocus());
  });

  it('returns focus to the opener after the window crossed the breakpoint while the wizard was open', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const { rerender } = render(<FlipHarness />);
    const openButton = screen.getByRole('button', { name: 'open' });

    await user.click(openButton);
    await screen.findByRole('dialog', { name: 'Pick' });
    mediaQueryMatches.mockReturnValue(true);
    rerender(<FlipHarness />);
    const sheet = await screen.findByRole('dialog', { name: 'Pick' });
    await waitFor(() => expect(sheet).toContainElement(document.activeElement as HTMLElement));
    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(openButton).toHaveFocus());
  });

  it('leaves focus alone when the opener is gone by the time the wizard closes', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<FlipHarness isOpenerKept={false} />);

    await user.click(screen.getByRole('button', { name: 'open' }));
    await screen.findByRole('dialog', { name: 'Pick' });
    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.queryByRole('button', { name: 'open' })).toBeNull();
    expect(document.activeElement).toBe(document.body);
  });
});
