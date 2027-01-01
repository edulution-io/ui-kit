/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { useEffect, useRef } from 'react';
import IME_COMPOSITION_KEY_CODE from '../constants/imeCompositionKeyCode';

const useEscapeCapture = (isActive: boolean, onEscape: () => void): void => {
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  useEffect(() => {
    if (!isActive) return undefined;

    const listener = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopImmediatePropagation();
      if (event.isComposing || event.keyCode === IME_COMPOSITION_KEY_CODE) return;
      event.preventDefault();
      onEscapeRef.current();
    };

    window.addEventListener('keydown', listener, { capture: true });
    return () => window.removeEventListener('keydown', listener, { capture: true });
  }, [isActive]);
};

export default useEscapeCapture;
