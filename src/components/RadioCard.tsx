/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import React, { forwardRef, useId } from 'react';
import cn from '../utils/cn';
import { RadioGroupItem } from './RadioGroup';
import type { RadioGroupItemProps } from './RadioGroup';

const RADIO_CARD_VARIANTS = {
  CARD: 'card',
  PLAIN: 'plain',
} as const;

const RADIO_CARD_LAYOUTS = {
  ROW: 'row',
  TILE: 'tile',
} as const;

const RADIO_CARD_RADIO_POSITIONS = {
  START: 'start',
  END: 'end',
} as const;

const DISABLED_CONTENT_CLASS_NAME = 'opacity-50';

type RadioCardVariant = (typeof RADIO_CARD_VARIANTS)[keyof typeof RADIO_CARD_VARIANTS];
type RadioCardLayout = (typeof RADIO_CARD_LAYOUTS)[keyof typeof RADIO_CARD_LAYOUTS];
type RadioCardRadioPosition = (typeof RADIO_CARD_RADIO_POSITIONS)[keyof typeof RADIO_CARD_RADIO_POSITIONS];

export interface RadioCardProps extends Omit<RadioGroupItemProps, 'children' | 'asChild'> {
  label: React.ReactNode;
  description?: React.ReactNode;
  visual?: React.ReactNode;
  trailing?: React.ReactNode;
  variant?: RadioCardVariant;
  layout?: RadioCardLayout;
  radioPosition?: RadioCardRadioPosition;
}

const RadioCard = forwardRef<HTMLButtonElement, RadioCardProps>(
  (
    {
      id,
      label,
      description,
      visual,
      trailing,
      variant = RADIO_CARD_VARIANTS.CARD,
      layout = RADIO_CARD_LAYOUTS.ROW,
      radioPosition = RADIO_CARD_RADIO_POSITIONS.START,
      className,
      disabled,
      'aria-describedby': callerDescribedBy,
      ...itemProps
    },
    ref,
  ) => {
    const generatedId = useId();
    const itemId = id ?? generatedId;
    const isTile = layout === RADIO_CARD_LAYOUTS.TILE;
    const labelId = `${generatedId}-label`;
    const hasDescription =
      description !== undefined && description !== null && description !== false && description !== '';
    const descriptionId = hasDescription ? `${generatedId}-description` : undefined;
    const describedBy = [descriptionId, callerDescribedBy].filter(Boolean).join(' ') || undefined;

    const radio = (
      <RadioGroupItem
        ref={ref}
        id={itemId}
        disabled={disabled}
        className="shrink-0"
        aria-labelledby={itemProps['aria-label'] ? undefined : labelId}
        aria-describedby={describedBy}
        {...itemProps}
        asChild={false}
      />
    );
    const leadingRadio = radioPosition === RADIO_CARD_RADIO_POSITIONS.START && radio;
    const trailingRadio = radioPosition === RADIO_CARD_RADIO_POSITIONS.END && radio;

    const labelText = (
      <span
        id={labelId}
        className={cn(
          'min-w-0 text-sm text-foreground',
          isTile && 'truncate',
          !isTile && hasDescription && 'font-bold',
          disabled && DISABLED_CONTENT_CLASS_NAME,
        )}
      >
        {label}
      </span>
    );
    const descriptionText = hasDescription && (
      <span
        id={descriptionId}
        className={cn(
          'min-w-0 text-xs text-muted-foreground',
          isTile && 'truncate',
          disabled && DISABLED_CONTENT_CLASS_NAME,
        )}
      >
        {description}
      </span>
    );

    return (
      <div
        className={cn(
          'relative flex flex-wrap items-center gap-3 [&>:not(label)]:relative',
          variant === RADIO_CARD_VARIANTS.CARD &&
            'rounded-lg border border-accent-light p-3 has-[[role=radio][data-state=checked]]:border-primary has-[[role=radio][data-state=checked]]:bg-primary/5',
          isTile && 'flex-col flex-nowrap items-stretch gap-1',
          isTile && variant === RADIO_CARD_VARIANTS.CARD && 'p-2',
          className,
        )}
      >
        <label
          htmlFor={itemId}
          className={cn(
            'flex min-w-0 font-normal leading-normal after:absolute after:inset-0',
            isTile ? 'flex-1 flex-col gap-1' : 'flex-auto items-center gap-3',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        >
          {isTile ? (
            <>
              {visual && (
                <span
                  className={cn(
                    'pointer-events-none overflow-hidden rounded-lg',
                    disabled && DISABLED_CONTENT_CLASS_NAME,
                  )}
                >
                  {visual}
                </span>
              )}
              <span className="flex items-center gap-2">
                {leadingRadio}
                <span className="flex min-w-0 flex-1">{labelText}</span>
                {trailingRadio}
              </span>
              {descriptionText}
            </>
          ) : (
            <>
              {leadingRadio}
              {visual && (
                <span className={cn('flex shrink-0 items-center', disabled && DISABLED_CONTENT_CLASS_NAME)}>
                  {visual}
                </span>
              )}
              <span className="flex min-w-0 flex-1 flex-col">
                {labelText}
                {descriptionText}
              </span>
              {trailingRadio}
            </>
          )}
        </label>
        {trailing}
      </div>
    );
  },
);
RadioCard.displayName = 'RadioCard';

export default RadioCard;
