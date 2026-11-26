import { memo } from 'react'

import {
  CHAT_CONTENT_CLASS,
  CHAT_ERROR_CLASS,
  CHAT_ERROR_ICON_CLASS,
  CHAT_RETRY_CLASS,
  CHAT_SPEAKER_CLASS,
  CHAT_TYPING_CLASS,
  CHAT_TYPING_DOT_CLASS,
  chatMessageVariants,
} from '@fubaritico/variants'

import { toReactAttributes } from '../../utils'
import { Button } from '../Button'
import { Icon } from '../Icon'

import type { IconSize } from '../Icon'
import type {
  ChatLabels,
  ChatMessage,
  ChatService,
} from '@fubaritico/behaviors'
import type { ReactNode } from 'react'

/** Size of the icon before a failed message's error, matching its small text. */
const ERROR_ICON_SIZE: IconSize = 16

/** The typing dots — exactly three, the skin's wave staggers them by position. */
const TYPING_DOTS = [0, 1, 2] as const

/** Props of {@link ChatMessageItem}. */
export interface ChatMessageItemProps {
  /** The message to show. */
  message: ChatMessage
  /** The service — attributes and retry. */
  service: ChatService
  /** The sentences in force (speaker, retry). */
  labels: ChatLabels
  /**
   * Renders the content; plain text when absent. The content comes from the agent: untrusted (see
   * `Chat.Thread`).
   */
  renderContent?: (message: ChatMessage) => ReactNode
}

/**
 * One message of the thread: a bubble on its writer's side, the speaker read first by a screen
 * reader (the side alone is visual), typing dots while an answer has no text yet, and — when it
 * failed — its error (icon + text) and a retry button. Internal to `Chat.Thread`.
 *
 * Memoised: while an answer streams, only the message whose object changed re-renders — provided
 * the consumer keeps untouched messages (and `renderContent`) referentially stable.
 *
 * @param props - {@link ChatMessageItemProps}.
 * @param props.message - The message.
 * @param props.service - The chat service.
 * @param props.labels - The sentences in force.
 * @param props.renderContent - Renders the content; plain text by default.
 * @returns The rendered message.
 */
function ChatMessageItemView({
  message,
  service,
  labels,
  renderContent,
}: Readonly<ChatMessageItemProps>) {
  const waiting = message.status === 'streaming' && message.content === ''

  /** Retries this message: the service checks it failed and moves focus to the field. */
  const handleRetry = () => {
    service.retry(message.id)
  }

  let content: ReactNode
  if (waiting) {
    content = (
      <span className={CHAT_TYPING_CLASS} aria-hidden="true">
        {TYPING_DOTS.map((dot) => (
          <span key={dot} className={CHAT_TYPING_DOT_CLASS} />
        ))}
      </span>
    )
  } else if (renderContent) {
    content = renderContent(message)
  } else {
    content = <p className={CHAT_CONTENT_CLASS}>{message.content}</p>
  }

  return (
    <div
      className={chatMessageVariants({ role: message.role })}
      {...toReactAttributes(service.messageAttrs(message))}
    >
      <span className={CHAT_SPEAKER_CLASS}>{labels.speaker(message.role)}</span>
      {content}
      {message.status === 'error' ? (
        <>
          <p className={CHAT_ERROR_CLASS}>
            <Icon
              name="ExclamationCircle"
              size={ERROR_ICON_SIZE}
              className={CHAT_ERROR_ICON_CLASS}
            />
            {message.error}
          </p>
          <Button
            className={CHAT_RETRY_CLASS}
            variant="outline"
            size="sm"
            icon="ArrowPath"
            onClick={handleRetry}
          >
            {labels.retry}
          </Button>
        </>
      ) : null}
    </div>
  )
}

/** {@link ChatMessageItemView}, memoised on its props. */
export const ChatMessageItem = memo(ChatMessageItemView)

export default ChatMessageItem
