/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import type { ReactNode } from 'react';
import cn from '../utils/cn';

interface TextPreviewProps {
  content?: string;
  children?: ReactNode;
  className?: string;
  contentId?: string;
  scrollLabel?: string;
  'data-testid'?: string;
}

const TextPreview = ({
  content,
  children,
  className,
  contentId,
  scrollLabel,
  'data-testid': testId,
}: TextPreviewProps) => (
  <pre
    id={contentId}
    data-testid={testId}
    className={cn(
      'whitespace-pre-wrap break-words p-2 font-mono',
      scrollLabel && 'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
      className,
    )}
    {...(scrollLabel ? { role: 'region', 'aria-label': scrollLabel, tabIndex: 0 } : {})}
  >
    {children ?? content}
  </pre>
);

export default TextPreview;
export type { TextPreviewProps };
