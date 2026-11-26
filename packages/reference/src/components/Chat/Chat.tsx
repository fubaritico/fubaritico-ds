import clsx from 'clsx'
import { useMemo } from 'react'

import { CHAT_CLASS, CHAT_STATUS_CLASS } from '@fubaritico/variants'

import { toReactAttributes } from '../../utils'

import { ChatComposer } from './ChatComposer'
import { ChatContext, useChatSelector } from './ChatContext'
import { ChatEmpty } from './ChatEmpty'
import { ChatSuggestion, ChatSuggestions } from './ChatSuggestions'
import { ChatThread } from './ChatThread'
import { useChatService } from './useChatService'

import type { ChatServiceProps } from './useChatService'
import type { ComponentProps } from 'react'

export type {
  ChatLabels,
  ChatMessage,
  ChatMessageStatus,
  ChatRole,
} from '@fubaritico/behaviors'

/** Props of the {@link Chat} root: the behaviour props plus the root `<div>`'s. */
export interface ChatProps
  extends ChatServiceProps,
    Omit<ComponentProps<'div'>, keyof ChatServiceProps> {}

/**
 * Chat — a headless conversation with an agent: a log of messages, an empty state with suggestions,
 * and a composer. No AI SDK: it receives `messages` and `isStreaming`, emits `onSend` / `onStop` /
 * `onRetry`; plugging an agent in is an adapter on your side.
 *
 * A thin React adapter over `ChatService` (`@fubaritico/behaviors`), which owns the draft, sending,
 * the scroll following and the announcements. Composes `Chat.Thread`, `Chat.Empty`,
 * `Chat.Suggestions` / `Chat.Suggestion` and `Chat.Composer`; renders the polite status region that
 * announces a finished answer once.
 *
 * @param props - {@link ChatProps}.
 * @param props.messages - The conversation.
 * @param props.isStreaming - Whether the agent is answering; defaults to `false`.
 * @param props.onWarn - Called on a duplicate message id; silent when absent.
 * @param props.service - Injected service; one is created when absent.
 * @returns The rendered chat root.
 */
export function Chat({
  messages,
  isStreaming = false,
  disabled = false,
  draft,
  defaultDraft,
  onDraftChange,
  onSend,
  onStop,
  onRetry,
  onWarn,
  labels,
  bottomThreshold,
  service: injectedService,
  className,
  children,
  ...rest
}: Readonly<ChatProps>) {
  const service = useChatService({
    messages,
    isStreaming,
    disabled,
    draft,
    defaultDraft,
    onDraftChange,
    onSend,
    onStop,
    onRetry,
    onWarn,
    labels,
    bottomThreshold,
    service: injectedService,
  })

  // The status region's sentence only: the root does not re-render on each streamed token.
  const announcement = useChatSelector(service, (state) => state.announcement)

  const contextValue = useMemo(() => ({ service }), [service])

  return (
    <ChatContext value={contextValue}>
      <div className={clsx(CHAT_CLASS, className)} {...rest}>
        {children}
        <div
          className={CHAT_STATUS_CLASS}
          {...toReactAttributes(service.statusAttrs())}
        >
          {announcement}
        </div>
      </div>
    </ChatContext>
  )
}

Chat.Thread = ChatThread
Chat.Empty = ChatEmpty
Chat.Suggestions = ChatSuggestions
Chat.Suggestion = ChatSuggestion
Chat.Composer = ChatComposer

export default Chat
