/** Who wrote a message. */
export type ChatRole = 'user' | 'assistant'

/**
 * Where a message stands: `'complete'` (the default), `'streaming'` while the agent is still writing
 * it, `'error'` when it failed — the message then shows its error and a retry.
 */
export type ChatMessageStatus = 'complete' | 'streaming' | 'error'

/**
 * One message of the conversation. The consumer owns the list: it appends the user's message on
 * `onSend`, then the agent's answer, whose `content` grows while it streams.
 */
export interface ChatMessage {
  /** Stable identifier — the key of the rendered message and the argument of `onRetry`. */
  id: string
  /** Who wrote it. */
  role: ChatRole
  /** The text; it grows while `status` is `'streaming'`. */
  content: string
  /** Where the message stands; defaults to `'complete'`. */
  status?: ChatMessageStatus
  /** What went wrong, shown under an `'error'` message. */
  error?: string
}

/** The sentences the component says or shows, to translate. English by default. */
export interface ChatLabels {
  /** Accessible name of the conversation log; defaults to `Conversation`. */
  thread: string
  /** Accessible name of the message field; defaults to `Message`. */
  input: string
  /** Accessible name of the send button; defaults to `Send`. */
  send: string
  /** Accessible name of the button while the agent answers; defaults to `Stop`. */
  stop: string
  /** Text of the button under a failed message; defaults to `Retry`. */
  retry: string
  /** Who wrote a message, read before it by a screen reader; defaults to `You` / `Assistant`. */
  speaker: (role: ChatRole) => string
  /** Announced when an answer has finished; defaults to `Assistant: <content>`. */
  answered: (content: string) => string
  /** Announced when an answer fails; defaults to `Error: <error>`. */
  failed: (error: string) => string
}

/** A DOM focus move the adapter performs when `focusToken` changes. */
export type ChatFocusTarget = 'input'

/** Scroll position of the thread, as the adapter measures it. */
export interface ChatScrollMetrics {
  /** The element's `scrollTop`. */
  scrollTop: number
  /** The element's `scrollHeight`. */
  scrollHeight: number
  /** The element's `clientHeight`. */
  clientHeight: number
}

/**
 * Immutable snapshot of the service. A new reference is created on every change and only then, so
 * it plugs directly into any framework's external-store subscription.
 */
export interface ChatSnapshot {
  /** The conversation, as the consumer gave it. */
  messages: readonly ChatMessage[]
  /** The text being typed in the field. */
  draft: string
  /** Whether the agent is answering: the send button is a stop button. */
  streaming: boolean
  /** Whether the whole chat is disabled. */
  disabled: boolean
  /** Whether a send would go through: a non-blank draft, no answer under way, not disabled. */
  canSend: boolean
  /** Whether the conversation has no message yet — the empty state shows. */
  empty: boolean
  /** Whether the thread overflows and holds messages — only then is it a tab stop. */
  scrollable: boolean
  /** Whether the thread follows new content: `true` while the reader is at the bottom. */
  stickToBottom: boolean
  /**
   * Incremented when the thread must be scrolled to its end. An adapter scrolls when the token
   * CHANGES, never merely because `stickToBottom` is true.
   */
  scrollToken: number
  /** What the polite status region says: a finished answer or a failure, once. */
  announcement: string
  /** Where the next focus move goes, when `focusToken` changes. */
  focusTarget: ChatFocusTarget | null
  /** Incremented on an explicit focus request (after Stop, after a suggestion, after Retry). */
  focusToken: number
  /**
   * The sentences in force — the consumer's, completed by the English defaults. A new reference
   * only when the `labels` option changes, so a part showing a label re-renders on a language switch.
   */
  labels: ChatLabels
}

/** Options of a {@link ChatService}. Every one may be changed later through `setOptions`. */
export interface ChatOptions {
  /**
   * Namespace of the generated ids. Inject a value unique per instance (your framework's id
   * generator): the service keeps no global counter.
   */
  uid: string
  /** The conversation. */
  messages: readonly ChatMessage[]
  /** Whether the agent is answering; defaults to `false`. */
  streaming?: boolean
  /** Disables sending and suggestions; defaults to `false`. */
  disabled?: boolean
  /**
   * Controlled draft. The **presence** of the key means controlled. Absent or `undefined` =
   * uncontrolled, starting from `defaultDraft`.
   */
  draft?: string
  /** Initial draft when uncontrolled; defaults to `''`. */
  defaultDraft?: string
  /** Called with each new draft — typed, or emptied by a send. */
  onDraftChange?: (draft: string) => void
  /** Called with the trimmed text the user sends (Enter, the send button or a suggestion). */
  onSend?: (text: string) => void
  /** Called when the user stops the answer under way. */
  onStop?: () => void
  /** Called with the id of the failed message the user retries. */
  onRetry?: (id: string) => void
  /**
   * Distance from the end, in px, under which the reader counts as "at the bottom"; defaults to
   * `24`. Absorbs sub-pixel rounding and the last line being half visible.
   */
  bottomThreshold?: number
  /** The sentences, to translate; each one missing keeps its English default. */
  labels?: Partial<ChatLabels>
  /** Called on a non-fatal misuse (e.g. a duplicate message id). Silent when absent. */
  onWarn?: (message: string) => void
}
