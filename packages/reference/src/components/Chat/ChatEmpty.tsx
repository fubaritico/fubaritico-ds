import clsx from 'clsx'

import { CHAT_EMPTY_CLASS } from '@fubaritico/variants'

import { useChatContext, useChatSelector } from './ChatContext'

import type { ComponentProps } from 'react'

/** Props of {@link ChatEmpty}. */
export type ChatEmptyProps = ComponentProps<'div'>

/**
 * The empty state — an invitation and, usually, `Chat.Suggestions`. Shown only while the
 * conversation has no message; it leaves as soon as the first one is sent.
 *
 * Must be rendered inside a `<Chat>`.
 *
 * @param props - {@link ChatEmptyProps}.
 * @returns The empty state, or `null` once the conversation has started.
 */
export function ChatEmpty({ className, ...rest }: Readonly<ChatEmptyProps>) {
  const { service } = useChatContext()
  // One boolean: the empty state re-renders when the conversation starts, not on each token.
  const empty = useChatSelector(service, (state) => state.empty)
  if (!empty) return null
  return <div className={clsx(CHAT_EMPTY_CLASS, className)} {...rest} />
}

export default ChatEmpty
