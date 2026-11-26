import clsx from 'clsx'
import { useLayoutEffect, useRef } from 'react'

import { CHAT_THREAD_CLASS } from '@fubaritico/variants'

import { useMergedRef } from '../../hooks'
import { toReactAttributes } from '../../utils'

import { useChatContext, useChatSnapshot } from './ChatContext'
import { ChatMessageItem } from './ChatMessageItem'

import type { ChatMessage } from '@fubaritico/behaviors'
import type { ComponentProps, ReactNode, UIEvent } from 'react'

/** Props of {@link ChatThread}. The log attributes the service owns are not overridable. */
export interface ChatThreadProps
  extends Omit<
    ComponentProps<'div'>,
    'role' | 'id' | 'tabIndex' | 'aria-live' | 'aria-busy' | 'children'
  > {
  /**
   * Renders a message's content — Markdown, links, citations: your renderer, no dependency imposed.
   * Absent, the text is shown as typed (line breaks kept). Keep it referentially stable (module
   * scope or `useCallback`): messages are memoised on it.
   *
   * **The content is untrusted** — it comes from the agent, often built from outside data. Return
   * React elements; if your renderer produces HTML, sanitise it before `dangerouslySetInnerHTML`, and
   * allow only `http:`, `https:` and `mailto:` links.
   */
  renderContent?: (message: ChatMessage) => ReactNode
}

/**
 * The conversation log (`role="log"`): every message, newest last. Follows new content while the
 * reader is at the bottom; stops when they scroll up to read, resumes when they come back down.
 *
 * Must be rendered inside a `<Chat>`.
 *
 * @param props - {@link ChatThreadProps}.
 * @param props.renderContent - Renders a message's content; plain text by default.
 * @returns The rendered log.
 */
export function ChatThread({
  renderContent,
  className,
  onScroll,
  ref,
  ...rest
}: Readonly<ChatThreadProps>) {
  const { service } = useChatContext()
  // The whole snapshot: the thread renders every message and reads the scroll token.
  const state = useChatSnapshot(service)
  const threadRef = useRef<HTMLDivElement>(null)
  const mergedRef = useMergedRef(threadRef, ref)
  // The token seen last; `null` before the first paint, so a thread mounted with history opens at
  // its end.
  const lastScrollToken = useRef<number | null>(null)

  // Before paint, so the new content never flashes above the fold: scroll to the end when the
  // service asks — only when the token CHANGES.
  useLayoutEffect(() => {
    if (lastScrollToken.current === state.scrollToken) return
    lastScrollToken.current = state.scrollToken
    const thread = threadRef.current
    if (thread) thread.scrollTop = thread.scrollHeight
  }, [state.scrollToken])

  // After every render, measure: new content may overflow the thread without any scroll event, and
  // the service makes the log a tab stop only while it overflows. A no-op without a change.
  useLayoutEffect(() => {
    const thread = threadRef.current
    if (!thread) return
    const { scrollTop, scrollHeight, clientHeight } = thread
    service.setScrollMetrics({ scrollTop, scrollHeight, clientHeight })
  })

  /**
   * Runs the consumer's handler, then tells the service where the reader is.
   *
   * @param event - The scroll.
   */
  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    onScroll?.(event)
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget
    service.setScrollMetrics({ scrollTop, scrollHeight, clientHeight })
  }

  return (
    <div
      className={clsx(CHAT_THREAD_CLASS, className)}
      {...rest}
      {...toReactAttributes(service.threadAttrs())}
      ref={mergedRef}
      onScroll={handleScroll}
    >
      {state.messages.map((message) => (
        <ChatMessageItem
          key={message.id}
          message={message}
          service={service}
          labels={state.labels}
          renderContent={renderContent}
        />
      ))}
    </div>
  )
}

export default ChatThread
