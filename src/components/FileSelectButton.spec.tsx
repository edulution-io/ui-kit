/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FileSelectButton from './FileSelectButton';

describe('FileSelectButton', () => {
  const defaultProps = {
    onChange: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('describes the file input with the given help text', () => {
    render(
      <>
        <p id="upload-help">Help</p>
        <FileSelectButton
          {...defaultProps}
          chooseText="Choose"
          aria-describedby="upload-help"
        />
      </>,
    );

    const input = screen.getByLabelText('Choose');
    expect(input).toHaveAttribute('aria-describedby', 'upload-help');
    expect(input).toHaveAccessibleDescription('Help');
  });

  it('shows a focus ring on the button when the hidden file input takes keyboard focus', () => {
    render(
      <FileSelectButton
        {...defaultProps}
        chooseText="Choose"
      />,
    );

    const input = screen.getByLabelText('Choose');
    const label = screen.getByText('Choose');
    expect(input).toHaveClass('peer');
    expect(input.nextElementSibling).toBe(label);
    expect(label).toHaveClass('peer-focus-visible:ring-1', 'peer-focus-visible:ring-ring');
  });

  it('sets no description without aria-describedby', () => {
    render(
      <FileSelectButton
        {...defaultProps}
        chooseText="Choose"
      />,
    );

    expect(screen.getByLabelText('Choose')).not.toHaveAttribute('aria-describedby');
  });

  it('renders the hidden file input', () => {
    render(<FileSelectButton {...defaultProps} />);
    const input = document.querySelector('input[type="file"]');
    expect(input).toBeInTheDocument();
    expect(input).toHaveClass('sr-only');
  });

  it('shows chooseText when hasSelection is false', () => {
    render(
      <FileSelectButton
        {...defaultProps}
        chooseText="Choose"
        changeText="Change"
        hasSelection={false}
      />,
    );
    expect(screen.getByText('Choose')).toBeInTheDocument();
  });

  it('shows changeText when hasSelection is true', () => {
    render(
      <FileSelectButton
        {...defaultProps}
        chooseText="Choose"
        changeText="Change"
        hasSelection
      />,
    );
    expect(screen.getByText('Change')).toBeInTheDocument();
  });

  it('applies default accept of image/*', () => {
    render(<FileSelectButton {...defaultProps} />);
    const input = document.querySelector('input[type="file"]');
    expect(input).toHaveAttribute('accept', 'image/*');
  });

  it('applies custom accept', () => {
    render(
      <FileSelectButton
        {...defaultProps}
        accept=".pdf"
      />,
    );
    const input = document.querySelector('input[type="file"]');
    expect(input).toHaveAttribute('accept', '.pdf');
  });

  it('supports multiple file selection', () => {
    render(
      <FileSelectButton
        {...defaultProps}
        multiple
      />,
    );
    const input = document.querySelector('input[type="file"]');
    expect(input).toHaveAttribute('multiple');
  });

  it('disables the input when disabled', () => {
    render(
      <FileSelectButton
        {...defaultProps}
        disabled
      />,
    );
    const input = document.querySelector('input[type="file"]');
    expect(input).toBeDisabled();
  });

  it('applies disabled styling to the label', () => {
    render(
      <FileSelectButton
        {...defaultProps}
        disabled
        chooseText="Choose"
      />,
    );
    const label = screen.getByText('Choose');
    expect(label.className).toContain('cursor-not-allowed');
    expect(label.className).toContain('opacity-50');
  });

  it('applies custom labelClassName', () => {
    render(
      <FileSelectButton
        {...defaultProps}
        labelClassName="extra-label"
        chooseText="Choose"
      />,
    );
    const label = screen.getByText('Choose');
    expect(label.className).toContain('extra-label');
  });

  it('calls onChange when a file is selected', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<FileSelectButton onChange={handleChange} />);

    const input = document.querySelector('input[type="file"]');
    const file = new File(['content'], 'test.png', { type: 'image/png' });
    await user.upload(input, file);
    expect(handleChange).toHaveBeenCalled();
  });

  it('links label to input via htmlFor with custom inputId', () => {
    render(
      <FileSelectButton
        {...defaultProps}
        inputId="custom-id"
        chooseText="Choose"
      />,
    );
    const input = document.querySelector('input[type="file"]');
    const label = screen.getByText('Choose');
    expect(input).toHaveAttribute('id', 'custom-id');
    expect(label).toHaveAttribute('for', 'custom-id');
  });

  it('generates a unique id when inputId is not provided', () => {
    render(<FileSelectButton {...defaultProps} />);
    const input = document.querySelector('input[type="file"]');
    expect(input?.id).toBeTruthy();
    expect(input?.id).toContain('file-select-');
  });

  it('forwards ref to the input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <FileSelectButton
        {...defaultProps}
        ref={ref}
      />,
    );
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.type).toBe('file');
  });
});
