/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import cn from '../utils/cn';
import synthesizePenClick from '../utils/synthesizePenClick';
import HexagonIcon from '../assets/HexagonIcon';
import CircleLoader from './CircleLoader';

const buttonVariants = cva(
  [
    'inline-flex items-center justify-center whitespace-nowrap text-sm font-bold transition-colors',
    'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
    'disabled:pointer-events-none disabled:opacity-50',
    'w-fit gap-2 p-4 hover:opacity-90 rounded-lg',
  ],
  {
    variants: {
      variant: {
        'btn-transparent':
          'backdrop-bg-white absolute bottom-0 left-1/2 -translate-x-1/2 transform bg-opacity-70 backdrop-blur hover:bg-darkGrey hover:opacity-85',
        'btn-collaboration': 'bg-primary text-primary-foreground',
        'btn-organisation': 'bg-primary text-primary-foreground',
        'btn-infrastructure': 'bg-ciLightGreen text-primary-foreground',
        'btn-security': 'bg-ciGreenToBlue text-primary-foreground',
        'btn-outline': 'border-[1px] border-accent-light shadow-sm hover:bg-muted-light',
        'btn-white': 'border-none text-black shadow-xl hover:bg-ciGrey/10 hover:text-black',
        'btn-hexagon': 'bg-cover bg-center flex items-center justify-center hover:scale-105',
        'btn-attention': 'bg-colorDanger text-primary-foreground',
        'btn-attention-outline':
          'border-[1px] border-colorDanger text-colorDanger hover:bg-muted-light dark:border-colorDangerLight dark:text-colorDangerLight [.light_&]:border-colorDanger [.light_&]:text-colorDanger',
        'btn-small': 'hover:bg-grey-700 mr-1 rounded-lg bg-white px-4 h-9 shadow-md font-normal',
        'btn-table':
          'h-10 items-center rounded-lg bg-white dark:border-none dark:bg-accent border-[1px] border-gray-300',
        'btn-ghost':
          'bg-transparent rounded-lg border-none shadow-none ring-0 outline-none hover:bg-accent hover:opacity-100 focus:ring-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'btn-window-control':
          'flex h-10 w-16 rounded-none border-none bg-transparent p-0 shadow-none outline-none ring-0 hover:bg-accent-light hover:opacity-100 focus:outline-none focus:ring-0 focus-visible:ring-inset',
        'btn-icon-tile':
          'border-2 border-transparent bg-transparent p-0 font-normal shadow-none hover:border-secondary hover:opacity-100',
      },
      size: {
        default: 'h-16 px-4 py-2',
        none: '',
        sm: 'h-8 px-3 text-xs',
        md: 'h-9 px-3',
        lg: 'h-10 px-8',
        xl: 'h-11 px-8',
        icon: 'h-10 w-10 p-0',
        'icon-sm': 'h-8 w-8 p-0',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>;

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    hexagonIconAltText?: string;
    keepsPenPressUncancelled?: boolean;
    isLoading?: boolean;
  };

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      hexagonIconAltText,
      asChild = false,
      keepsPenPressUncancelled = false,
      isLoading = false,
      disabled,
      'aria-busy': ariaBusy,
      children,
      onPointerDown,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    const showsLoader = isLoading && !asChild;
    const isIconOnly = size === 'icon' || size === 'icon-sm';
    const hasOwnSize = variant === 'btn-ghost' || variant === 'btn-window-control' || variant === 'btn-icon-tile';
    const effectiveSize = size ?? (hasOwnSize ? 'none' : undefined);

    const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
      onPointerDown?.(event);
      if (keepsPenPressUncancelled) return;
      synthesizePenClick(event);
    };

    const loader = (
      <span
        aria-hidden
        className="inline-flex shrink-0"
      >
        <CircleLoader
          height="h-4"
          width="w-4"
        />
      </span>
    );

    let content = children;
    if (showsLoader) {
      content = isIconOnly ? (
        loader
      ) : (
        <>
          {loader}
          {children}
        </>
      );
    }

    return (
      <Comp
        {...props}
        disabled={disabled || showsLoader || undefined}
        aria-busy={showsLoader ? true : ariaBusy}
        onPointerDown={handlePointerDown}
        className={cn(buttonVariants({ variant, size: effectiveSize, className }))}
        ref={ref}
      >
        {variant === 'btn-hexagon' ? (
          <div className="relative flex items-center justify-center">
            <HexagonIcon
              className="absolute"
              aria-label={hexagonIconAltText}
            />
            {content}
          </div>
        ) : (
          content
        )}
      </Comp>
    );
  },
);

Button.displayName = 'Button';

export { Button, buttonVariants };
