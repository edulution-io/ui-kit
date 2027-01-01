/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import * as React from 'react';

import cn from '../utils/cn';

export type PaneHeaderRowProps = React.HTMLAttributes<HTMLDivElement>;

const PaneHeaderRow = React.forwardRef<HTMLDivElement, PaneHeaderRowProps>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex h-14 items-center justify-between border-b border-accent-light px-4', className)}
    {...props}
  />
));

PaneHeaderRow.displayName = 'PaneHeaderRow';

export default PaneHeaderRow;
