import clsx from 'clsx'

import {
  INPUT_ICON_CLASS,
  inputAffixVariants,
  inputVariants,
} from '@fubaritico/variants'

import { Field, useFieldState } from '../Field'
import { Icon } from '../Icon'

import type { FieldMessageType } from '../Field'
import type { IconName, IconSize } from '../Icon'
import type { InputSize, InputVariant } from '@fubaritico/variants'
import type { ComponentProps } from 'react'

export type { InputSize, InputVariant }

/** Semantic of the helper message — drives the colour, `aria-invalid` and `role="alert"`. */
export type InputMessageType = FieldMessageType

/**
 * Props of the {@link Input} component.
 *
 * The native `size` attribute (character width) is intentionally omitted: `size` is repurposed as the
 * design-system size axis (sm/md/lg), matching every other DS component. Control the width via CSS.
 */
export interface InputProps extends Omit<ComponentProps<'input'>, 'size'> {
  /** Control size; defaults to `'md'`. */
  size?: InputSize
  /** Colour scheme; `'dark'` for a field on an inverse panel (a dark admin). Defaults to `'light'`. */
  variant?: InputVariant
  /** Optional decorative trailing icon (heroicons subset). */
  icon?: IconName
  /** Optional label rendered above the control and linked to it via `htmlFor`. */
  label?: string
  /** Optional helper/error message rendered below the control. */
  message?: string
  /** Semantic of {@link InputProps.message}; defaults to `'info'`. */
  messageType?: InputMessageType
}

/** Pixel size of the trailing icon per control size (the SVG dimension, not a class). */
const iconSizeMap: Record<InputSize, IconSize> = { sm: 16, md: 20, lg: 24 }

/**
 * Text input control with optional label, trailing icon and helper/error message.
 *
 * A presentational, accessible form primitive: it wires the label/message to the control
 * (`htmlFor` + `aria-describedby`), surfaces errors (`aria-invalid` + `role="alert"` + a leading
 * error icon so the state is not conveyed by colour alone), and renders the native skin classes.
 * The trailing icon is purely decorative (`aria-hidden`, non-interactive).
 *
 * @param props - {@link InputProps}.
 * @returns The rendered input — bare, icon-wrapped, or wrapped in a field layer with label/message.
 */
export function Input({
  size = 'md',
  variant = 'light',
  icon,
  label,
  message,
  messageType = 'info',
  className,
  id,
  'aria-describedby': describedBy,
  ...rest
}: Readonly<InputProps>) {
  // Ids and error state: the label/message links, the consumer's description kept beside them.
  const {
    controlId,
    messageId,
    describedBy: ariaDescribedBy,
    hasError,
  } = useFieldState({ id, message, messageType, describedBy })

  const input = (
    <input
      id={controlId}
      aria-invalid={hasError || undefined}
      aria-describedby={ariaDescribedBy}
      className={clsx(
        inputVariants({ size, variant, invalid: hasError, hasIcon: !!icon }),
        className
      )}
      {...rest}
    />
  )

  const control = icon ? (
    <div className={inputAffixVariants({ size, variant })}>
      {input}
      <span className={INPUT_ICON_CLASS}>
        <Icon name={icon} size={iconSizeMap[size]} />
      </span>
    </div>
  ) : (
    input
  )

  if (!label && !message) return control

  return (
    <Field
      size={size}
      variant={variant}
      controlId={controlId}
      label={label}
      message={message}
      messageId={messageId}
      hasError={hasError}
    >
      {control}
    </Field>
  )
}

export default Input
