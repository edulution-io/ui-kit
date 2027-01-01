/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

/**
 * @vitest-environment jsdom
 */

import { act, renderHook } from '@testing-library/react';
import useTouchTooltip, { TOUCH_TOOLTIP_AUTO_CLOSE_MS } from './useTouchTooltip';

describe('useTouchTooltip', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens on a touch or pen press and closes after the auto-close delay', () => {
    const { result } = renderHook(() => useTouchTooltip());

    let opened = false;
    act(() => {
      opened = result.current.openOnTouch('touch');
    });

    expect(opened).toBe(true);
    expect(result.current.open).toBe(true);

    act(() => {
      vi.advanceTimersByTime(TOUCH_TOOLTIP_AUTO_CLOSE_MS - 1);
    });
    expect(result.current.open).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.open).toBe(false);
  });

  it('ignores a mouse press', () => {
    const { result } = renderHook(() => useTouchTooltip());

    let opened = true;
    act(() => {
      opened = result.current.openOnTouch('mouse');
    });

    expect(opened).toBe(false);
    expect(result.current.open).toBe(false);
  });

  it('restarts the delay on a second press', () => {
    const { result } = renderHook(() => useTouchTooltip());

    act(() => {
      result.current.openOnTouch('pen');
      vi.advanceTimersByTime(TOUCH_TOOLTIP_AUTO_CLOSE_MS - 100);
      result.current.openOnTouch('pen');
      vi.advanceTimersByTime(TOUCH_TOOLTIP_AUTO_CLOSE_MS - 100);
    });

    expect(result.current.open).toBe(true);
  });

  it('clears the pending close when unmounted', () => {
    const { result, unmount } = renderHook(() => useTouchTooltip());
    act(() => {
      result.current.openOnTouch('touch');
    });

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
