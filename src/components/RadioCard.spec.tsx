/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { RadioGroup } from './RadioGroup';
import RadioCard from './RadioCard';
import type { RadioCardProps } from './RadioCard';

const SELECTED_BORDER = 'has-[[role=radio][data-state=checked]]:border-primary';
const SELECTED_FILL = 'has-[[role=radio][data-state=checked]]:bg-primary/5';

const renderGroup = (props: Partial<RadioCardProps> = {}, value = '') => {
  const onValueChange = vi.fn();
  render(
    <RadioGroup
      value={value}
      onValueChange={onValueChange}
    >
      <RadioCard
        id="option-a"
        value="a"
        label="Kleiner Raum"
        {...props}
      />
      <RadioCard
        id="option-b"
        value="b"
        label="Grosser Raum"
      />
    </RadioGroup>,
  );
  return onValueChange;
};

const cardOf = (text: string) => screen.getByText(text).closest('label')?.parentElement as HTMLElement;

describe('RadioCard', () => {
  it('exposes each card as a radio its label names', () => {
    renderGroup({}, 'a');

    expect(screen.getByRole('radio', { name: 'Kleiner Raum' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Grosser Raum' })).not.toBeChecked();
  });

  it('picks the option when the label is clicked, not only when the radio is hit', () => {
    const onValueChange = renderGroup();

    fireEvent.click(screen.getByText('Kleiner Raum'));

    expect(onValueChange).toHaveBeenCalledWith('a');
  });

  it('highlights the card through the checked state of the radio inside it', () => {
    renderGroup({}, 'a');

    const card = cardOf('Kleiner Raum');
    expect(card.className).toContain(SELECTED_BORDER);
    expect(card.className).toContain(SELECTED_FILL);
    expect(card.querySelector('[role=radio][data-state=checked]')).not.toBeNull();
    expect(cardOf('Grosser Raum').querySelector('[role=radio][data-state=checked]')).toBeNull();
  });

  it('draws the border from one token', () => {
    renderGroup();

    const card = cardOf('Kleiner Raum');
    expect(card.className).toContain('border-accent-light');
    expect(card.className).toContain('rounded-lg');
  });

  it('renders the description inside the label and sets the label apart from it', () => {
    renderGroup({ description: 'Sichtbar nur für dich' });

    const description = screen.getByText('Sichtbar nur für dich');
    expect(description.closest('label')).toHaveAttribute('for', 'option-a');
    expect(description.className).toContain('text-muted-foreground');
    expect(screen.getByText('Kleiner Raum').className).toContain('font-bold');
    expect(screen.getByText('Grosser Raum').className).not.toContain('font-bold');
  });

  it('names the radio by its label alone and reads the description as its description', () => {
    renderGroup({ description: 'Sichtbar nur für dich' });

    const radio = screen.getByRole('radio', { name: 'Kleiner Raum' });
    expect(radio).toHaveAccessibleDescription('Sichtbar nur für dich');
    expect(screen.getByRole('radio', { name: 'Grosser Raum' })).not.toHaveAttribute('aria-describedby');
  });

  it('reads a description of 0 as the description of the radio', () => {
    renderGroup({ description: 0 });

    const radio = screen.getByRole('radio', { name: 'Kleiner Raum' });
    expect(radio).toHaveAccessibleDescription('0');
    expect(screen.getByText('0').className).toContain('text-muted-foreground');
    expect(screen.getByText('Kleiner Raum').className).toContain('font-bold');
  });

  it('keeps the card description next to an aria-describedby the caller adds', () => {
    render(
      <>
        <span id="extra-hint">Gilt ab morgen</span>
        <RadioGroup value="">
          <RadioCard
            id="option-a"
            value="a"
            label="Kleiner Raum"
            description="Sichtbar nur für dich"
            aria-describedby="extra-hint"
          />
        </RadioGroup>
      </>,
    );

    const radio = screen.getByRole('radio', { name: 'Kleiner Raum' });
    const [cardDescriptionId, callerDescriptionId] = radio.getAttribute('aria-describedby')?.split(' ') ?? [];
    expect(document.getElementById(cardDescriptionId)).toHaveTextContent('Sichtbar nur für dich');
    expect(callerDescriptionId).toBe('extra-hint');
    expect(radio).toHaveAccessibleDescription('Sichtbar nur für dich Gilt ab morgen');
  });

  it('keeps every id unique and every radio named by its own label when one radio id ends in -label', () => {
    const { container } = render(
      <RadioGroup value="">
        <RadioCard
          id="room"
          value="a"
          label="Kleiner Raum"
          description="Bis 20 Plätze"
        />
        <RadioCard
          id="room-label"
          value="b"
          label="Grosser Raum"
        />
        <RadioCard
          id="room-description"
          value="c"
          label="Aula"
        />
      </RadioGroup>,
    );

    const ids = Array.from(container.querySelectorAll('[id]')).map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(screen.getByRole('radio', { name: 'Kleiner Raum' })).toHaveAttribute('id', 'room');
    expect(screen.getByRole('radio', { name: 'Kleiner Raum' })).toHaveAccessibleDescription('Bis 20 Plätze');
    expect(screen.getByRole('radio', { name: 'Grosser Raum' })).toHaveAttribute('id', 'room-label');
    expect(screen.getByRole('radio', { name: 'Aula' })).toHaveAttribute('id', 'room-description');
  });

  it('keeps an aria-label the caller gives the radio as its name', () => {
    renderGroup({ 'aria-label': 'Eigener Name' });

    expect(screen.getByRole('radio', { name: 'Eigener Name' })).not.toHaveAttribute('aria-labelledby');
  });

  it('names a tile radio by its label alone, not by the summary below it', () => {
    renderGroup({ layout: 'tile', radioPosition: 'end', description: '20 × 12' });

    expect(screen.getByRole('radio', { name: 'Kleiner Raum' })).toHaveAccessibleDescription('20 × 12');
  });

  it('renders the visual inside the label, so a click on it picks the option', () => {
    const onValueChange = renderGroup({ visual: <span data-testid="visual">Icon</span> });

    const visual = screen.getByTestId('visual');
    expect(visual.closest('label')).toHaveAttribute('for', 'option-a');
    fireEvent.click(visual);
    expect(onValueChange).toHaveBeenCalledWith('a');
  });

  it('keeps the trailing slot inside the card but outside the label, so its controls do not pick the option', () => {
    const onValueChange = renderGroup({
      trailing: (
        <input
          aria-label="Anzahl"
          type="number"
        />
      ),
    });

    const input = screen.getByLabelText('Anzahl');
    expect(input.closest('label')).toBeNull();
    expect(cardOf('Kleiner Raum')).toContainElement(input);
    expect(cardOf('Kleiner Raum').className).toContain('flex-wrap');
    expect(screen.getByText('Kleiner Raum').closest('label')?.className).toContain('flex-auto');
    fireEvent.click(input);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('stretches the label over the whole card and lifts the trailing controls above it, so a click anywhere on the card picks the option', () => {
    renderGroup({
      trailing: (
        <input
          aria-label="Anzahl"
          type="number"
        />
      ),
    });

    const card = cardOf('Kleiner Raum');
    expect(card).toHaveClass('relative', '[&>:not(label)]:relative');
    expect(screen.getByText('Kleiner Raum').closest('label')).toHaveClass('after:absolute', 'after:inset-0');
    expect(screen.getByLabelText('Anzahl').parentElement).toBe(card);
  });

  it('puts the radio before the label by default and behind it with radioPosition="end"', () => {
    renderGroup({ radioPosition: 'end' });

    const radioFollowsLabel = (name: string) =>
      // eslint-disable-next-line no-bitwise
      !!(screen.getByText(name).compareDocumentPosition(screen.getByRole('radio', { name })) & 4);

    expect(radioFollowsLabel('Kleiner Raum')).toBe(true);
    expect(radioFollowsLabel('Grosser Raum')).toBe(false);
  });

  it('stacks the visual above the label in the tile layout', () => {
    renderGroup({
      layout: 'tile',
      visual: <span data-testid="visual">Vorschau</span>,
      description: '20 × 12',
    });

    const card = cardOf('Kleiner Raum');
    expect(card.className).toContain('flex-col');
    expect(screen.getByTestId('visual').parentElement?.className).toContain('pointer-events-none');
    // eslint-disable-next-line no-bitwise
    expect(screen.getByTestId('visual').compareDocumentPosition(screen.getByText('Kleiner Raum')) & 4).toBeTruthy();
    expect(screen.getByText('20 × 12').closest('label')).toHaveAttribute('for', 'option-a');
  });

  it('keeps the radio of a tile whose radio sits at the end, named and reachable through the label', () => {
    const onValueChange = renderGroup({
      layout: 'tile',
      radioPosition: 'end',
      visual: <span>Vorschau</span>,
      description: '20 × 12',
    });

    const radio = screen.getByRole('radio', { name: /Kleiner Raum/ });
    // eslint-disable-next-line no-bitwise
    expect(screen.getByText('Kleiner Raum').compareDocumentPosition(radio) & 4).toBeTruthy();

    fireEvent.click(screen.getByText('Kleiner Raum'));
    expect(onValueChange).toHaveBeenCalledWith('a');
  });

  it('keeps the label of a tile in normal weight, truncated and with the tile padding', () => {
    renderGroup({ layout: 'tile', description: '20 × 12' });

    const label = screen.getByText('Kleiner Raum');
    expect(label.className).not.toContain('font-bold');
    expect(label.className).toContain('truncate');
    expect(cardOf('Kleiner Raum').className).toContain('p-2');
  });

  it('drops border, padding and the selected highlight with variant="plain"', () => {
    renderGroup({ variant: 'plain' }, 'a');

    const card = cardOf('Kleiner Raum');
    expect(card.className.split(' ')).toEqual([
      'relative',
      'flex',
      'flex-wrap',
      'items-center',
      'gap-3',
      '[&>:not(label)]:relative',
    ]);
    expect(screen.getByRole('radio', { name: 'Kleiner Raum' })).toBeChecked();
  });

  it('disables the radio and marks the label when disabled', () => {
    const onValueChange = renderGroup({ disabled: true });

    const label = screen.getByText('Kleiner Raum').closest('label') as HTMLElement;
    expect(screen.getByRole('radio', { name: 'Kleiner Raum' })).toBeDisabled();
    expect(label.className).toContain('cursor-not-allowed');
    expect(label.className).not.toContain('opacity-50');
    expect(screen.getByText('Kleiner Raum').className).toContain('opacity-50');
    fireEvent.click(screen.getByText('Kleiner Raum'));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByText('Grosser Raum').closest('label')?.className).toContain('cursor-pointer');
  });

  it('dims a disabled card once: the texts and the visual, while the radio dims itself', () => {
    renderGroup({ disabled: true, description: 'Bald verfügbar', visual: <span data-testid="visual">Icon</span> });

    const radio = screen.getByRole('radio', { name: /Kleiner Raum/ });
    const dimmedAncestor = radio.parentElement?.closest('.opacity-50');
    expect(dimmedAncestor).toBeNull();
    expect(radio.className).toContain('disabled:opacity-50');
    expect(screen.getByText('Bald verfügbar').className).toContain('opacity-50');
    expect(screen.getByTestId('visual').parentElement?.className).toContain('opacity-50');
    expect(screen.getByText('Grosser Raum').className).not.toContain('opacity-50');
  });

  it('links label and radio with a generated id when none is given', () => {
    render(
      <RadioGroup>
        <RadioCard
          value="a"
          label="Ohne Id"
        />
      </RadioGroup>,
    );

    const radio = screen.getByRole('radio', { name: 'Ohne Id' });
    expect(radio.id).not.toBe('');
    expect(screen.getByText('Ohne Id').closest('label')).toHaveAttribute('for', radio.id);
  });

  it('keeps every option visible when a caller passes asChild, since the radio renders its own markup', () => {
    const asChildProps = { asChild: true } as Partial<RadioCardProps>;
    renderGroup(asChildProps, 'b');

    expect(screen.getByRole('radio', { name: 'Kleiner Raum' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Grosser Raum' })).toBeChecked();
  });

  it('merges className onto the card and passes other props and the ref to the radio', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <RadioGroup>
        <RadioCard
          ref={ref}
          value="a"
          label="Option"
          className="w-full"
          data-testid="option-radio"
        />
      </RadioGroup>,
    );

    expect(cardOf('Option').className).toContain('w-full');
    expect(screen.getByTestId('option-radio')).toBe(ref.current);
    expect(ref.current).toHaveAttribute('role', 'radio');
  });
});
