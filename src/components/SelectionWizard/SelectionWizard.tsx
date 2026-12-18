/*
 * Copyright (C) 2024-2026 Digitale Schule Innovationsberatung GmbH
 * SPDX-License-Identifier: AGPL-3.0-or-later OR LicenseRef-DSI-Commercial
 * See LICENSE and LICENSES/ in the project root for the full license terms.
 */

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import IME_COMPOSITION_KEY_CODE from '../../constants/imeCompositionKeyCode';
import useKeyboardInset from '../../hooks/useKeyboardInset';
import useMediaQuery from '../../hooks/useMediaQuery';
import cn from '../../utils/cn';
import TABBABLE_SELECTOR from '../../constants/tabbableSelector';
import keyboardInsetStyle from '../../utils/keyboardInsetStyle';
import { Dialog, DialogContent, DialogTitle } from '../Dialog';
import { Sheet, SheetContent, SheetTitle } from '../Sheet';
import { DEFAULT_MOBILE_BREAKPOINT_QUERY } from '../SplitPane/splitPaneInternals';
import SelectionWizardColumns from './SelectionWizardColumns';
import SelectionWizardPersistentColumns from './SelectionWizardPersistentColumns';
import SelectionWizardFooter from './SelectionWizardFooter';
import SelectionWizardStepRail from './SelectionWizardStepRail';
import {
  canSubmit,
  offersSubmit,
  resolveRenderedShell,
  resolveVisibleColumns,
  SELECTION_WIZARD_DEFAULT_MAX_COLUMNS,
  SELECTION_WIZARD_ENTER_HANDLING_TARGETS,
  SELECTION_WIZARD_LAYOUTS,
  SELECTION_WIZARD_RENDERED_SHELLS,
  SELECTION_WIZARD_SHELLS,
  SELECTION_WIZARD_SUBMIT_ERROR_TAG,
  SELECTION_WIZARD_TEST_ID,
  SELECTION_WIZARD_TITLE_SIZES,
  showsStepsSideBySide,
  type SelectionWizardProps,
} from './selectionWizardInternals';

const DIALOG_CONTENT_CLASSES =
  'left-[calc(50%-var(--overlay-inset-right,0px)/2)] flex h-[min(720px,90vh)] w-[min(1100px,calc(96%-var(--overlay-inset-right,0px)))] max-w-none flex-col gap-0 overflow-hidden p-0';
const TITLE_DEFAULT_CLASSES = 'text-base font-semibold';
const TITLE_LARGE_CLASSES = 'text-lg font-bold';
const SHEET_CONTENT_CLASSES =
  'flex h-[90dvh] flex-col gap-0 overflow-hidden rounded-t-lg p-0 outline-none safe-area-inset-x';

