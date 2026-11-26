import clsx from 'clsx'

import {
  INPUT_LABEL_CLASS,
  INPUT_MESSAGE_CLASS,
  INPUT_MESSAGE_ERROR_CLASS,
  inputFieldVariants,
} from '@fubaritico/variants'

import { Icon } from '../Icon'

import type { IconSize } from '../Icon'
import type { InputSize, InputVariant } from '@fubaritico/variants'
import type { ReactNode } from 'react'

/** Fixed pixel size of the inline error-message icon (proportional to the 12–14px message text). */
const ERROR_ICON_SIZE: IconSize = 16

/** Props of the internal {@link Field} layer shared by the form controls (Input, Textarea). */
export interface FieldProps {
  /** Field size — drives the label/message font sizes. */
  size: InputSize
  /** Colour scheme of the label and the message. */
  variant: InputVariant
  /** Id of the control the label points to (`htmlFor`). */
  controlId: string
  /** Optional label rendered above the control. */
  label?: string
  /** Optional helper/error message rendered below the control. */
  message?: string
  /** Id given to the message — the control's `aria-describedby` must point to it. */
  messageId?: string
  /** Whether the message is an error: error colour, leading icon and `role="alert"`. */
  hasError: boolean
  /** The control itself (an `<input>`, a `<textarea>`, an affix wrapper…). */
  children: ReactNode
}

/**
 * Field — the `.ui-field` layer stacking a label, a control and a helper/error message.
 *
 * Internal to the form controls: each control resolves its own ids and error state, wires them on
 * its element (`aria-describedby`, `aria-invalid`), and hands the rest here. The error message
 * carries a leading icon so the state is never conveyed by colour alone (WCAG 1.4.1).
 *
 * @param props - {@link FieldProps}.
 * @returns The field wrapper around the control.
 */
export function Field({
  size,
  variant,
  controlId,
  label,
  message,
  messageId,
  hasError,
  children,
}: Readonly<FieldProps>) {
  return (
    <div className={inputFieldVariants({ size, variant })}>
      {label ? (
        <label htmlFor={controlId} className={INPUT_LABEL_CLASS}>
          {label}
        </label>
      ) : null}
      {children}
      {message ? (
        <p
          id={messageId}
          role={hasError ? 'alert' : undefined}
          className={clsx(
            INPUT_MESSAGE_CLASS,
            hasError && INPUT_MESSAGE_ERROR_CLASS
          )}
        >
          {hasError ? (
            <Icon name="ExclamationCircle" size={ERROR_ICON_SIZE} />
          ) : null}
          {message}
        </p>
      ) : null}
    </div>
  )
}

export default Field
