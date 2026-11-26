import type { FieldMessageType } from '../Field'
import type { InputVariant, TextareaSize } from '@fubaritico/variants'
import type { ComponentProps } from 'react'

/** Semantic of the helper message — drives the colour, `aria-invalid` and `role="alert"`. */
export type TextareaMessageType = FieldMessageType

/** Colour scheme of the Textarea — the Input's: `'dark'` for a field on an inverse panel. */
export type TextareaVariant = InputVariant

/** Props shared by both sizing modes of the {@link Textarea}. */
export interface TextareaBaseProps extends ComponentProps<'textarea'> {
  /** Control size; defaults to `'md'`. */
  size?: TextareaSize
  /** Colour scheme; `'dark'` for a field on an inverse panel (a dark admin). Defaults to `'light'`. */
  variant?: TextareaVariant
  /** Optional label rendered above the control and linked to it via `htmlFor`. */
  label?: string
  /** Optional helper/error message rendered below the control. */
  message?: string
  /** Semantic of {@link TextareaBaseProps.message}; defaults to `'info'`. */
  messageType?: TextareaMessageType
}

/** Fixed sizing: the height is `rows` lines, the user may drag the resize handle. */
export interface TextareaFixedProps extends TextareaBaseProps {
  /** Whether the box grows with its content; `false` (or omitted) keeps the `rows` height. */
  autoResize?: false
  /** Only meaningful with `autoResize` — not accepted here. */
  maxRows?: never
}

/** Auto-resize: the box grows with its content from `rows` up to `maxRows`, then scrolls. */
export interface TextareaAutoResizeProps extends TextareaBaseProps {
  /** The box grows with its content (`field-sizing: content`); the resize handle is removed. */
  autoResize: true
  /**
   * Maximum height in rows, after which the content scrolls; a positive integer, at least `rows`.
   * Omitted, the box grows without limit.
   */
  maxRows?: number
}

/** Props of the {@link Textarea} component — fixed or auto-resize sizing. */
export type TextareaProps = TextareaFixedProps | TextareaAutoResizeProps
