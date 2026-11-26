import clsx from 'clsx'

import { inputVariants, textareaVariants } from '@fubaritico/variants'

import { Field, useFieldState } from '../Field'

import type { TextareaProps } from './Textarea.types'
import type { CSSProperties } from 'react'

export type {
  TextareaAutoResizeProps,
  TextareaBaseProps,
  TextareaFixedProps,
  TextareaMessageType,
  TextareaProps,
  TextareaVariant,
} from './Textarea.types'
export type { TextareaSize } from '@fubaritico/variants'

/**
 * Checks the `maxRows` contract: a positive integer, never below `rows`.
 *
 * @param maxRows - The requested maximum height in rows (undefined: no cap).
 * @param rows - The native `rows` (undefined: the HTML default, not checked against).
 * @throws {RangeError} When `maxRows` is not a positive integer or is lower than `rows`.
 */
function assertMaxRows(maxRows: number | undefined, rows: number | undefined) {
  if (maxRows === undefined) return
  if (!Number.isInteger(maxRows) || maxRows < 1) {
    throw new RangeError(
      `Textarea: maxRows must be a positive integer, received ${String(maxRows)}.`
    )
  }
  if (rows !== undefined && maxRows < rows) {
    throw new RangeError(
      `Textarea: maxRows (${String(maxRows)}) must be at least rows (${String(rows)}).`
    )
  }
}

/**
 * Builds the control's inline style: under auto-resize, the row bounds travel as the custom
 * properties the skin turns into a height (`--ui-textarea-rows`, `--ui-textarea-max-rows`); the
 * consumer's own `style` is kept and wins on any shared key.
 *
 * @param autoResize - Whether the box grows with its content.
 * @param rows - The minimum height in rows (undefined: the skin's default, the HTML one).
 * @param maxRows - The maximum height in rows (undefined: no cap).
 * @param style - The consumer's inline style.
 * @returns The style to put on the `<textarea>`, or the consumer's own when there are no bounds.
 */
function resolveTextareaStyle(
  autoResize: boolean,
  rows: number | undefined,
  maxRows: number | undefined,
  style: CSSProperties | undefined
): CSSProperties | undefined {
  if (!autoResize) return style
  const bounds: Record<`--${string}`, number> = {}
  if (rows !== undefined) bounds['--ui-textarea-rows'] = rows
  if (maxRows !== undefined) bounds['--ui-textarea-max-rows'] = maxRows
  return { ...bounds, ...style }
}

/**
 * Textarea — a multiline text field with optional label and helper/error message.
 *
 * A presentational, accessible form primitive and the multiline sibling of the Input: it wears the
 * Input skin (`.ui-input`) extended by the multiline layer (`.ui-textarea`), wires the label and the
 * message to the control (`htmlFor` + `aria-describedby`, the consumer's own ids kept), and surfaces
 * errors (`aria-invalid` + `role="alert"` + a leading icon). Without `label`, the consumer names it
 * through `aria-label` or `aria-labelledby`.
 *
 * @param props - {@link TextareaProps}.
 * @param props.size - Control size; defaults to `'md'`.
 * @param props.variant - Colour scheme; defaults to `'light'`.
 * @param props.messageType - Semantic of the message; defaults to `'info'`.
 * @param props.autoResize - Grows the box with its content from `rows` to `maxRows` (CSS
 *   `field-sizing: content`; an older browser keeps the `rows` height and scrolls); defaults to `false`.
 * @param props.maxRows - Under `autoResize`, the maximum height in rows, then it scrolls; no cap if omitted.
 * @returns The rendered textarea — bare, or wrapped in a field layer with label/message.
 * @throws {RangeError} When `maxRows` is not a positive integer or is lower than `rows`.
 */
export function Textarea({
  size = 'md',
  variant = 'light',
  label,
  message,
  messageType = 'info',
  autoResize = false,
  maxRows,
  rows,
  className,
  style,
  id,
  'aria-describedby': describedBy,
  ...rest
}: Readonly<TextareaProps>) {
  assertMaxRows(maxRows, rows)

  // Ids and error state: the label/message links, the consumer's description kept beside them.
  const {
    controlId,
    messageId,
    describedBy: ariaDescribedBy,
    hasError,
  } = useFieldState({ id, message, messageType, describedBy })

  const textarea = (
    <textarea
      id={controlId}
      rows={rows}
      aria-invalid={hasError || undefined}
      aria-describedby={ariaDescribedBy}
      className={clsx(
        inputVariants({ size, variant, invalid: hasError }),
        textareaVariants({ size, autoResize }),
        className
      )}
      style={resolveTextareaStyle(autoResize, rows, maxRows, style)}
      {...rest}
    />
  )

  if (!label && !message) return textarea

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
      {textarea}
    </Field>
  )
}

export default Textarea
