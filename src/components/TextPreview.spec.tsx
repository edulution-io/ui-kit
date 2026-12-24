/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { render, screen } from '@testing-library/react';
import TextPreview from './TextPreview';

describe('TextPreview', () => {
  it('renders content inside a pre element', () => {
    render(<TextPreview content="Hello world" />);
    const pre = screen.getByText('Hello world');
    expect(pre.tagName).toBe('PRE');
  });

  it('applies custom className', () => {
    const { container } = render(
      <TextPreview
        content="Test"
        className="custom-class"
      />,
    );
    const pre = container.querySelector('pre');
    expect(pre?.className).toContain('custom-class');
  });

  it('sets the id from contentId prop', () => {
    const { container } = render(
      <TextPreview
        content="Identified"
        contentId="preview-123"
      />,
    );
    const pre = container.querySelector('pre');
    expect(pre).toHaveAttribute('id', 'preview-123');
  });

  it('preserves whitespace in content', () => {
    const multiline = 'line1\n  line2\n    line3';
    const { container } = render(<TextPreview content={multiline} />);
    const pre = container.querySelector('pre');
    expect(pre?.textContent).toBe(multiline);
  });

  it('renders empty string without error', () => {
    const { container } = render(<TextPreview content="" />);
    const pre = container.querySelector('pre');
    expect(pre).toBeInTheDocument();
    expect(pre?.textContent).toBe('');
  });

  it('is a named region in the tab order when a scroll label is given', () => {
    render(
      <TextPreview
        content="boot log"
        scrollLabel="Boot log"
      />,
    );

    expect(screen.getByRole('region', { name: 'Boot log' })).toHaveAttribute('tabindex', '0');
  });

  it('stays out of the tab order without a scroll label', () => {
    const { container } = render(<TextPreview content="boot log" />);

    const pre = container.querySelector('pre');
    expect(pre).not.toHaveAttribute('tabindex');
    expect(pre).not.toHaveAttribute('role');
  });

  it('forwards data-testid onto the pre element', () => {
    render(
      <TextPreview
        content="boot log"
        data-testid="boot-log-content"
      />,
    );

    expect(screen.getByTestId('boot-log-content').tagName).toBe('PRE');
  });

  it('renders children in place of content inside the same pre element', () => {
    const { container } = render(
      <TextPreview className="custom-class">
        <span>farbig</span> rest
      </TextPreview>,
    );

    const pre = container.querySelector('pre');
    expect(pre?.querySelector('span')?.textContent).toBe('farbig');
    expect(pre?.textContent).toBe('farbig rest');
    expect(pre?.className).toContain('whitespace-pre-wrap');
    expect(pre?.className).toContain('custom-class');
  });

  it('renders no test id when none is given', () => {
    const { container } = render(<TextPreview content="boot log" />);

    expect(container.querySelector('pre')).not.toHaveAttribute('data-testid');
  });
});
