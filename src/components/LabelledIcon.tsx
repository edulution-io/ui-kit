/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import { FontAwesomeIcon, type FontAwesomeIconProps } from '@fortawesome/react-fontawesome';

type LabelledIconProps = Omit<FontAwesomeIconProps, 'title' | 'titleId' | 'aria-label' | 'aria-hidden'> & {
  label: string;
};

const LabelledIcon = ({ label, ...iconProps }: LabelledIconProps) => (
  <span
    role="img"
    aria-label={label}
    title={label}
    className="inline-flex"
  >
    <FontAwesomeIcon {...iconProps} />
  </span>
);

export default LabelledIcon;