const SelectionWizard: React.FC<SelectionWizardProps> = ({
  title,
  steps,
  activeStepId,
  onActiveStepChange,
  labels,
  layout = SELECTION_WIZARD_LAYOUTS.COLUMNS,
  titleSize = SELECTION_WIZARD_TITLE_SIZES.DEFAULT,
  as = SELECTION_WIZARD_SHELLS.INLINE,
  isOpen = true,
  onClose,
  onCancel,
  isDismissDisabled = false,
  onSubmit,
  submitsOnEnter = false,
  autoSaveId,
  maxColumns = SELECTION_WIZARD_DEFAULT_MAX_COLUMNS,
  mobileBreakpointQuery = DEFAULT_MOBILE_BREAKPOINT_QUERY,
  className,
  'data-testid': testId = SELECTION_WIZARD_TEST_ID,
}) => {
  const isMobileView = useMediaQuery(mobileBreakpointQuery);
  const keyboardInset = useKeyboardInset();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSideBySide = showsStepsSideBySide(layout, isMobileView);
  const activeStep = steps.find((step) => step.id === activeStepId) ?? steps[0];
  const resolvedStepId = activeStep?.id ?? '';
  const stepAnnouncement =
    activeStep && labels.stepAnnouncement
      ? labels.stepAnnouncement(activeStep.title, steps.indexOf(activeStep) + 1, steps.length)
      : activeStep?.title;
  const visibleColumns = resolveVisibleColumns(steps, resolvedStepId, maxColumns);
  const renderedShell = resolveRenderedShell(as, isMobileView);
  const isDialog = renderedShell === SELECTION_WIZARD_RENDERED_SHELLS.DIALOG;
  const isSheet = renderedShell === SELECTION_WIZARD_RENDERED_SHELLS.SHEET;

  const titleClassName = titleSize === SELECTION_WIZARD_TITLE_SIZES.LARGE ? TITLE_LARGE_CLASSES : TITLE_DEFAULT_CLASSES;

  const openerRef = useRef<HTMLElement | null>(null);

  const isShownRef = useRef(false);

  useEffect(() => {
    isShownRef.current = isOpen;
    return () => {
      isShownRef.current = false;
    };
  }, [isOpen]);

  const captureOpener = () => {
    if (openerRef.current?.isConnected) return;
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  };

  const restoreOpenerFocus = (event: Event) => {
    if (isShownRef.current) {
      event.preventDefault();
      return;
    }
    const opener = openerRef.current;
    openerRef.current = null;
    if (!opener?.isConnected) return;
    event.preventDefault();
    opener.focus();
  };

  const focusWizardOnOpen = (event: Event) => {
    captureOpener();
    event.preventDefault();
    if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus();
  };

  const focusLastControlOnShiftTab = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !event.shiftKey || event.target !== event.currentTarget) return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR);
    const lastControl = controls[controls.length - 1];
    if (!lastControl) return;
    event.preventDefault();
    lastControl.focus();
  };

  const closeOnDismiss = (open: boolean) => {
    if (!open && !isDismissDisabled) onClose?.();
  };

  const submit = async () => {
    if (!onSubmit) return;
    setIsSubmitting(true);
    try {
      await onSubmit();
    } catch (error) {
      console.error(SELECTION_WIZARD_SUBMIT_ERROR_TAG, error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitOnEnter = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const isImeComposing = event.nativeEvent.isComposing || event.nativeEvent.keyCode === IME_COMPOSITION_KEY_CODE;
    if (event.key !== 'Enter' || isImeComposing) return;
    if (event.target instanceof Element && event.target.matches(SELECTION_WIZARD_ENTER_HANDLING_TARGETS)) return;
    const isSubmitAvailable =
      Boolean(onSubmit && labels.submit) && offersSubmit(steps, resolvedStepId, !isSideBySide) && canSubmit(steps);
    if (!isSubmitAvailable || isSubmitting) return;
    event.preventDefault();
    void submit();
  };

  const renderBody = () => {
    if (!activeStep) return null;

    if (!isSideBySide) {
      return (
        <div
          key={activeStep.id}
          data-testid={`selection-wizard-column-${activeStep.id}`}
          data-active="true"
          className="flex h-full min-h-0 w-full flex-col"
        >
          {activeStep.render()}
        </div>
      );
    }

    if (autoSaveId) {
      return (
        <SelectionWizardPersistentColumns
          autoSaveId={autoSaveId}
          steps={visibleColumns}
          activeStepId={resolvedStepId}
          resizeHandleLabel={labels.resizeHandle}
        />
      );
    }

    return (
      <SelectionWizardColumns
        steps={visibleColumns}
        activeStepId={resolvedStepId}
        resizeHandleLabel={labels.resizeHandle}
      />
    );
  };

  const content = (
    <div
      data-testid={testId}
      data-layout={isSideBySide ? SELECTION_WIZARD_LAYOUTS.COLUMNS : SELECTION_WIZARD_LAYOUTS.STEPS}
      data-shell={renderedShell}
      className={cn('flex h-full min-h-0 w-full flex-col', className)}
      role="presentation"
      onKeyDown={submitsOnEnter ? submitOnEnter : undefined}
    >
      <div className="flex flex-col gap-3 border-b border-accent-light px-4 py-3">
        {isDialog && <DialogTitle className={titleClassName}>{title}</DialogTitle>}
        {isSheet && <SheetTitle className={titleClassName}>{title}</SheetTitle>}
        {!isDialog && !isSheet && title && <h2 className={cn(titleClassName, 'text-foreground')}>{title}</h2>}
        <SelectionWizardStepRail
          steps={steps}
          activeStepId={resolvedStepId}
          onActiveStepChange={onActiveStepChange}
          pickPlaceholder={labels.pickPlaceholder}
        />
        <div
          data-testid={`${testId}-announcement`}
          aria-live="polite"
          className="sr-only"
        >
          {isSideBySide ? undefined : stepAnnouncement}
        </div>
      </div>
      <div className="flex min-h-0 flex-1">{renderBody()}</div>
      <SelectionWizardFooter
        steps={steps}
        activeStepId={resolvedStepId}
        labels={labels}
        onActiveStepChange={onActiveStepChange}
        showsNavigation={!isSideBySide}
        onCancel={onCancel}
        isCancelDisabled={isDismissDisabled}
        onSubmit={onSubmit ? submit : undefined}
        isSubmitting={isSubmitting}
      />
    </div>
  );

  if (isSheet) {
    return (
      <Sheet
        open={isOpen}
        onOpenChange={closeOnDismiss}
      >
        <SheetContent
          side="bottom"
          variant="primary"
          closeLabel={labels.close}
          aria-describedby={undefined}
          onOpenAutoFocus={focusWizardOnOpen}
          onCloseAutoFocus={restoreOpenerFocus}
          onKeyDown={focusLastControlOnShiftTab}
          className={SHEET_CONTENT_CLASSES}
          style={keyboardInsetStyle(keyboardInset)}
        >
          {content}
        </SheetContent>
      </Sheet>
    );
  }

  if (!isDialog) return content;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={closeOnDismiss}
    >
      <DialogContent
        variant="primary"
        closeLabel={labels.close}
        aria-describedby={undefined}
        onOpenAutoFocus={focusWizardOnOpen}
        onCloseAutoFocus={restoreOpenerFocus}
        onKeyDown={focusLastControlOnShiftTab}
        className={DIALOG_CONTENT_CLASSES}
      >
        {content}
      </DialogContent>
    </Dialog>
  );
};

export default SelectionWizard;
