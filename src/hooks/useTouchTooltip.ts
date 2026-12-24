/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

const TOUCH_TOOLTIP_AUTO_CLOSE_MS = 1500;

const POINTER_TYPE_MOUSE = 'mouse';

const useTouchTooltip = () => {
  const [open, setOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    },
    [],
  );

  const openOnTouch = useCallback((pointerType: string): boolean => {
    if (pointerType === POINTER_TYPE_MOUSE) return false;
    setOpen(true);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setOpen(false), TOUCH_TOOLTIP_AUTO_CLOSE_MS);
    return true;
  }, []);

  return { open, setOpen, openOnTouch };
};

export { TOUCH_TOOLTIP_AUTO_CLOSE_MS };
export default useTouchTooltip;
