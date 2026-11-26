import clsx from 'clsx'
import { useEffect, useRef } from 'react'

import {
  CHAT_ACTION_CLASS,
  CHAT_COMPOSER_CLASS,
  CHAT_INPUT_CLASS,
} from '@fubaritico/variants'

import { toReactAttributes } from '../../utils'
import { IconButton } from '../IconButton'
import { Textarea } from '../Textarea'

import { useChatContext, useChatSlice } from './ChatContext'

import type { ChangeEvent, ComponentProps, KeyboardEvent } from 'react'

/** Rows the field grows to before it scrolls, by default — a few lines of a question, not an essay. */
const DEFAULT_MAX_ROWS = 6

/** Props of {@link ChatComposer}. */
export interface ChatComposerProps
  extends Omit<ComponentProps<'div'>, 'children'> {
  /** Placeholder of the field. */
  placeholder?: string
  /** Rows the field grows to before it scrolls; defaults to `6`. */
  maxRows?: number
}

/**
 * The composer: a Textarea that grows with the text (Enter sends, Shift+Enter is a new line) and the
 * send button — Stop while the agent answers. The button is never `disabled`, so it keeps the focus
 * when an answer ends; with nothing to send it is `aria-disabled` and does nothing.
 *
 * Must be rendered inside a `<Chat>`.
 *
 * @param props - {@link ChatComposerProps}.
 * @param props.placeholder - Placeholder of the field.
 * @param props.maxRows - Rows the field grows to; defaults to `6`.
 * @returns The rendered composer.
 */
export function ChatComposer({
  placeholder,
  maxRows = DEFAULT_MAX_ROWS,
  className,
  ...rest
}: Readonly<ChatComposerProps>) {
  const { service } = useChatContext()
  // Only what the field and the button show — a streamed token re-renders neither. `canSend` and
  // `labels` are read by `service.actionAttrs()` below: listed so a change re-renders the button.
  const state = useChatSlice(service, (snapshot) => ({
    draft: snapshot.draft,
    disabled: snapshot.disabled,
    streaming: snapshot.streaming,
    canSend: snapshot.canSend,
    focusToken: snapshot.focusToken,
    focusTarget: snapshot.focusTarget,
    labels: snapshot.labels,
  }))
  // The button's name and state, from the service alone: Send or Stop, aria-disabled when inert.
  // The name is split out because IconButton's type requires it.
  const { 'aria-label': actionLabel, ...actionState } = service.actionAttrs()
  const inputRef = useRef<HTMLTextAreaElement>(null)
  // The token seen last: focus moves only when the token CHANGES, never on mount.
  const lastFocusToken = useRef(state.focusToken)

  // Focus the field when the service asks (after Stop, a suggestion or Retry).
  useEffect(() => {
    const requested = state.focusToken !== lastFocusToken.current
    lastFocusToken.current = state.focusToken
    if (requested && state.focusTarget === 'input') inputRef.current?.focus()
  }, [state.focusToken, state.focusTarget])

  /**
   * Hands the keydown to the service in its DOM-free shape. React keeps `isComposing` on the native
   * event only.
   *
   * @param event - The keydown.
   */
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    service.handleKeydown({
      key: event.key,
      shiftKey: event.shiftKey,
      altKey: event.altKey,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      isComposing: event.nativeEvent.isComposing,
      defaultPrevented: event.defaultPrevented,
      preventDefault: () => {
        event.preventDefault()
      },
    })
  }

  /**
   * Records what the user typed.
   *
   * @param event - The change.
   */
  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    service.setDraft(event.target.value)
  }

  return (
    <div className={clsx(CHAT_COMPOSER_CLASS, className)} {...rest}>
      <Textarea
        className={CHAT_INPUT_CLASS}
        autoResize
        rows={1}
        maxRows={maxRows}
        placeholder={placeholder}
        disabled={state.disabled}
        value={state.draft}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        ref={inputRef}
        {...toReactAttributes(service.inputAttrs())}
      />
      <IconButton
        className={CHAT_ACTION_CLASS}
        variant="primary"
        icon={state.streaming ? 'Stop' : 'PaperAirplane'}
        aria-label={String(actionLabel)}
        {...toReactAttributes(actionState)}
        onClick={() => service.pressAction()}
      />
    </div>
  )
}

export default ChatComposer
