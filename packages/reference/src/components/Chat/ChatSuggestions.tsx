import clsx from 'clsx'

import { CHAT_SUGGESTIONS_CLASS } from '@fubaritico/variants'

import { Button } from '../Button'

import { useChatContext, useChatSelector } from './ChatContext'

import type { ButtonProps } from '../Button'
import type { ComponentProps, MouseEvent } from 'react'

/** Props of {@link ChatSuggestions}. */
export type ChatSuggestionsProps = ComponentProps<'ul'>

/**
 * The list of suggested questions, usually inside `Chat.Empty`.
 *
 * Must be rendered inside a `<Chat>`.
 *
 * @param props - {@link ChatSuggestionsProps}.
 * @returns The rendered list.
 */
export function ChatSuggestions({
  className,
  ...rest
}: Readonly<ChatSuggestionsProps>) {
  // Only the guard: a list outside `<Chat>` would hold buttons that send nowhere.
  useChatContext()
  return <ul className={clsx(CHAT_SUGGESTIONS_CLASS, className)} {...rest} />
}

/** Props of {@link ChatSuggestion}: a button whose text is the question it sends. */
export interface ChatSuggestionProps
  extends Omit<ButtonProps, 'children' | 'icon' | 'iconPosition'> {
  /** The suggested question — shown, and sent as is when clicked. */
  children: string
}

/**
 * One suggested question: clicking it sends its text, then focus moves to the field (the empty
 * state, and this button with it, leaves the page).
 *
 * Must be rendered inside `Chat.Suggestions`, in a `<Chat>`.
 *
 * @param props - {@link ChatSuggestionProps}.
 * @param props.children - The question it shows and sends.
 * @returns The rendered list item and its button.
 */
export function ChatSuggestion({
  children,
  variant = 'outline',
  size = 'sm',
  disabled,
  onClick,
  ...rest
}: Readonly<ChatSuggestionProps>) {
  const { service } = useChatContext()
  // One boolean: a disabled chat disables its suggestions.
  const chatDisabled = useChatSelector(service, (state) => state.disabled)

  /**
   * Runs the consumer's handler first; sends the question unless it was prevented.
   *
   * @param event - The click.
   */
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (!event.defaultPrevented) service.send(children)
  }

  return (
    <li>
      <Button
        variant={variant}
        size={size}
        disabled={disabled ?? chatDisabled}
        {...rest}
        onClick={handleClick}
      >
        {children}
      </Button>
    </li>
  )
}
