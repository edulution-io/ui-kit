/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DropdownSelect from './DropdownSelect';
import type { DropdownOptions } from './DropdownSelect';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './Dialog';
import { Label } from './Label';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './DropdownMenu';

const TWO_OPTIONS: DropdownOptions[] = [
  { id: 'opt-1', name: 'Option A' },
  { id: 'opt-2', name: 'Option B' },
];

const FIVE_OPTIONS: DropdownOptions[] = [
  { id: 'opt-1', name: 'Alpha' },
  { id: 'opt-2', name: 'Beta' },
  { id: 'opt-3', name: 'Gamma' },
  { id: 'opt-4', name: 'Delta' },
  { id: 'opt-5', name: 'Epsilon' },
];

const defaultProps = () => ({
  options: TWO_OPTIONS,
  selectedVal: 'opt-1',
  handleChange: vi.fn(),
  noResultsText: 'No results',
});

const GROUPED_OPTIONS: DropdownOptions[] = [
  { id: 'l1', name: 'A 01 · Reihen' },
  { id: 'l2', name: 'A 01 · Sitzkreis' },
  { id: 'l3', name: 'Aula · Sitzkreis' },
];

const groupOfRoom = (option: DropdownOptions) => option.name.split(' · ')[0];

describe('DropdownSelect', () => {
  let onDocumentEscape: ReturnType<typeof vi.fn>;

  describe('grouped options', () => {
    const openGrouped = (props = {}) => {
      render(
        <DropdownSelect
          noResultsText="No results"
          options={GROUPED_OPTIONS}
          selectedVal=""
          handleChange={vi.fn()}
          groupOf={groupOfRoom}
          searchFromOptionCount={1}
          placeholder="Raum wählen"
          {...props}
        />,
      );
      fireEvent.click(screen.getByPlaceholderText('Raum wählen'));
    };

    it('writes a heading above the first option of each group and not above its siblings', () => {
      openGrouped();

      expect(screen.getAllByText('A 01')).toHaveLength(1);
      expect(screen.getAllByText('Aula')).toHaveLength(1);
    });

    it('keeps the heading over a filtered list, so a search never leaves options without their group', async () => {
      openGrouped();

      await userEvent.type(screen.getByPlaceholderText('Raum wählen'), 'Sitzkreis');

      expect(screen.getAllByText('A 01')).toHaveLength(1);
      expect(screen.getAllByText('Aula')).toHaveLength(1);
      expect(screen.getAllByRole('option')).toHaveLength(2);
    });

    it('names the option with its room, even while the row draws only the layout', () => {
      openGrouped({
        renderOption: (option: DropdownOptions) => <span>{option.name.split(' · ')[1]}</span>,
      });

      expect(screen.getByRole('option', { name: 'A 01 · Sitzkreis' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Aula · Sitzkreis' })).toBeInTheDocument();
    });

    it('ties the heading to the options standing under it, so a screen reader reads them as one room', () => {
      openGrouped();

      const firstRoom = screen.getByRole('group', { name: 'A 01' });

      expect(within(firstRoom).getAllByRole('option')).toHaveLength(2);
      expect(within(screen.getByRole('group', { name: 'Aula' })).getAllByRole('option')).toHaveLength(1);
    });

    it('names a group even when the id of its first option carries a space', () => {
      openGrouped({
        options: [
          { id: 'elsewhere:Test Variante', name: 'A 01 · Reihen' },
          { id: 'elsewhere:Other Variante', name: 'Aula · Sitzkreis' },
        ],
      });

      expect(within(screen.getByRole('group', { name: 'A 01' })).getAllByRole('option')).toHaveLength(1);
      expect(within(screen.getByRole('group', { name: 'Aula' })).getAllByRole('option')).toHaveLength(1);
    });

    it('leaves the heading out of the options, so it can neither be picked nor tabbed to', async () => {
      const handleChange = vi.fn();
      openGrouped({ handleChange });

      const heading = screen.getAllByText('A 01')[0];
      expect(heading).toHaveAttribute('role', 'presentation');
      expect(heading).not.toHaveAttribute('tabindex');
      expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
        'A 01 · Reihen',
        'A 01 · Sitzkreis',
        'Aula · Sitzkreis',
      ]);

      await userEvent.click(heading);

      expect(handleChange).not.toHaveBeenCalled();
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });

    it('writes no heading for an option the caller names no group for, instead of an empty one', () => {
      openGrouped({
        options: [
          { id: 'l1', name: 'A 01 · Reihen' },
          { id: 'o', name: 'Reihen' },
        ],
        groupOf: (option: DropdownOptions) => (option.id === 'o' ? '' : groupOfRoom(option)),
      });

      const headings = screen.getAllByRole('presentation');

      expect(headings).toHaveLength(1);
      expect(headings[0]).toHaveTextContent('A 01');
      expect(screen.getAllByRole('option')).toHaveLength(2);
    });

    it('heads a room once while the user searches, and leaves no heading for a room with no hit', async () => {
      openGrouped({
        options: [
          { id: 'l1', name: 'A 01 · Reihen' },
          { id: 'l2', name: 'Aula · Reihen' },
          { id: 'l3', name: 'Aula · Sitzkreis' },
        ],
      });

      await userEvent.type(screen.getByPlaceholderText('Raum wählen'), 'Aula');

      expect(screen.getAllByText('Aula')).toHaveLength(1);
      expect(screen.queryByText('A 01')).toBeNull();
      expect(screen.getAllByRole('option')).toHaveLength(2);
    });

    it('writes no heading at all while the caller names no group', () => {
      render(
        <DropdownSelect
          noResultsText="No results"
          options={GROUPED_OPTIONS}
          selectedVal=""
          handleChange={vi.fn()}
          searchFromOptionCount={1}
          placeholder="Raum wählen"
        />,
      );
      fireEvent.click(screen.getByPlaceholderText('Raum wählen'));

      expect(screen.queryByRole('presentation')).toBeNull();
    });
  });

  it('offers the search field from the option count the caller asks for, not only from four', () => {
    render(
      <DropdownSelect
        noResultsText="No results"
        options={[{ id: 'a', name: 'Raum A' }]}
        selectedVal=""
        handleChange={vi.fn()}
        searchFromOptionCount={1}
        placeholder="Raum wählen"
      />,
    );

    expect(screen.getByPlaceholderText('Raum wählen')).not.toHaveAttribute('readonly');
  });

  it('keeps a short list read-only while the caller leaves the threshold alone', () => {
    render(
      <DropdownSelect
        noResultsText="No results"
        options={[{ id: 'a', name: 'Raum A' }]}
        selectedVal=""
        handleChange={vi.fn()}
        placeholder="Raum wählen"
      />,
    );

    expect(document.querySelector('input')).toHaveAttribute('readonly');
  });

  beforeEach(() => {
    vi.clearAllMocks();
    onDocumentEscape = vi.fn();
    document.addEventListener('keydown', onDocumentEscape, { capture: true });
  });

  afterEach(() => {
    document.removeEventListener('keydown', onDocumentEscape, { capture: true });
  });

  it('gives the combobox the name of the label that points at its id', () => {
    render(
      <>
        {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
        <label htmlFor="time-zone">Zeitzone</label>
        <DropdownSelect
          {...defaultProps()}
          id="time-zone"
        />
      </>,
    );

    expect(screen.getByRole('combobox', { name: 'Zeitzone' })).toHaveValue('Option A');
  });

  it('gives the combobox the name passed as ariaLabel', () => {
    render(
      <DropdownSelect
        {...defaultProps()}
        ariaLabel="Zeitzone"
      />,
    );

    expect(screen.getByRole('combobox', { name: 'Zeitzone' })).toBeInTheDocument();
  });

  it.each(['Enter', ' ', 'ArrowDown', 'ArrowUp'])('opens a short select from the keyboard with %j', (key) => {
    render(<DropdownSelect {...defaultProps()} />);
    const combobox = screen.getByRole<HTMLInputElement>('combobox');
    combobox.focus();

    fireEvent.keyDown(combobox, { key });

    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(combobox).toHaveAttribute('aria-expanded', 'true');
  });

  it('opens a searchable select from the keyboard with ArrowDown', () => {
    render(
      <DropdownSelect
        {...defaultProps()}
        options={FIVE_OPTIONS}
      />,
    );
    const combobox = screen.getByRole<HTMLInputElement>('combobox');
    combobox.focus();

    fireEvent.keyDown(combobox, { key: 'ArrowDown' });

    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('lets the keyboard walk the open options and pick one', async () => {
    const user = userEvent.setup();
    const props = defaultProps();
    render(<DropdownSelect {...props} />);
    const combobox = screen.getByRole('combobox');
    combobox.focus();
    const activeOptionName = () =>
      document.getElementById(combobox.getAttribute('aria-activedescendant') ?? '')?.getAttribute('aria-label');

    await user.keyboard('{Enter}');
    expect(activeOptionName()).toBe('Option A');

    await user.keyboard('{ArrowDown}');
    expect(activeOptionName()).toBe('Option B');

    await user.keyboard('{ArrowUp}');
    expect(activeOptionName()).toBe('Option A');
    expect(combobox).toHaveFocus();

    await user.keyboard('{ArrowDown}{Enter}');
    expect(props.handleChange).toHaveBeenCalledWith('opt-2');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it.each(['{ArrowDown}', '{ArrowUp}', '{Enter}', ' '])(
    'marks the selected option once %j opens the select, so the next arrow reaches its neighbour',
    async (openingKey) => {
      const user = userEvent.setup();
      const props = { ...defaultProps(), options: FIVE_OPTIONS.slice(0, 3), selectedVal: 'opt-2' };
      render(<DropdownSelect {...props} />);
      const combobox = screen.getByRole('combobox');
      combobox.focus();

      await user.keyboard(openingKey);
      expect(combobox).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Beta' }).id);
      expect(screen.getByRole('option', { name: 'Beta' })).toHaveClass('ring-ring');

      await user.keyboard('{ArrowDown}{Enter}');
      expect(props.handleChange).toHaveBeenCalledTimes(1);
      expect(props.handleChange).toHaveBeenCalledWith('opt-3');
    },
  );

  it.each([
    ['{ArrowDown}', 'opt-3'],
    ['{ArrowUp}', 'opt-1'],
  ])('starts at the selected option when a click opened the select and %j follows', async (key, expectedId) => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS.slice(0, 3), selectedVal: 'opt-2' };
    render(<DropdownSelect {...props} />);
    const combobox = screen.getByRole('combobox');

    await user.click(combobox);
    expect(combobox).not.toHaveAttribute('aria-activedescendant');

    await user.keyboard(`${key}{Enter}`);
    expect(props.handleChange).toHaveBeenCalledWith(expectedId);
  });

  it.each(['{Enter}{Enter}', '{ArrowDown}{Enter}', '  '])(
    'closes on %j without picking the option that only the opening marked',
    async (keys) => {
      const user = userEvent.setup();
      const props = defaultProps();
      render(<DropdownSelect {...props} />);
      screen.getByRole('combobox').focus();

      await user.keyboard(keys);

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(props.handleChange).not.toHaveBeenCalled();
    },
  );

  it('marks no option when the selected one is disabled, and starts at the first enabled one', async () => {
    const user = userEvent.setup();
    const props = {
      ...defaultProps(),
      options: [{ ...TWO_OPTIONS[0], disabled: true }, TWO_OPTIONS[1]],
    };
    render(<DropdownSelect {...props} />);
    const combobox = screen.getByRole('combobox');
    combobox.focus();

    await user.keyboard('{ArrowDown}');
    expect(combobox).not.toHaveAttribute('aria-activedescendant');

    await user.keyboard('{ArrowDown}{Enter}');
    expect(props.handleChange).toHaveBeenCalledWith('opt-2');
  });

  it.each(['{Enter}{Enter}', '  '])('closes on %j while no option is selected', async (keys) => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), selectedVal: '' };
    render(<DropdownSelect {...props} />);
    screen.getByRole('combobox').focus();

    await user.keyboard(keys);

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(props.handleChange).not.toHaveBeenCalled();
  });

  it('picks the selected option again once the arrow keys walked back to it', async () => {
    const user = userEvent.setup();
    const props = defaultProps();
    render(<DropdownSelect {...props} />);
    screen.getByRole('combobox').focus();

    await user.keyboard('{Enter}{ArrowDown}{ArrowUp}{Enter}');

    expect(props.handleChange).toHaveBeenCalledWith('opt-1');
  });

  it('picks the marked option after an arrow key that could not move the mark past the end of the list', async () => {
    const user = userEvent.setup();
    const props = defaultProps();
    render(<DropdownSelect {...props} />);
    screen.getByRole('combobox').focus();

    await user.keyboard('{Enter}{ArrowUp}{Enter}');

    expect(props.handleChange).toHaveBeenCalledWith('opt-1');
  });

  it('scrolls the marked option into view once the list has its width, which decides how its rows wrap', async () => {
    const user = userEvent.setup();
    const panelWidths: string[] = [];
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = () => {
      panelWidths.push(screen.getByRole('listbox').style.width);
    };
    const rect = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue({ top: 0, bottom: 40, left: 0, width: 200 } as DOMRect);
    try {
      render(<DropdownSelect {...defaultProps()} />);
      screen.getByRole('combobox').focus();

      await user.keyboard('{ArrowDown}');

      expect(panelWidths.at(-1)).toBe('200px');
    } finally {
      rect.mockRestore();
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it('marks no option on opening without a selection and starts at the first one', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), selectedVal: '' };
    render(<DropdownSelect {...props} />);
    const combobox = screen.getByRole('combobox');
    combobox.focus();

    await user.keyboard('{ArrowDown}');
    expect(combobox).not.toHaveAttribute('aria-activedescendant');

    await user.keyboard('{ArrowDown}{Enter}');
    expect(props.handleChange).toHaveBeenCalledWith('opt-1');
  });

  it('starts at the first hit of a search, not at the selected option among the hits', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-3' };
    render(<DropdownSelect {...props} />);
    screen.getByRole('combobox').focus();

    await user.keyboard('{ArrowDown}a{ArrowDown}{Enter}');

    expect(props.handleChange).toHaveBeenCalledWith('opt-1');
  });

  it('lets the keyboard open, walk and pick a short select inside a modal dialog', async () => {
    const user = userEvent.setup();
    const props = defaultProps();
    render(
      <Dialog open>
        <DialogContent closeLabel="Close">
          <DialogTitle>Event</DialogTitle>
          <DialogDescription>Event</DialogDescription>
          <DropdownSelect {...props} />
        </DialogContent>
      </Dialog>,
    );
    const combobox = screen.getByRole('combobox');
    combobox.focus();

    await user.keyboard('{Enter}');
    expect(combobox).toHaveFocus();
    expect(combobox).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Option A' }).id);

    await user.keyboard('{ArrowDown}{Enter}');
    expect(props.handleChange).toHaveBeenCalledWith('opt-2');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(combobox).toHaveFocus();
  });

  it('marks the active option apart from the selected one, so the keyboard user sees which one Enter picks', async () => {
    const user = userEvent.setup();
    render(<DropdownSelect {...defaultProps()} />);
    screen.getByRole('combobox').focus();

    await user.keyboard('{Enter}{ArrowDown}');

    expect(screen.getByRole('option', { name: 'Option B' })).toHaveClass('ring-ring');
    expect(screen.getByRole('option', { name: 'Option A' })).not.toHaveClass('ring-ring');
  });

  it('skips a disabled option and scrolls the active one into view', async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;
    try {
      render(
        <DropdownSelect
          {...defaultProps()}
          options={[
            { id: 'opt-1', name: 'Option A' },
            { id: 'opt-2', name: 'Option B', disabled: true },
            { id: 'opt-3', name: 'Option C' },
          ]}
        />,
      );
      const combobox = screen.getByRole('combobox');
      combobox.focus();

      await user.keyboard('{Enter}{ArrowDown}');

      const optionC = screen.getByRole('option', { name: 'Option C' });
      expect(combobox).toHaveAttribute('aria-activedescendant', optionC.id);
      expect(scrollIntoView.mock.contexts.at(-1)).toBe(optionC);
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it('moves on from a row the Tab key focused and hands the focus back to the field', async () => {
    const user = userEvent.setup();
    render(
      <DropdownSelect
        {...defaultProps()}
        enablePortalUsage={false}
      />,
    );
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);
    await user.tab();
    expect(screen.getByRole('option', { name: 'Option A' })).toHaveFocus();

    await user.keyboard('{ArrowDown}');

    expect(screen.getByRole('option', { name: 'Option B' })).toHaveFocus();
    expect(combobox).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Option B' }).id);

    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(combobox).toHaveFocus();
    expect(combobox).not.toHaveAttribute('aria-activedescendant');
  });

  it('closes an open short select on Enter without submitting the form around it', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <DropdownSelect {...defaultProps()} />
      </form>,
    );
    screen.getByRole('combobox').focus();

    await user.keyboard('{Enter}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.keyboard('{Enter}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('keeps a space typed into a searchable select', async () => {
    const user = userEvent.setup();
    render(
      <DropdownSelect
        {...defaultProps()}
        options={FIVE_OPTIONS}
      />,
    );
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);

    await user.keyboard('a b');

    expect(combobox).toHaveValue('a b');
  });

  it('leaves the Enter that commits an IME composition to the search field', async () => {
    const user = userEvent.setup();
    render(
      <DropdownSelect
        {...defaultProps()}
        options={FIVE_OPTIONS}
      />,
    );
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);

    const isNotPrevented = fireEvent.keyDown(combobox, { key: 'Enter', isComposing: true });

    expect(isNotPrevented).toBe(true);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(combobox).toHaveFocus();
  });

  it('leaves the Enter that commits an IME composition after compositionend to the search field', async () => {
    const user = userEvent.setup();
    render(
      <DropdownSelect
        {...defaultProps()}
        options={FIVE_OPTIONS}
      />,
    );
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);

    const isNotPrevented = fireEvent.keyDown(combobox, { key: 'Enter', keyCode: 229 });

    expect(isNotPrevented).toBe(true);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it.each([
    ['while composing', { isComposing: true }],
    ['with the IME key code', { keyCode: 229 }],
  ])('leaves the Escape that cancels an IME composition to the search field %s', async (_case, composition) => {
    const user = userEvent.setup();
    render(
      <DropdownSelect
        {...defaultProps()}
        options={FIVE_OPTIONS}
      />,
    );
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);
    await user.keyboard('a');

    const isNotPrevented = fireEvent.keyDown(combobox, { key: 'Escape', ...composition });

    expect(isNotPrevented).toBe(true);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(combobox).toHaveValue('a');
  });

  it('reads each option a bounded number of times while it renders the open list, not once per row and option', async () => {
    const optionCount = 300;
    let optionReads = 0;
    const manyOptions = new Proxy(
      Array.from({ length: optionCount }, (_, index) => ({ id: `opt-${index}`, name: `Option ${index}` })),
      {
        get: (target, property, receiver) => {
          if (typeof property === 'string' && /^\d+$/.test(property)) optionReads += 1;
          return Reflect.get(target, property, receiver) as unknown;
        },
      },
    );
    const user = userEvent.setup();
    render(
      <DropdownSelect
        {...defaultProps()}
        options={manyOptions}
      />,
    );
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);
    optionReads = 0;

    fireEvent.keyDown(combobox, { key: 'ArrowDown' });

    expect(combobox).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[2].id);
    expect(optionReads).toBeLessThan(optionCount * 20);
  });

  it('does not open a disabled select from the keyboard', () => {
    render(
      <DropdownSelect
        {...defaultProps()}
        disabled
      />,
    );
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' });

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('renders with selected value displayed', () => {
    render(<DropdownSelect {...defaultProps()} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    expect(input.value).toBe('Option A');
  });

  it('names the combobox with its aria label, once', () => {
    render(
      <DropdownSelect
        {...defaultProps()}
        ariaLabel="Kalender wählen"
      />,
    );

    const combobox = screen.getByRole('combobox', { name: 'Kalender wählen' });

    expect(combobox).toHaveAttribute('aria-haspopup', 'listbox');
    expect(screen.getByLabelText('Kalender wählen')).toBe(combobox);
  });

  it('names the combobox with the label that points at its id', () => {
    render(
      <>
        <Label htmlFor="calendar">Kalender</Label>
        <DropdownSelect
          {...defaultProps()}
          id="calendar"
        />
      </>,
    );

    expect(screen.getByRole('combobox', { name: 'Kalender' })).toBeInTheDocument();
  });

  it.each([
    ['without a search', TWO_OPTIONS],
    ['with a search', FIVE_OPTIONS],
  ])('puts the focus, the expanded state and the marked option on the combobox %s', async (_case, options) => {
    const user = userEvent.setup();
    render(
      <DropdownSelect
        {...defaultProps()}
        options={options}
      />,
    );
    const combobox = screen.getByRole('combobox');
    expect(combobox).toHaveAttribute('aria-expanded', 'false');

    await user.tab();
    expect(combobox).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(combobox).toHaveFocus();
    expect(combobox).toHaveAttribute('aria-expanded', 'true');
    expect(combobox).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { selected: true }).id);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('shows placeholder when no value is selected', () => {
    const props = { ...defaultProps(), selectedVal: '', placeholder: 'Select an option' };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    expect(input.value).toBe('Select an option');
  });

  it('opens menu on click showing all options', async () => {
    const user = userEvent.setup();
    render(<DropdownSelect {...defaultProps()} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await user.click(input);
    const listbox = screen.getByRole('listbox');
    expect(listbox).toBeInTheDocument();
    const options = within(listbox).getAllByRole('option');
    expect(options).toHaveLength(2);
    expect(options[0]).toHaveTextContent('Option A');
    expect(options[1]).toHaveTextContent('Option B');
  });

  it('uses the contrast-safe glass panel for the option list', async () => {
    const user = userEvent.setup();
    render(<DropdownSelect {...defaultProps()} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await user.click(input);
    const listbox = screen.getByRole('listbox');
    expect(listbox.className).toContain('liquid-glass-panel');
    expect(listbox.className).toContain('text-foreground');
    expect(listbox.className).not.toContain('liquid-glass-soft');
  });

  it('calls handleChange when an option is selected', async () => {
    const user = userEvent.setup();
    const props = defaultProps();
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await user.click(input);
    const listbox = screen.getByRole('listbox');
    const optionB = within(listbox).getByText('Option B');
    await user.click(optionB);
    expect(props.handleChange).toHaveBeenCalledWith('opt-2');
  });

  it('closes menu after selecting an option', async () => {
    const user = userEvent.setup();
    render(<DropdownSelect {...defaultProps()} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await user.click(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.click(screen.getByText('Option B'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('does not call handleChange on disabled option click', async () => {
    const user = userEvent.setup();
    const options: DropdownOptions[] = [
      { id: 'opt-1', name: 'Enabled' },
      { id: 'opt-2', name: 'Disabled', disabled: true },
    ];
    const props = { ...defaultProps(), options };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await user.click(input);
    const disabledOption = screen.getByText('Disabled');
    await user.click(disabledOption);
    expect(props.handleChange).not.toHaveBeenCalled();
  });

  it('marks disabled option with aria-disabled', async () => {
    const user = userEvent.setup();
    const options: DropdownOptions[] = [
      { id: 'opt-1', name: 'Enabled' },
      { id: 'opt-2', name: 'Disabled', disabled: true },
    ];
    render(
      <DropdownSelect
        {...defaultProps()}
        options={options}
      />,
    );
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await user.click(input);
    const disabledOption = screen.getByText('Disabled').closest('[role="option"]');
    expect(disabledOption).toHaveAttribute('aria-disabled', 'true');
  });

  it('shows search input when more than 3 options', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1' };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    expect(input.type).toBe('text');
    await user.click(input);
    await user.type(input, 'Gam');
    const listbox = screen.getByRole('listbox');
    const options = within(listbox).getAllByRole('option');
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent('Gamma');
  });

  it('shows no-results message when search finds nothing', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1', noResultsText: 'No results' };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await user.click(input);
    await user.type(input, 'zzzzz');
    expect(screen.getByText('No results')).toBeInTheDocument();
  });

  it('marks selected option with aria-selected', async () => {
    const user = userEvent.setup();
    render(<DropdownSelect {...defaultProps()} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await user.click(input);
    const listbox = screen.getByRole('listbox');
    const selected = within(listbox).getByRole('option', { selected: true });
    expect(selected).toHaveTextContent('Option A');
  });

  it('closes on click outside', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <button type="button">Outside</button>
        <DropdownSelect {...defaultProps()} />
      </div>,
    );
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await user.click(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.click(screen.getByText('Outside'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('closes on a bare pointerdown outside without a compatibility mousedown (pen input)', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <button type="button">Outside</button>
        <DropdownSelect {...defaultProps()} />
      </div>,
    );
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await user.click(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByText('Outside'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('disables input when options array is empty', () => {
    const props = { ...defaultProps(), options: [] };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    expect(input).toBeDisabled();
  });

  it('is not marked disabled when options exist and no disabled prop is given', () => {
    render(<DropdownSelect {...defaultProps()} />);
    const combobox = screen.getByRole<HTMLInputElement>('combobox');

    expect(combobox).toBeEnabled();
    expect(combobox).not.toHaveAttribute('aria-disabled');
  });

  it('disables the field and does not open for disabled', async () => {
    const user = userEvent.setup();
    render(
      <DropdownSelect
        {...defaultProps()}
        options={FIVE_OPTIONS}
        disabled
      />,
    );
    const combobox = screen.getByRole('combobox');

    await user.click(combobox);
    await user.keyboard('al');

    expect(combobox).toBeDisabled();
    expect(combobox).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('closes an open option list when it becomes disabled', async () => {
    const user = userEvent.setup();
    const props = defaultProps();
    const { rerender } = render(<DropdownSelect {...props} />);
    await user.click(screen.getByRole<HTMLInputElement>('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    rerender(
      <DropdownSelect
        {...props}
        disabled
      />,
    );

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('uses renderLabel to transform option names', async () => {
    const user = userEvent.setup();
    const props = {
      ...defaultProps(),
      renderLabel: (name: string) => `[${name}]`,
    };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    expect(input.value).toBe('[Option A]');
    await user.click(input);
    const listbox = screen.getByRole('listbox');
    expect(within(listbox).getByText('[Option A]')).toBeInTheDocument();
    expect(within(listbox).getByText('[Option B]')).toBeInTheDocument();
  });

  it('lets renderOption put arbitrary content in an option row, such as an icon beside the name', async () => {
    const user = userEvent.setup();
    const props = {
      ...defaultProps(),
      renderOption: (option, label) => (
        <span>
          <span data-testid={`icon-${option.id}`} />
          {label}
        </span>
      ),
    };
    render(<DropdownSelect {...props} />);
    await user.click(screen.getByRole<HTMLInputElement>('combobox'));
    const listbox = screen.getByRole('listbox');
    expect(within(listbox).getByTestId('icon-opt-1')).toBeInTheDocument();
    expect(within(listbox).getByText('Option A')).toBeInTheDocument();
  });

  it('keeps renderLabel in charge of the trigger while renderOption only shapes the rows', async () => {
    const user = userEvent.setup();
    const props = {
      ...defaultProps(),
      renderLabel: (name) => `[${name}]`,
      renderOption: (option, label) => <span data-testid={`row-${option.id}`}>{label}</span>,
    };
    render(<DropdownSelect {...props} />);
    expect(screen.getByRole<HTMLInputElement>('combobox').value).toBe('[Option A]');
    await user.click(screen.getByRole<HTMLInputElement>('combobox'));
    expect(within(screen.getByRole('listbox')).getByTestId('row-opt-1')).toHaveTextContent('[Option A]');
  });

  it('filters on the renderLabel text while renderOption shapes the rows', async () => {
    const user = userEvent.setup();
    const props = {
      ...defaultProps(),
      options: FIVE_OPTIONS,
      selectedVal: 'opt-1',
      renderLabel: (name: string) => `[${name}]`,
      renderOption: (option, label) => <span data-testid={`row-${option.id}`}>{label}</span>,
    };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await user.click(input);
    await user.type(input, '[[Gam');

    const listbox = screen.getByRole('listbox');
    expect(within(listbox).getByTestId('row-opt-3')).toHaveTextContent('[Gamma]');
    expect(within(listbox).queryByTestId('row-opt-1')).not.toBeInTheDocument();
    expect(within(listbox).queryByTestId('row-opt-2')).not.toBeInTheDocument();
  });

  it('suppresses the search input when enableSearch=false even with more than 3 options', async () => {
    const user = userEvent.setup();
    const props = {
      ...defaultProps(),
      options: FIVE_OPTIONS,
      selectedVal: 'opt-1',
      enableSearch: false,
    };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    expect(input).toHaveAttribute('readonly');
    expect(input.value).toBe('Alpha');
    await user.click(input);
    await user.type(input, 'Gam');
    expect(input.value).toBe('Alpha');
    const listbox = screen.getByRole('listbox');
    expect(within(listbox).getAllByRole('option')).toHaveLength(5);
  });

  it('renders the listbox in document.body when enablePortalUsage is the default', async () => {
    const user = userEvent.setup();
    render(<DropdownSelect {...defaultProps()} />);
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);
    const listbox = screen.getByRole('listbox');
    expect(combobox.parentElement?.contains(listbox)).toBe(false);
    expect(document.body.contains(listbox)).toBe(true);
  });

  it('renders the listbox inline next to the trigger when enablePortalUsage=false', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), enablePortalUsage: false };
    render(<DropdownSelect {...props} />);
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);
    const listbox = screen.getByRole('listbox');
    expect(combobox.parentElement?.contains(listbox)).toBe(true);
    expect(listbox.className).toContain('absolute');
    expect(listbox.className).not.toContain('fixed');
  });

  it('points the combobox aria-controls at the rendered listbox id', async () => {
    const user = userEvent.setup();
    render(<DropdownSelect {...defaultProps()} />);
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);
    const listbox = screen.getByRole('listbox');
    const listboxId = listbox.getAttribute('id');
    expect(listboxId).toBeTruthy();
    expect(combobox).toHaveAttribute('aria-controls', listboxId);
  });

  it('does not open the menu on programmatic focus (e.g. parent autofocus)', () => {
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1' };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    input.focus();
    expect(input).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('does not open the menu when the input is reached via keyboard tab', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1' };
    render(
      <>
        <button type="button">Before</button>
        <DropdownSelect {...props} />
      </>,
    );
    await user.tab();
    await user.tab();
    const input = screen.getByRole<HTMLInputElement>('combobox');
    expect(input).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('forwards the id and description a form wrapper injects onto the input, so the label and hint reach it', () => {
    render(
      <DropdownSelect
        {...defaultProps()}
        id="event-time-zone"
        aria-describedby="event-time-zone-hint"
        aria-invalid
      />,
    );

    const input = screen.getByRole<HTMLInputElement>('combobox');

    expect(input).toHaveAttribute('id', 'event-time-zone');
    expect(input).toHaveAttribute('aria-describedby', 'event-time-zone-hint');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('closes on Escape from the search field and keeps the typed query from lingering', async () => {
    const user = userEvent.setup();
    render(
      <DropdownSelect
        noResultsText="No results"
        options={FIVE_OPTIONS}
        selectedVal="opt-1"
        handleChange={vi.fn()}
      />,
    );
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    await user.type(input, 'Gam');
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
  });

  it('closes on Escape from an option and hands the focus back to the field', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(
      <DropdownSelect
        {...defaultProps()}
        handleChange={handleChange}
      />,
    );
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    screen.getByRole('option', { name: 'Option B' }).focus();
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveFocus();
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('keeps the Escape that cancels an IME composition from closing the dialog around the open select', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Dialog
        open
        onOpenChange={onOpenChange}
      >
        <DialogContent closeLabel="Close">
          <DialogTitle>Plan</DialogTitle>
          <DialogDescription>Plan</DialogDescription>
          <DropdownSelect
            {...defaultProps()}
            options={FIVE_OPTIONS}
          />
        </DialogContent>
      </Dialog>,
    );
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);
    await user.keyboard('a');

    fireEvent.keyDown(combobox, { key: 'Escape', isComposing: true });

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(combobox).toHaveValue('a');
  });

  it('closes only its open menu on Escape inside a dialog, and leaves the next Escape to the dialog', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Dialog
        open
        onOpenChange={onOpenChange}
      >
        <DialogContent closeLabel="Close">
          <DialogTitle>Plan</DialogTitle>
          <DialogDescription>Plan</DialogDescription>
          <DropdownSelect {...defaultProps()} />
        </DialogContent>
      </Dialog>,
    );
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('closes its own list once the focus moves to a menu next to it, and leaves that menu its Escape', async () => {
    const user = userEvent.setup();
    render(
      <>
        <DropdownSelect {...defaultProps()} />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button">Plan actions</button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Rename</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </>,
    );
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    screen.getByRole('button', { name: 'Plan actions' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.queryByRole('listbox', { hidden: true })).not.toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.queryByRole('listbox', { hidden: true })).not.toBeInTheDocument();
    expect(input).not.toHaveFocus();
  });

  it('closes the list on Escape without taking the focus when the focus sits outside the field and the list', async () => {
    const user = userEvent.setup();
    render(<DropdownSelect {...defaultProps()} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    act(() => input.blur());
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).not.toHaveFocus();
  });

  it('lets an Escape pass through while the menu is closed, so a surrounding dialog can still close', () => {
    const onParentKeyDown = vi.fn();
    render(
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions
      <div onKeyDown={onParentKeyDown}>
        <DropdownSelect {...defaultProps()} />
      </div>,
    );
    const input = screen.getByRole<HTMLInputElement>('combobox');

    fireEvent.keyDown(input, { key: 'Escape' });

    expect(onParentKeyDown).toHaveBeenCalledTimes(1);
  });

  it('generates a unique listbox id per instance', () => {
    render(
      <>
        <DropdownSelect {...defaultProps()} />
        <DropdownSelect {...defaultProps()} />
      </>,
    );
    const [firstCombobox, secondCombobox] = screen.getAllByRole('combobox');
    const firstId = firstCombobox.getAttribute('aria-controls');
    const secondId = secondCombobox.getAttribute('aria-controls');
    expect(firstId).toBeTruthy();
    expect(secondId).toBeTruthy();
    expect(firstId).not.toBe(secondId);
  });

  it('closes only the option list on Escape and keeps the event from reaching a surrounding dialog', async () => {
    const user = userEvent.setup();
    render(<DropdownSelect {...defaultProps()} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onDocumentEscape).not.toHaveBeenCalled();
  });

  it('lets Escape through once the option list is closed', async () => {
    const user = userEvent.setup();
    render(<DropdownSelect {...defaultProps()} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    await user.keyboard('{Escape}');
    await user.keyboard('{Escape}');

    expect(onDocumentEscape).toHaveBeenCalledTimes(1);
  });

  it('restores the selected option in the trigger when Escape abandons a typed search filter', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1' };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    await user.type(input, 'Gam');
    expect(input.value).toBe('Gam');

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input.value).toBe('');
    expect(input.placeholder).toBe('Alpha');
  });

  it('restores the selected option in the trigger when a click outside abandons a typed search filter', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1' };
    render(
      <div>
        <button type="button">Outside</button>
        <DropdownSelect {...props} />
      </div>,
    );
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    await user.type(input, 'Gam');
    await user.click(screen.getByText('Outside'));

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input.value).toBe('');
    expect(input.placeholder).toBe('Alpha');
  });

  it('keeps the search filter out of the way of the next selection made after an abandoned one', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1', handleChange };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    await user.type(input, 'Gam');
    await user.keyboard('{Escape}');

    expect(input.value).toBe('');

    await user.click(input);

    expect(within(screen.getByRole('listbox')).getAllByRole('option')).toHaveLength(FIVE_OPTIONS.length);
    await user.click(screen.getByText('Delta'));
    expect(handleChange).toHaveBeenCalledWith('opt-4');
  });

  it('reopens the option list when the still-focused search filter is typed into after Escape', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1' };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveFocus();

    await user.keyboard('Gam');

    expect(input.value).toBe('Gam');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
    const filtered = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(filtered).toHaveLength(1);
    expect(filtered[0]).toHaveTextContent('Gamma');
  });

  it('closes its option list when focus moves on to another dropdown', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1' };
    render(
      <>
        <DropdownSelect
          {...props}
          ariaLabel="First"
        />
        <DropdownSelect
          {...props}
          ariaLabel="Second"
        />
      </>,
    );
    const firstInput = screen.getByRole('combobox', { name: 'First' });
    const [firstCombobox] = screen.getAllByRole('combobox');

    await user.click(firstInput);
    await user.type(firstInput, 'Gam');
    await user.tab();

    expect(screen.getByRole('combobox', { name: 'Second' })).toHaveFocus();
    expect(firstCombobox).toHaveAttribute('aria-expanded', 'false');
    expect(firstInput).toHaveValue('');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('keeps the option list open when a click lands on a non-focusable part of it', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1', noResultsText: 'No results' };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    await user.type(input, 'zzz');

    await user.click(screen.getByText('No results'));

    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveValue('zzz');
  });

  it('keeps the option list open when focus moves from an option back to the search filter', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1', enablePortalUsage: false };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    await user.tab();

    expect(within(screen.getByRole('listbox')).getAllByRole('option')[0]).toHaveFocus();

    await user.tab({ shift: true });

    expect(input).toHaveFocus();
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('keeps a typed search filter when the field is clicked while the option list is open', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1' };
    render(<DropdownSelect {...props} />);
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    await user.type(input, 'Gam');
    await user.click(input);

    expect(input).toHaveValue('Gam');
    const filtered = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(filtered).toHaveLength(1);
    expect(filtered[0]).toHaveTextContent('Gamma');
  });

  it('closes the option list of the dropdown being typed into on the first Escape', async () => {
    const user = userEvent.setup();
    const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-1' };
    render(
      <>
        <DropdownSelect
          {...props}
          ariaLabel="First"
        />
        <DropdownSelect
          {...props}
          ariaLabel="Second"
        />
      </>,
    );
    const [, secondCombobox] = screen.getAllByRole('combobox');

    await user.click(screen.getByRole('combobox', { name: 'First' }));
    await user.keyboard('Gam');
    await user.tab();
    await user.keyboard('Gam');

    expect(screen.getByRole('combobox', { name: 'Second' })).toHaveFocus();

    expect(screen.getAllByRole('listbox')).toHaveLength(1);

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(secondCombobox).toHaveAttribute('aria-expanded', 'false');
    expect(onDocumentEscape.mock.calls.some(([event]) => event.key === 'Escape')).toBe(false);
  });

  it('keeps the surrounding dialog open on the first Escape and closes it on the second', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Dialog
        open
        onOpenChange={onOpenChange}
      >
        <DialogContent closeLabel="Close">
          <DialogTitle>Command</DialogTitle>
          <input
            type="text"
            aria-label="Comment"
          />
          <DropdownSelect {...defaultProps()} />
        </DialogContent>
      </Dialog>,
    );
    const comment = screen.getByLabelText('Comment');
    await user.type(comment, 'do not lose me');
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.click(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Comment')).toHaveValue('do not lose me');

    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('limits the option list to three and a half option rows', async () => {
    const user = userEvent.setup();
    render(<DropdownSelect {...defaultProps()} />);
    await user.click(screen.getByRole<HTMLInputElement>('combobox'));
    expect(screen.getByRole('listbox')).toHaveStyle({ maxHeight: '134.75px' });
  });

  it('lets maxMenuHeight override the default option list height', async () => {
    const user = userEvent.setup();
    render(
      <DropdownSelect
        {...defaultProps()}
        maxMenuHeight={200}
      />,
    );
    await user.click(screen.getByRole<HTMLInputElement>('combobox'));
    expect(screen.getByRole('listbox')).toHaveStyle({ maxHeight: '200px' });
  });

  it('names the combobox with ariaLabel', () => {
    render(
      <DropdownSelect
        {...defaultProps()}
        ariaLabel="School"
      />,
    );

    expect(screen.getByRole('combobox', { name: 'School' })).toBeInTheDocument();
  });

  describe('keyboard', () => {
    const focusInput = () => {
      const input = screen.getByRole<HTMLInputElement>('combobox');
      act(() => input.focus());
      return input;
    };

    it.each(['{Enter}', ' ', '{ArrowDown}'])('opens a list without search on %s', async (key) => {
      const user = userEvent.setup();
      render(<DropdownSelect {...defaultProps()} />);
      focusInput();

      await user.keyboard(key);

      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });

    const activeOptionOf = (input: HTMLInputElement) => input.getAttribute('aria-activedescendant');

    it('moves through the open list with ArrowDown and ArrowUp while the focus stays in the field', async () => {
      const user = userEvent.setup();
      render(
        <DropdownSelect
          {...defaultProps()}
          selectedVal=""
        />,
      );
      const input = focusInput();

      await user.keyboard('{Enter}');
      await user.keyboard('{ArrowDown}');
      expect(activeOptionOf(input)).toBe(screen.getByRole('option', { name: 'Option A' }).id);

      await user.keyboard('{ArrowDown}');
      expect(activeOptionOf(input)).toBe(screen.getByRole('option', { name: 'Option B' }).id);

      await user.keyboard('{ArrowUp}');
      expect(activeOptionOf(input)).toBe(screen.getByRole('option', { name: 'Option A' }).id);

      await user.keyboard('{ArrowUp}');
      expect(activeOptionOf(input)).toBe(screen.getByRole('option', { name: 'Option A' }).id);
      expect(input).toHaveFocus();
    });

    it('skips a disabled option on the way down', async () => {
      const user = userEvent.setup();
      render(
        <DropdownSelect
          {...defaultProps()}
          options={[TWO_OPTIONS[0], { id: 'opt-0', name: 'Locked', disabled: true }, TWO_OPTIONS[1]]}
        />,
      );
      const input = focusInput();

      await user.keyboard('{ArrowDown}');
      await user.keyboard('{ArrowDown}');

      expect(activeOptionOf(input)).toBe(screen.getByRole('option', { name: 'Option B' }).id);
    });

    it('selects the option reached by keyboard with Enter', async () => {
      const user = userEvent.setup();
      const props = defaultProps();
      render(<DropdownSelect {...props} />);
      focusInput();

      await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');

      expect(props.handleChange).toHaveBeenCalledWith('opt-2');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('gives the focus back to the field after a keyboard selection', async () => {
      const user = userEvent.setup();
      render(<DropdownSelect {...defaultProps()} />);
      const input = focusInput();

      await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(input).toHaveFocus();
    });

    it('types Space into a search field instead of taking it as a key that opens the list', async () => {
      const user = userEvent.setup();
      render(
        <DropdownSelect
          {...defaultProps()}
          options={FIVE_OPTIONS}
        />,
      );
      const input = focusInput();

      await user.keyboard('Al ');

      expect(input).toHaveValue('Al ');
    });

    it('moves from the search field into the filtered list with ArrowDown', async () => {
      const user = userEvent.setup();
      render(
        <DropdownSelect
          {...defaultProps()}
          options={FIVE_OPTIONS}
        />,
      );
      const input = focusInput();

      await user.keyboard('Gam');
      await user.keyboard('{ArrowDown}');

      expect(activeOptionOf(input)).toBe(screen.getByRole('option', { name: 'Gamma' }).id);
      expect(input).toHaveFocus();
    });

    it.each([
      ['isComposing', { isComposing: true }],
      ['the IME key code', { keyCode: 229 }],
    ])('leaves ArrowDown to an IME composition flagged by %s', async (_flag, composition) => {
      const user = userEvent.setup();
      render(
        <DropdownSelect
          {...defaultProps()}
          options={FIVE_OPTIONS}
        />,
      );
      const input = focusInput();
      await user.keyboard('Gam');

      const keyDown = fireEvent.keyDown(input, { key: 'ArrowDown', ...composition });

      expect(keyDown).toBe(true);
      expect(input).toHaveFocus();
      expect(input).not.toHaveAttribute('aria-activedescendant');
    });

    it('does not open a closed list on an ArrowDown that belongs to an IME composition', () => {
      render(
        <DropdownSelect
          {...defaultProps()}
          options={FIVE_OPTIONS}
        />,
      );
      const input = focusInput();

      fireEvent.keyDown(input, { key: 'ArrowDown', isComposing: true });

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('selects by keyboard inside a modal dialog that traps the focus', async () => {
      const user = userEvent.setup();
      const props = defaultProps();
      render(
        <Dialog open>
          <DialogContent closeLabel="Close">
            <DialogTitle>Plan</DialogTitle>
            <DialogDescription>Plan</DialogDescription>
            <DropdownSelect {...props} />
          </DialogContent>
        </Dialog>,
      );
      const input = screen.getByRole<HTMLInputElement>('combobox');
      act(() => input.focus());

      await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
      expect(input).toHaveFocus();
      expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Option B' }).id);

      await user.keyboard('{Enter}');

      expect(props.handleChange).toHaveBeenCalledWith('opt-2');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(input).toHaveFocus();
    });

    it('selects the active option with Space in a list without search', async () => {
      const user = userEvent.setup();
      const props = defaultProps();
      render(<DropdownSelect {...props} />);
      focusInput();

      await user.keyboard('{ArrowDown}{ArrowDown} ');

      expect(props.handleChange).toHaveBeenCalledWith('opt-2');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('does not submit the surrounding form when Enter selects the active option', async () => {
      const user = userEvent.setup();
      const submitForm = vi.fn((event: React.FormEvent) => event.preventDefault());
      const props = defaultProps();
      render(
        <form onSubmit={submitForm}>
          <DropdownSelect {...props} />
          <button type="submit">Save</button>
        </form>,
      );
      focusInput();

      await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');

      expect(props.handleChange).toHaveBeenCalledWith('opt-2');
      expect(submitForm).not.toHaveBeenCalled();
    });

    it('drops the active option once the search text changes', async () => {
      const user = userEvent.setup();
      render(
        <DropdownSelect
          {...defaultProps()}
          options={FIVE_OPTIONS}
        />,
      );
      const input = focusInput();

      await user.keyboard('Gam{ArrowDown}');
      expect(activeOptionOf(input)).not.toBeNull();

      await user.keyboard('m');

      expect(activeOptionOf(input)).toBeNull();
    });

    it('moves between options from a row reached by Tab and marks only the focused row as active', async () => {
      const user = userEvent.setup();
      const props = { ...defaultProps(), options: FIVE_OPTIONS, enablePortalUsage: false, enableSearch: false };
      render(<DropdownSelect {...props} />);
      const input = focusInput();

      await user.keyboard('{ArrowDown}{ArrowDown}');
      await user.tab();
      const rows = within(screen.getByRole('listbox')).getAllByRole('option');
      expect(rows[0]).toHaveFocus();
      expect(activeOptionOf(input)).toBe(rows[0].id);

      await user.keyboard('{ArrowDown}');
      expect(rows[1]).toHaveFocus();
      expect(activeOptionOf(input)).toBe(rows[1].id);

      await user.keyboard('{Enter}');

      expect(props.handleChange).toHaveBeenCalledWith('opt-2');
      expect(input).toHaveFocus();
    });

    it('drops the active option when ArrowUp leaves the first row reached by Tab for the field', async () => {
      const user = userEvent.setup();
      const props = { ...defaultProps(), options: FIVE_OPTIONS, enablePortalUsage: false, enableSearch: false };
      render(<DropdownSelect {...props} />);
      const input = focusInput();

      await user.keyboard('{ArrowDown}');
      await user.tab();
      const rows = within(screen.getByRole('listbox')).getAllByRole('option');
      expect(rows[0]).toHaveFocus();

      await user.keyboard('{ArrowUp}');
      expect(input).toHaveFocus();
      expect(activeOptionOf(input)).toBeNull();

      await user.keyboard('{Enter}');
      expect(props.handleChange).not.toHaveBeenCalled();
    });

    it('does not submit the surrounding form when Enter opens the list', async () => {
      const user = userEvent.setup();
      const submitForm = vi.fn((event: React.FormEvent) => event.preventDefault());
      render(
        <form onSubmit={submitForm}>
          <DropdownSelect {...defaultProps()} />
          <button type="submit">Save</button>
        </form>,
      );
      focusInput();

      await user.keyboard('{Enter}');

      expect(screen.getByRole('listbox')).toBeInTheDocument();
      expect(submitForm).not.toHaveBeenCalled();
    });

    it('does not open the list when disabled', async () => {
      const user = userEvent.setup();
      render(
        <DropdownSelect
          {...defaultProps()}
          disabled
        />,
      );
      const input = screen.getByRole<HTMLInputElement>('combobox');
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      await user.keyboard('{Enter}');

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('pressing Escape', () => {
    const renderInDialog = (onOpenChange: (open: boolean) => void) =>
      render(
        <Dialog
          open
          onOpenChange={onOpenChange}
        >
          <DialogContent closeLabel="Close">
            <DialogTitle>Title</DialogTitle>
            <DialogDescription>Description</DialogDescription>
            <DropdownSelect {...defaultProps()} />
          </DialogContent>
        </Dialog>,
      );

    it('closes the open menu', async () => {
      const user = userEvent.setup();
      render(<DropdownSelect {...defaultProps()} />);
      await user.click(screen.getByRole<HTMLInputElement>('combobox'));

      await user.keyboard('{Escape}');

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('closes only the open menu, not the dialog around it', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      renderInDialog(onOpenChange);
      await user.click(screen.getByRole<HTMLInputElement>('combobox'));

      await user.keyboard('{Escape}');

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it('leaves Escape to the dialog while the menu is closed', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      renderInDialog(onOpenChange);
      await user.click(screen.getByRole<HTMLInputElement>('combobox'));
      await user.keyboard('{Escape}');

      await user.keyboard('{Escape}');

      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe('opening and choosing with the keyboard', () => {
    const onUncaughtError = vi.fn();

    beforeEach(() => window.addEventListener('error', onUncaughtError));

    afterEach(() => {
      window.removeEventListener('error', onUncaughtError);
      expect(onUncaughtError).not.toHaveBeenCalled();
    });

    const focusInput = () => {
      const input = screen.getByRole<HTMLInputElement>('combobox');
      act(() => input.focus());
      return input;
    };

    it.each([
      ['read-only', TWO_OPTIONS],
      ['searchable', FIVE_OPTIONS],
    ])('shows a focus ring on a closed %s select reached with Tab', async (_kind, options) => {
      const user = userEvent.setup();
      render(
        <DropdownSelect
          {...defaultProps()}
          options={options}
        />,
      );

      await user.tab();

      const input = screen.getByRole('combobox');
      expect(input).toHaveFocus();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(input).toHaveClass('focus-visible:ring-1', 'focus-visible:ring-ring');
    });

    it.each(['{Enter}', ' ', '{ArrowDown}', '{ArrowUp}'])('opens a read-only select with %j', async (key) => {
      const user = userEvent.setup();
      render(<DropdownSelect {...defaultProps()} />);
      const input = focusInput();

      await user.keyboard(key);

      expect(screen.getByRole('listbox')).toBeInTheDocument();
      expect(input).toHaveFocus();
    });

    it('opens a searchable select with ArrowDown', async () => {
      const user = userEvent.setup();
      render(
        <DropdownSelect
          {...defaultProps()}
          options={FIVE_OPTIONS}
        />,
      );
      focusInput();

      await user.keyboard('{ArrowDown}');

      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });

    it('marks the selected option on opening and picks the neighbour the arrow key reaches', async () => {
      const user = userEvent.setup();
      const props = { ...defaultProps(), options: FIVE_OPTIONS.slice(0, 3), selectedVal: 'opt-2' };
      render(<DropdownSelect {...props} />);
      const input = focusInput();

      await user.keyboard('{Enter}');
      expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Beta' }).id);

      await user.keyboard('{ArrowDown}');
      expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Gamma' }).id);
      expect(screen.getByRole('option', { name: 'Gamma' })).toHaveClass('ring-ring');

      await user.keyboard('{Enter}');
      expect(props.handleChange).toHaveBeenCalledTimes(1);
      expect(props.handleChange).toHaveBeenCalledWith('opt-3');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(input).toHaveFocus();
    });

    it.each([
      ['{ArrowDown}', 'nothing is selected', ''],
      ['{ArrowUp}', 'nothing is selected', ''],
      ['{ArrowDown}', 'the selected value is no option', 'gone'],
      ['{ArrowDown}', 'the selected option is disabled', 'opt-1'],
    ])(
      'marks no option on opening with %s when %s, and the next arrow reaches the first enabled one',
      async (key, _case, selectedVal) => {
        const user = userEvent.setup();
        const props = {
          ...defaultProps(),
          options: [{ id: 'opt-1', name: 'Option A', disabled: true }, ...FIVE_OPTIONS.slice(1, 3)],
          selectedVal,
        };
        render(<DropdownSelect {...props} />);
        const input = focusInput();

        await user.keyboard(key);
        expect(input).not.toHaveAttribute('aria-activedescendant');

        await user.keyboard('{ArrowDown}');
        expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Beta' }).id);

        await user.keyboard('{Enter}');
        expect(props.handleChange).toHaveBeenCalledWith('opt-2');
      },
    );

    it.each(['{Enter}', ' '])('marks no option on opening with %j while nothing is selected', async (key) => {
      const user = userEvent.setup();
      const props = { ...defaultProps(), selectedVal: '' };
      render(<DropdownSelect {...props} />);
      const input = focusInput();

      await user.keyboard(key);
      expect(input).not.toHaveAttribute('aria-activedescendant');

      await user.keyboard(key);
      expect(props.handleChange).not.toHaveBeenCalled();
    });

    it('marks the selected option on opening with ArrowDown, without moving past it', async () => {
      const user = userEvent.setup();
      const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-2' };
      render(<DropdownSelect {...props} />);
      const input = focusInput();

      await user.keyboard('{ArrowDown}');
      expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Beta' }).id);

      await user.keyboard('{Enter}');
      expect(props.handleChange).not.toHaveBeenCalled();
    });

    it('opens, walks and picks inside a modal dialog, whose focus trap keeps the focus in the field', async () => {
      const user = userEvent.setup();
      const props = defaultProps();
      render(
        <Dialog open>
          <DialogContent closeLabel="Close">
            <DialogTitle>Event</DialogTitle>
            <DialogDescription>Event</DialogDescription>
            <DropdownSelect {...props} />
          </DialogContent>
        </Dialog>,
      );
      const input = focusInput();

      await user.keyboard(' {ArrowDown} ');

      expect(props.handleChange).toHaveBeenCalledWith('opt-2');
      expect(input).toHaveFocus();
    });

    it('skips a disabled option', async () => {
      const user = userEvent.setup();
      const props = {
        ...defaultProps(),
        options: [
          { id: 'opt-1', name: 'Option A' },
          { id: 'opt-2', name: 'Option B', disabled: true },
          { id: 'opt-3', name: 'Option C' },
        ],
      };
      render(<DropdownSelect {...props} />);
      focusInput();

      await user.keyboard('{Enter}{ArrowDown}{Enter}');

      expect(props.handleChange).toHaveBeenCalledWith('opt-3');
    });

    it('closes on a second Enter without choosing again or submitting the form around it', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
      const props = defaultProps();
      render(
        <form onSubmit={onSubmit}>
          <DropdownSelect {...props} />
        </form>,
      );
      focusInput();

      await user.keyboard('{Enter}');
      expect(screen.getByRole('listbox')).toBeInTheDocument();

      await user.keyboard('{Enter}');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(props.handleChange).not.toHaveBeenCalled();
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('starts at the first hit of a search', async () => {
      const user = userEvent.setup();
      const props = { ...defaultProps(), options: FIVE_OPTIONS, selectedVal: 'opt-3' };
      render(<DropdownSelect {...props} />);
      focusInput();

      await user.keyboard('a{ArrowDown}{Enter}');

      expect(props.handleChange).toHaveBeenCalledWith('opt-1');
    });

    it('keeps a space typed into a searchable select', async () => {
      const user = userEvent.setup();
      render(
        <DropdownSelect
          {...defaultProps()}
          options={FIVE_OPTIONS}
        />,
      );
      const input = focusInput();

      await user.keyboard('a b');

      expect(input).toHaveValue('a b');
    });

    it.each([
      ['while composing', { isComposing: true }],
      ['with the IME key code', { keyCode: 229 }],
    ])('leaves the Enter that commits an IME composition to the search field %s', async (_case, composition) => {
      const user = userEvent.setup();
      render(
        <DropdownSelect
          {...defaultProps()}
          options={FIVE_OPTIONS}
        />,
      );
      const input = focusInput();
      await user.keyboard('a');

      expect(fireEvent.keyDown(input, { key: 'Enter', ...composition })).toBe(true);
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });

    it.each([
      ['up to the neighbour above', 'opt-2', '{ArrowUp}', 'opt-1'],
      ['down no further than the last option', 'opt-2', '{ArrowDown}{ArrowDown}{ArrowDown}', 'opt-3'],
      ['up no further than the first option', 'opt-2', '{ArrowUp}{ArrowUp}{ArrowUp}', 'opt-1'],
    ])('walks %s', async (_case, selectedVal, arrows, expectedId) => {
      const user = userEvent.setup();
      const props = { ...defaultProps(), options: FIVE_OPTIONS.slice(0, 3), selectedVal };
      render(<DropdownSelect {...props} />);
      focusInput();

      await user.keyboard(`{Enter}${arrows}{Enter}`);

      expect(props.handleChange).toHaveBeenCalledWith(expectedId);
    });

    it('chooses nothing with an arrow key while a search has no hit', async () => {
      const user = userEvent.setup();
      const props = { ...defaultProps(), options: FIVE_OPTIONS };
      render(<DropdownSelect {...props} />);
      focusInput();

      await user.keyboard('zzz{ArrowDown}');

      expect(screen.getByText('No results')).toBeInTheDocument();
      expect(props.handleChange).not.toHaveBeenCalled();
    });

    it('forgets the marked option once the search changes', async () => {
      const user = userEvent.setup();
      const props = { ...defaultProps(), options: FIVE_OPTIONS };
      render(<DropdownSelect {...props} />);
      focusInput();

      await user.keyboard('{ArrowDown}{ArrowDown}a{Enter}');

      expect(props.handleChange).not.toHaveBeenCalled();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it.each(['{ArrowLeft}', '{ArrowRight}', '{Home}', '{End}', 'a click'])(
      'unmarks the hit once %s brings the caret back into the search text, so Enter does not pick it',
      async (wayBack) => {
        const user = userEvent.setup();
        const props = { ...defaultProps(), options: FIVE_OPTIONS };
        render(<DropdownSelect {...props} />);
        const input = focusInput();
        await user.keyboard('a{ArrowDown}');
        expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Alpha' }).id);

        if (wayBack === 'a click') await user.click(input);
        else await user.keyboard(wayBack);

        expect(screen.getByRole('listbox')).toBeInTheDocument();
        expect(input).toHaveValue('a');
        expect(input).not.toHaveAttribute('aria-activedescendant');

        await user.keyboard('{Enter}');
        expect(props.handleChange).not.toHaveBeenCalled();
      },
    );

    it('walks on from the first hit after the caret went back into the search text', async () => {
      const user = userEvent.setup();
      const props = { ...defaultProps(), options: FIVE_OPTIONS };
      render(<DropdownSelect {...props} />);
      focusInput();

      await user.keyboard('a{ArrowDown}{ArrowDown}{ArrowLeft}{ArrowDown}{Enter}');

      expect(props.handleChange).toHaveBeenCalledWith('opt-1');
    });

    it.each(['{ArrowLeft}', '{ArrowRight}', '{Home}', '{End}', 'a click'])(
      'keeps the marked option of a select without a search on %s',
      async (key) => {
        const user = userEvent.setup();
        const props = defaultProps();
        render(<DropdownSelect {...props} />);
        const input = focusInput();
        await user.keyboard('{Enter}{ArrowDown}');

        if (key === 'a click') await user.click(input);
        else await user.keyboard(key);
        await user.keyboard('{Enter}');

        expect(props.handleChange).toHaveBeenCalledWith('opt-2');
      },
    );

    it('forgets an abandoned walk when it opens again', async () => {
      const user = userEvent.setup();
      const props = defaultProps();
      render(<DropdownSelect {...props} />);
      focusInput();

      await user.keyboard('{Enter}{ArrowDown}{Escape}{Enter}{Enter}');

      expect(props.handleChange).not.toHaveBeenCalled();
    });

    const openAndFocusOption = async (user: ReturnType<typeof userEvent.setup>, name: string) => {
      const input = focusInput();
      await user.keyboard('{Enter}');
      act(() => screen.getByRole('option', { name }).focus());
      return input;
    };

    it('returns the focus to the field after Enter picked a focused option', async () => {
      const user = userEvent.setup();
      const props = defaultProps();
      render(<DropdownSelect {...props} />);
      const input = await openAndFocusOption(user, 'Option B');

      await user.keyboard('{Enter}');

      expect(props.handleChange).toHaveBeenCalledWith('opt-2');
      expect(input).toHaveFocus();
    });

    it('walks an inline list option by option with Tab, and closes it once the focus leaves', async () => {
      const user = userEvent.setup();
      const props = { ...defaultProps(), options: FIVE_OPTIONS.slice(0, 3) };
      render(
        <>
          <DropdownSelect
            {...props}
            enablePortalUsage={false}
          />
          <button type="button">Next field</button>
        </>,
      );
      const input = focusInput();
      await user.keyboard('{Enter}{ArrowDown}');
      expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Beta' }).id);

      for (const name of ['Alpha', 'Beta', 'Gamma']) {
        await user.tab();
        expect(screen.getByRole('option', { name })).toHaveFocus();
        expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name }).id);
      }

      await user.tab();
      expect(screen.getByRole('button', { name: 'Next field' })).toHaveFocus();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(props.handleChange).not.toHaveBeenCalled();
    });

    it('passes over a disabled option with Tab while no option of an inline list is marked', async () => {
      const user = userEvent.setup();
      const options = [{ ...TWO_OPTIONS[0], disabled: true }, TWO_OPTIONS[1]];
      render(
        <DropdownSelect
          {...defaultProps()}
          options={options}
          selectedVal=""
          enablePortalUsage={false}
        />,
      );
      await user.click(screen.getByRole('combobox'));

      await user.tab();

      expect(screen.getByRole('option', { name: 'Option B' })).toHaveFocus();
    });

    it('scrolls the marked option into view', async () => {
      const user = userEvent.setup();
      const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView');
      render(<DropdownSelect {...defaultProps()} />);
      focusInput();

      await user.keyboard('{Enter}{ArrowDown}');

      expect(scrollIntoView).toHaveBeenLastCalledWith({ block: 'nearest' });
      expect(scrollIntoView.mock.contexts.at(-1)).toBe(screen.getByRole('option', { name: 'Option B' }));
      scrollIntoView.mockRestore();
    });

    it('leaves Space and Enter of a closed search field to the field and the form', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
      render(
        <form onSubmit={onSubmit}>
          <DropdownSelect
            {...defaultProps()}
            options={FIVE_OPTIONS}
          />
        </form>,
      );
      const input = focusInput();

      await user.keyboard('{Enter}');
      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

      await user.keyboard(' ');
      expect(input).toHaveValue(' ');
    });

    it('stays closed while it is disabled', () => {
      render(
        <DropdownSelect
          {...defaultProps()}
          disabled
        />,
      );

      fireEvent.keyDown(screen.getByRole<HTMLInputElement>('combobox'), { key: 'Enter' });

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('focusing the trigger the way a dialog does, which selects its content', () => {
    const focusAndSelect = async (input: HTMLInputElement) => {
      act(() => {
        input.focus();
        input.select();
      });
      await act(async () => {
        await Promise.resolve();
      });
    };

    it('leaves no placeholder text selected on the read-only trigger', async () => {
      render(
        <DropdownSelect
          {...defaultProps()}
          selectedVal=""
          placeholder="Raum wählen"
        />,
      );
      const input = screen.getByRole<HTMLInputElement>('combobox');

      await focusAndSelect(input);

      expect(input).toHaveFocus();
      expect(input.value).toBe('Raum wählen');
      expect(input.selectionStart).toBe(input.selectionEnd);
    });

    it('leaves no selected label text selected on the read-only trigger', async () => {
      render(<DropdownSelect {...defaultProps()} />);
      const input = screen.getByRole<HTMLInputElement>('combobox');

      await focusAndSelect(input);

      expect(input.selectionStart).toBe(input.selectionEnd);
      expect(screen.queryByRole('listbox')).toBeNull();
    });

    it('keeps the selection of a searchable trigger, where it is the query being typed', () => {
      render(
        <DropdownSelect
          {...defaultProps()}
          options={FIVE_OPTIONS}
        />,
      );
      const input = screen.getByRole<HTMLInputElement>('combobox');
      fireEvent.change(input, { target: { value: 'Al' } });

      act(() => {
        input.focus();
        input.select();
      });

      expect(input.selectionStart).toBe(0);
      expect(input.selectionEnd).toBe(2);
    });
  });
});
