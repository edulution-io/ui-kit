/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import SelectionWizard from './SelectionWizard';
import type { SelectionWizardLabels, SelectionWizardStep } from './selectionWizardInternals';

const mediaQueryMatches = vi.fn<[string], boolean>(() => false);

vi.mock('../../hooks/useMediaQuery', () => ({
  default: (query: string) => mediaQueryMatches(query),
}));

const LABELS: SelectionWizardLabels = {
  back: 'Back',
  next: 'Next',
  submit: 'Finish',
  cancel: 'Cancel',
  close: 'Close',
};

const step = (id: string, overrides: Partial<SelectionWizardStep> = {}): SelectionWizardStep => ({
  id,
  title: `Step ${id}`,
  render: () => <div data-testid={`body-${id}`}>{id}</div>,
  isComplete: false,
  ...overrides,
});

const SelfFocusingSearch: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  return (
    <input
      ref={inputRef}
      aria-label="Search"
    />
  );
};

const WizardWithOpener: React.FC<{ steps: SelectionWizardStep[] }> = ({ steps }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
      >
        Open wizard
      </button>
      <SelectionWizard
        as="adaptive"
        layout="steps"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Save file"
        steps={steps}
        activeStepId={steps[0].id}
        onActiveStepChange={vi.fn()}
        labels={LABELS}
      />
    </>
  );
};

const openWizard = () => {
  const opener = screen.getByRole('button', { name: 'Open wizard' });
  opener.focus();
  fireEvent.click(opener);
};

beforeEach(() => {
  mediaQueryMatches.mockReset();
  mediaQueryMatches.mockReturnValue(false);
});

describe.each([
  ['dialog on a wide screen', false],
  ['sheet on a narrow screen', true],
])('SelectionWizard focus as a %s', (_shell, isNarrow) => {
  beforeEach(() => {
    mediaQueryMatches.mockReturnValue(isNarrow);
  });

  it('focuses the wizard itself on open instead of a step in the step rail', () => {
    render(<WizardWithOpener steps={[step('a'), step('b')]} />);

    openWizard();

    const wizard = screen.getByRole('dialog', { name: 'Save file' });
    expect(document.activeElement).toBe(wizard);
    expect(screen.getByTestId('selection-wizard-step-rail')).not.toContainElement(
      document.activeElement as HTMLElement,
    );
  });

  it('keeps the focus on a field the active step focuses itself', () => {
    render(
      <WizardWithOpener
        steps={[
          step('a', {
            render: () => <SelfFocusingSearch />,
          }),
          step('b'),
        ]}
      />,
    );

    openWizard();

    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Search' }));
  });

  it('moves the focus to the last control when Shift+Tab is the first key after opening', () => {
    render(<WizardWithOpener steps={[step('a'), step('b')]} />);

    openWizard();
    const wizard = screen.getByRole('dialog', { name: 'Save file' });
    const isNotPrevented = fireEvent.keyDown(wizard, { key: 'Tab', shiftKey: true });

    expect(isNotPrevented).toBe(false);
    expect(document.activeElement).toBe(within(wizard).getByRole('button', { name: 'Close' }));
  });

  it('leaves Tab without Shift on the wizard itself to the browser', () => {
    render(<WizardWithOpener steps={[step('a'), step('b')]} />);

    openWizard();
    const wizard = screen.getByRole('dialog', { name: 'Save file' });
    const isNotPrevented = fireEvent.keyDown(wizard, { key: 'Tab' });

    expect(isNotPrevented).toBe(true);
    expect(document.activeElement).toBe(wizard);
  });

  it('leaves a Shift key press on the wizard itself alone', () => {
    render(<WizardWithOpener steps={[step('a'), step('b')]} />);

    openWizard();
    const wizard = screen.getByRole('dialog', { name: 'Save file' });
    const isNotPrevented = fireEvent.keyDown(wizard, { key: 'Shift', shiftKey: true });

    expect(isNotPrevented).toBe(true);
    expect(document.activeElement).toBe(wizard);
  });

  it('leaves Shift+Tab on a control inside the wizard to the browser', () => {
    render(
      <WizardWithOpener
        steps={[
          step('a', {
            render: () => <input aria-label="Name" />,
          }),
          step('b'),
        ]}
      />,
    );

    openWizard();
    const nameField = screen.getByRole('textbox', { name: 'Name' });
    nameField.focus();
    const isNotPrevented = fireEvent.keyDown(nameField, { key: 'Tab', shiftKey: true });

    expect(isNotPrevented).toBe(true);
    expect(document.activeElement).toBe(nameField);
  });

  it('gives the wizard no browser outline while it holds the focus', () => {
    render(<WizardWithOpener steps={[step('a'), step('b')]} />);

    openWizard();

    expect(screen.getByRole('dialog', { name: 'Save file' })).toHaveClass('outline-none');
  });
});

describe('SelectionWizard step rail focus style', () => {
  it('draws the kit focus ring on a step instead of the browser outline', () => {
    render(
      <SelectionWizard
        title="Save file"
        steps={[step('a', { isComplete: true }), step('b')]}
        activeStepId="b"
        onActiveStepChange={vi.fn()}
        labels={LABELS}
      />,
    );

    const stepRail = within(screen.getByTestId('selection-wizard-step-rail'));
    ['a', 'b'].forEach((id) => {
      expect(stepRail.getByTestId(`selection-wizard-step-${id}`)).toHaveClass(
        'focus-visible:outline-none',
        'focus-visible:ring-1',
        'focus-visible:ring-inset',
        'focus-visible:ring-ring',
      );
    });
  });
});
