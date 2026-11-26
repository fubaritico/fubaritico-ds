import clsx from 'clsx'
import { useId } from 'react'

/** Semantic of a field's helper message — drives the colour, `aria-invalid` and `role="alert"`. */
export type FieldMessageType = 'error' | 'info'

/** What a form control knows about its field, to resolve its ids and error state. */
export interface FieldStateOptions {
  /** The consumer's `id` for the control; a `useId()` value stands in when it is omitted. */
  id?: string
  /** The helper/error message, if any. */
  message?: string
  /** Semantic of the message. */
  messageType: FieldMessageType
  /** The consumer's own `aria-describedby` ids, kept beside the message's. */
  describedBy?: string
}

/** The ids and error state a form control puts on its element and hands to {@link Field}. */
export interface FieldState {
  /** Id of the control — the label's `htmlFor` target. */
  controlId: string
  /** Id of the message element, when there is a message. */
  messageId?: string
  /** The control's `aria-describedby`: the message id and the consumer's ids, space-separated. */
  describedBy?: string
  /** Whether the field is in error: an `'error'` message that is not empty. */
  hasError: boolean
}

/**
 * Resolves the ids and the error state shared by the form controls (Input, Textarea): the control
 * id (the consumer's or a stable `useId()`), the message id, the merged `aria-describedby` — so a
 * consumer's description never cuts the link to the error message — and whether the field is in error.
 *
 * @param options - {@link FieldStateOptions}.
 * @returns The {@link FieldState} to wire on the control and pass to {@link Field}.
 */
export function useFieldState({
  id,
  message,
  messageType,
  describedBy,
}: FieldStateOptions): FieldState {
  // A stable id links the label (`htmlFor`) and the message (`aria-describedby`) when none is given.
  const autoId = useId()
  const controlId = id ?? autoId
  const messageId = message ? `${controlId}-message` : undefined
  return {
    controlId,
    messageId,
    describedBy: clsx(messageId, describedBy) || undefined,
    hasError: messageType === 'error' && !!message,
  }
}
