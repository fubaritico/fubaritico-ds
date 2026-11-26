import { useId, useLayoutEffect, useState } from 'react'

import { createChatService } from '@fubaritico/behaviors'

import type {
  ChatLabels,
  ChatMessage,
  ChatOptions,
  ChatService,
} from '@fubaritico/behaviors'

/** The props of `<Chat>` that drive its behaviour service. */
export interface ChatServiceProps {
  /** The conversation. */
  messages: readonly ChatMessage[]
  /** Whether the agent is answering. */
  isStreaming?: boolean
  /** Disables sending and suggestions. */
  disabled?: boolean
  /** Controlled draft. */
  draft?: string
  /** Initial draft when uncontrolled — read once, at creation. */
  defaultDraft?: string
  /** Called with each new draft. */
  onDraftChange?: (draft: string) => void
  /** Called with the trimmed text sent. */
  onSend?: (text: string) => void
  /** Called when the user stops the answer. */
  onStop?: () => void
  /** Called with the id of the failed message retried. */
  onRetry?: (id: string) => void
  /** Called on a non-fatal misuse (a duplicate message id). */
  onWarn?: (message: string) => void
  /** The sentences, to translate. */
  labels?: Partial<ChatLabels>
  /** Px from the end under which the reader counts as at the bottom. */
  bottomThreshold?: number
  /** A service created elsewhere, read once at mount. */
  service?: ChatService
}

/**
 * Projects the props onto service options. `draft` is set only when given: the key's presence is
 * what makes the service controlled. `defaultDraft` and `service` are creation-time only.
 *
 * @param props - The props driving the service.
 * @returns The matching service options.
 */
function toServiceOptions({
  isStreaming,
  draft,
  defaultDraft: _defaultDraft,
  service: _service,
  ...rest
}: ChatServiceProps): Omit<ChatOptions, 'uid'> {
  return {
    ...rest,
    streaming: isStreaming,
    ...(draft === undefined ? {} : { draft }),
  }
}

/**
 * Creates the chat's behaviour service once — or adopts the injected one — and keeps it in sync
 * with the props, before paint. The sync is cheap on every render: the service only notifies when
 * its snapshot actually changes, so new callback identities cost nothing.
 *
 * @param props - {@link ChatServiceProps}.
 * @returns The service, the same instance for the component's whole life.
 */
export function useChatService(props: ChatServiceProps): ChatService {
  // A unique namespace for the thread and field ids.
  const uid = useId()

  // `useState`, not `useMemo`: the instance lives as long as the component, and a StrictMode
  // remount reuses it — so it is never destroyed in a cleanup.
  const [service] = useState(
    () =>
      props.service ??
      createChatService({
        ...toServiceOptions(props),
        uid,
        defaultDraft: props.defaultDraft,
      })
  )

  const options = toServiceOptions(props)
  // Props → service, before paint, so the first painted frame already shows them. Re-run on every
  // render on purpose: the options object is new each time, and `setOptions` is a no-op without a
  // change — cheaper and safer than listing each prop as a dependency.
  useLayoutEffect(() => {
    service.setOptions(options)
  })

  return service
}
