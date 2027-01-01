/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Button } from './Button';
import type { ButtonVariant } from './Button';

const firePointerDown = (element: Element, pointerType: string) => {
  const event = new MouseEvent('pointerdown', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  fireEvent(element, event);
};

describe('Button', () => {
  it('renders children correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button')).toHaveTextContent('Click me');
  });

  it('forwards ref to the button element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Ref test</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('spreads additional HTML attributes', () => {
    render(
      <Button
        data-testid="custom-btn"
        aria-label="custom"
      >
        Test
      </Button>,
    );
    expect(screen.getByTestId('custom-btn')).toBeInTheDocument();
    expect(screen.getByLabelText('custom')).toBeInTheDocument();
  });

  it('applies disabled state', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('renders a 32px square for size icon-sm', () => {
    render(
      <Button
        variant="btn-ghost"
        size="icon-sm"
        aria-label="Reply"
      >
        <svg />
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Reply' });

    expect(button.className).toContain('h-8');
    expect(button.className).toContain('w-8');
    expect(button.className).toContain('p-0');
  });

  it('is neither busy nor disabled and shows no spinner by default', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });

    expect(button).toBeEnabled();
    expect(button).not.toHaveAttribute('aria-busy');
    expect(button).not.toHaveAttribute('isLoading');
    expect(button.querySelector('[aria-hidden]')).toBeNull();
  });

  it('disables the button and shows a spinner before the kept label while loading', () => {
    const onClick = vi.fn();
    render(
      <Button
        isLoading
        onClick={onClick}
      >
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    fireEvent.click(button);

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(button).toHaveTextContent('Save');
    expect(onClick).not.toHaveBeenCalled();
  });

  it.each(['icon', 'icon-sm'] as const)('replaces the icon with the spinner on a %s button while loading', (size) => {
    render(
      <Button
        size={size}
        aria-label="Export"
        isLoading
      >
        <svg data-testid="export-icon" />
      </Button>,
    );

    expect(screen.queryByTestId('export-icon')).toBeNull();
    expect(screen.getByRole('button', { name: 'Export' }).firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('keeps an aria-busy the caller passes while not loading', () => {
    render(<Button aria-busy>Sync</Button>);

    expect(screen.getByRole('button', { name: 'Sync' })).toHaveAttribute('aria-busy', 'true');
  });

  it('ignores isLoading with asChild, since the child has to stay the only element', () => {
    render(
      <Button
        asChild
        isLoading
      >
        <a href="/test">Link button</a>
      </Button>,
    );
    const link = screen.getByRole('link');

    expect(link).not.toHaveAttribute('aria-busy');
    expect(link.querySelector('[aria-hidden]')).toBeNull();
  });

  it('does not synthesize a pen click while loading', () => {
    const onClick = vi.fn();
    render(
      <Button
        isLoading
        onClick={onClick}
      >
        Save
      </Button>,
    );

    firePointerDown(screen.getByRole('button', { name: 'Save' }), 'pen');

    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders as child element when asChild is true', () => {
    render(
      <Button asChild>
        <a href="/test">Link button</a>
      </Button>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveTextContent('Link button');
    expect(link).toHaveAttribute('href', '/test');
  });

  it('renders HexagonIcon for btn-hexagon variant', () => {
    render(
      <Button
        variant="btn-hexagon"
        hexagonIconAltText="hexagon"
      >
        Hex
      </Button>,
    );
    expect(screen.getByLabelText('hexagon')).toBeInTheDocument();
  });

  it('shows the spinner beside the label inside the hexagon while a hexagon button loads', () => {
    render(
      <Button
        variant="btn-hexagon"
        hexagonIconAltText="hexagon"
        isLoading
      >
        Hex
      </Button>,
    );
    const hexagonWrapper = screen.getByLabelText('hexagon').parentElement as HTMLElement;

    expect(screen.getByRole('button')).toBeDisabled();
    expect(hexagonWrapper.querySelector(':scope > span[aria-hidden="true"]')).not.toBeNull();
    expect(hexagonWrapper).toHaveTextContent('Hex');
  });

  it('does not render HexagonIcon for non-hexagon variants', () => {
    render(<Button variant="btn-collaboration">Normal</Button>);
    expect(screen.queryByLabelText('hexagon')).not.toBeInTheDocument();
  });

  it('gives btn-attention-outline the light danger colour in the dark theme', () => {
    render(<Button variant="btn-attention-outline">Decline</Button>);

    const classes = screen.getByRole('button').className.split(' ');
    expect(classes).toContain('dark:text-colorDangerLight');
    expect(classes).toContain('dark:border-colorDangerLight');
  });

  it('keeps the danger colour of btn-attention-outline inside an area forced to the light theme', () => {
    render(<Button variant="btn-attention-outline">Decline</Button>);

    const classes = screen.getByRole('button').className.split(' ');
    expect(classes).toContain('[.light_&]:text-colorDanger');
    expect(classes).toContain('[.light_&]:border-colorDanger');
  });

  it('draws btn-attention-outline as a danger-coloured frame instead of a filled danger button', () => {
    render(<Button variant="btn-attention-outline">Decline</Button>);
    const button = screen.getByRole('button');
    expect(button.className).toContain('border-colorDanger');
    expect(button.className).toContain('text-colorDanger');
    expect(button.className.split(' ')).toContain('hover:bg-muted-light');
    expect(button.className.split(' ')).not.toContain('bg-colorDanger');
    expect(button.className.split(' ')).not.toContain('text-primary-foreground');
  });

  it('applies btn-ghost variant with size none by default', () => {
    render(<Button variant="btn-ghost">Ghost</Button>);
    const button = screen.getByRole('button');
    expect(button.className).toContain('bg-transparent');
    expect(button.className).toContain('hover:bg-accent');
    expect(button.className).not.toContain('h-16');
  });

  it('allows overriding size on btn-ghost variant', () => {
    render(
      <Button
        variant="btn-ghost"
        size="lg"
      >
        Ghost Large
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button.className).toContain('bg-transparent');
    expect(button.className).toContain('h-10');
    expect(button.className).toContain('px-8');
  });

  it('applies btn-icon-tile variant chromeless with its own size by default', () => {
    render(<Button variant="btn-icon-tile">Tile</Button>);
    const button = screen.getByRole('button');
    expect(button.className).toContain('bg-transparent');
    expect(button.className).toContain('border-2');
    expect(button.className).toContain('hover:border-secondary');
    expect(button.className).not.toContain('h-16');
    expect(button.className).not.toContain('p-4');
  });

  it('shows the focus ring on keyboard focus of a btn-ghost button but none on mouse focus', () => {
    render(<Button variant="btn-ghost">Ghost</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('focus:ring-0');
    expect(button).not.toHaveClass('focus-visible:ring-0');
  });

  it('draws the btn-ghost focus ring in the foreground colour on a background-coloured offset, so it stays visible on brand gradients', () => {
    render(<Button variant="btn-ghost">Ghost</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass(
      'focus-visible:ring-2',
      'focus-visible:ring-foreground',
      'focus-visible:ring-offset-2',
      'focus-visible:ring-offset-background',
    );
    expect(button).not.toHaveClass('focus-visible:ring-ring');
  });

  it('draws the focus ring of a btn-window-control button inside it, so the window frame does not clip it', () => {
    render(<Button variant="btn-window-control">Control</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('focus-visible:ring-1', 'focus-visible:ring-ring', 'focus-visible:ring-inset');
    expect(button).not.toHaveClass('focus-visible:ring-0');
  });

  it('applies btn-window-control variant with its fixed toolbar size', () => {
    render(<Button variant="btn-window-control">Control</Button>);
    const button = screen.getByRole('button');
    expect(button.className).toContain('w-16');
    expect(button.className).toContain('rounded-none');
    expect(button.className).toContain('hover:bg-accent-light');
    expect(button.className).not.toContain('h-16');
  });

  it('renders as a button element by default', () => {
    render(<Button>Test</Button>);
    expect(screen.getByRole('button').tagName).toBe('BUTTON');
  });

  it('merges custom className with variant classes', () => {
    render(<Button className="my-custom-class">Styled</Button>);
    expect(screen.getByRole('button').className).toContain('my-custom-class');
  });

  it.each<ButtonVariant>([
    'btn-collaboration',
    'btn-organisation',
    'btn-infrastructure',
    'btn-security',
    'btn-outline',
    'btn-white',
    'btn-attention',
    'btn-small',
    'btn-table',
    'btn-ghost',
    'btn-window-control',
    'btn-icon-tile',
  ])('renders without errors for variant %s', (variant) => {
    render(<Button variant={variant}>Test</Button>);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('has displayName set to Button', () => {
    expect(Button.displayName).toBe('Button');
  });

  it('synthesizes a click on pen pointerdown (Radix overlay workaround)', () => {
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    });
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Tap</Button>);

    firePointerDown(screen.getByRole('button'), 'pen');

    expect(handleClick).toHaveBeenCalledTimes(1);
    rafSpy.mockRestore();
  });

  it('does not synthesize a click for mouse or touch pointerdown', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Tap</Button>);
    const button = screen.getByRole('button');

    firePointerDown(button, 'mouse');
    firePointerDown(button, 'touch');

    expect(handleClick).not.toHaveBeenCalled();
  });

  it('leaves a pen press uncancelled when the button doubles as a drag surface', () => {
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    });
    const handleClick = vi.fn();
    render(
      <Button
        keepsPenPressUncancelled
        onClick={handleClick}
      >
        Drag me
      </Button>,
    );

    const event = new MouseEvent('pointerdown', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'pointerType', { value: 'pen' });
    fireEvent(screen.getByRole('button'), event);

    expect(event.defaultPrevented).toBe(false);
    expect(handleClick).not.toHaveBeenCalled();
    rafSpy.mockRestore();
  });

  it('cancels the pen press by default, so the opt-out is what changes the behaviour', () => {
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    });
    render(<Button>Tap</Button>);

    const event = new MouseEvent('pointerdown', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'pointerType', { value: 'pen' });
    fireEvent(screen.getByRole('button'), event);

    expect(event.defaultPrevented).toBe(true);
    rafSpy.mockRestore();
  });

  it('still forwards a consumer-supplied onPointerDown handler when the pen press is kept', () => {
    const handlePointerDown = vi.fn();
    render(
      <Button
        keepsPenPressUncancelled
        onPointerDown={handlePointerDown}
      >
        Drag me
      </Button>,
    );

    firePointerDown(screen.getByRole('button'), 'pen');

    expect(handlePointerDown).toHaveBeenCalledTimes(1);
  });

  it('still forwards a consumer-supplied onPointerDown handler', () => {
    const handlePointerDown = vi.fn();
    render(<Button onPointerDown={handlePointerDown}>Tap</Button>);

    firePointerDown(screen.getByRole('button'), 'mouse');

    expect(handlePointerDown).toHaveBeenCalledTimes(1);
  });
});
