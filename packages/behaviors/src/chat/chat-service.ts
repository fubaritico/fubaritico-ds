import { slug } from '../internal/ids.js'
import { hasModifier } from '../internal/keys.js'
import { Store } from '../internal/store.js'

import type {
  ChatLabels,
  ChatMessage,
  ChatOptions,
  ChatScrollMetrics,
  ChatSnapshot,
} from './types.js'
import type { DomAttributes, KeyboardLike } from '../common/types.js'

/** The English sentences; each one a consumer leaves out of `labels` keeps its default. */
const DEFAULT_LABELS: ChatLabels = {
  thread: 'Conversation',
  input: 'Message',
  send: 'Send',
  stop: 'Stop',
  retry: 'Retry',
  speaker: (role) => (role === 'user' ? 'You' : 'Assistant'),
  answered: (content) => `Assistant: ${content}`,
  failed: (error) => `Error: ${error}`,
}

/** Default distance from the end, in px, under which the reader counts as at the bottom. */
const DEFAULT_BOTTOM_THRESHOLD = 24

/** Appended to repeat an identical announcement: a live region does not re-read the same text. */
const NBSP = '\u00a0'

/**
 * Chat behaviour as a framework-agnostic service: the draft (controlled or not), sending — Enter,
 * the send button, a suggestion — and its refusals (blank, an answer under way, disabled), stopping
 * an answer, retrying a failed message, following new content while the reader is at the bottom,
 * announcing a finished answer once, and the ARIA attributes of the log, the field and the button.
 * The conversation itself belongs to the consumer: the service only reads it. Framework adapters
 * only render, measure the scroll and wire lifecycles.
 */
export class ChatService extends Store<ChatSnapshot> {
  private opts: ChatOptions
  /** `true` while the parent drives `draft`. */
  private controlled: boolean
  /** The draft when uncontrolled; mirrors `opts.draft` when controlled. */
  private draftValue: string

  /** The `labels` option last resolved, and its resolution — recomputed only when it changes. */
  private labelsSource: Partial<ChatLabels> | undefined
  private resolvedLabels: ChatLabels

  private stick = true
  private scrollable = false
  private scrollToken = 0
  private announcement = ''
  /** The answer read last — id, status and text — so the same answer is never read twice. */
  private announced: Pick<ChatMessage, 'id' | 'status' | 'content'> | null =
    null
  private focusRequested = false
  private focusToken = 0

  /**
   * @param options - Initial options; `uid` and `messages` are required.
   */
  constructor(options: ChatOptions) {
    super()
    this.opts = options
    this.controlled = options.draft !== undefined
    this.draftValue = options.draft ?? options.defaultDraft ?? ''
    this.labelsSource = options.labels
    this.resolvedLabels = { ...DEFAULT_LABELS, ...options.labels }
    // The conversation present at creation is history, not news: it is never announced.
    this.markAnnounced(this.lastAnswer())
    this.checkContract()
  }

  // ---------- reading ----------

  /**
   * Builds the snapshot from the private state.
   *
   * @returns The immutable snapshot.
   */
  protected createSnapshot(): ChatSnapshot {
    const streaming = this.opts.streaming === true
    const disabled = this.opts.disabled === true
    return {
      messages: this.opts.messages,
      draft: this.draftValue,
      streaming,
      disabled,
      canSend: this.draftValue.trim() !== '' && !streaming && !disabled,
      empty: this.opts.messages.length === 0,
      scrollable: this.scrollable && this.opts.messages.length > 0,
      stickToBottom: this.stick,
      scrollToken: this.scrollToken,
      announcement: this.announcement,
      focusTarget: this.focusRequested ? 'input' : null,
      focusToken: this.focusToken,
      labels: this.resolvedLabels,
    }
  }

  /**
   * The sentences in force: the consumer's, completed by the English defaults.
   *
   * @returns Every label.
   */
  labels(): ChatLabels {
    return this.resolvedLabels
  }

  /**
   * DOM id of the conversation log.
   *
   * @returns The thread id.
   */
  threadId(): string {
    return `chat-${slug(this.opts.uid)}-thread`
  }

  /**
   * DOM id of the message field.
   *
   * @returns The input id.
   */
  inputId(): string {
    return `chat-${slug(this.opts.uid)}-input`
  }

  // ---------- options ----------

  /**
   * Applies changed props — the single entry point that keeps the controlled mode in sync. Notifies
   * only when the snapshot actually changes, so a new callback identity on every render costs
   * nothing. An answer is announced here, once — when it stops streaming, or when it arrives whole
   * or fails without a stream; new content while the reader is at the bottom requests a scroll.
   *
   * @param patch - The options to change. `'draft' in patch` tells an absent prop from `undefined`.
   */
  setOptions(patch: Partial<ChatOptions>): void {
    const before = this.getState()
    const uidChanged = patch.uid !== undefined && patch.uid !== this.opts.uid
    this.opts = { ...this.opts, ...patch }
    if ('draft' in patch) this.controlled = patch.draft !== undefined
    if (this.controlled) this.draftValue = this.opts.draft ?? ''
    if (this.opts.labels !== this.labelsSource) {
      this.labelsSource = this.opts.labels
      this.resolvedLabels = { ...DEFAULT_LABELS, ...this.opts.labels }
    }

    const messagesChanged = this.opts.messages !== before.messages
    if (messagesChanged) this.checkContract()
    if (messagesChanged && this.stick) this.scrollToken++
    const streaming = this.opts.streaming === true
    if (before.streaming && !streaming) this.announceSettled()
    else if (!before.streaming && !streaming && messagesChanged) {
      this.announceDelivered(before.messages)
    }

    this.commitIfChanged(
      before,
      (b, a) =>
        uidChanged ||
        b.messages !== a.messages ||
        b.draft !== a.draft ||
        b.streaming !== a.streaming ||
        b.disabled !== a.disabled ||
        b.scrollToken !== a.scrollToken ||
        b.scrollable !== a.scrollable ||
        b.announcement !== a.announcement ||
        b.labels !== a.labels
    )
  }

  // ---------- draft and sending ----------

  /**
   * Records what the user typed.
   *
   * @param draft - The field's new text.
   */
  setDraft(draft: string): void {
    if (draft === this.draftValue) return
    if (!this.controlled) {
      this.draftValue = draft
      this.commit()
    }
    this.opts.onDraftChange?.(draft)
  }

  /**
   * Sends a message: the draft, or a given text (a suggestion). Refused — and `false` — when the text
   * is blank, an answer is under way or the chat is disabled. A sent draft empties the field; a sent
   * suggestion moves focus to the field, since the suggestions leave with the empty state.
   *
   * @param text - The text to send instead of the draft.
   * @returns Whether the message went out.
   */
  send(text?: string): boolean {
    const fromDraft = text === undefined
    const message = (fromDraft ? this.draftValue : text).trim()
    if (
      message === '' ||
      this.opts.streaming === true ||
      this.opts.disabled === true
    ) {
      return false
    }
    this.stick = true
    this.scrollToken++
    if (fromDraft && !this.controlled) this.draftValue = ''
    if (!fromDraft) this.requestFocus()
    this.commit()
    if (fromDraft) this.opts.onDraftChange?.('')
    this.opts.onSend?.(message)
    return true
  }

  /**
   * Stops the answer under way and moves focus back to the field. The consumer ends the stream and
   * sets `streaming` back to `false`. Ignored — and `false` — when nothing streams.
   *
   * @returns Whether a stop was requested.
   */
  stop(): boolean {
    if (this.opts.streaming !== true) return false
    this.requestFocus()
    this.commit()
    this.opts.onStop?.()
    return true
  }

  /**
   * The send button's action: stop while an answer streams, send otherwise.
   *
   * @returns Whether something happened.
   */
  pressAction(): boolean {
    return this.opts.streaming === true ? this.stop() : this.send()
  }

  /**
   * Retries a failed message. Ignored — and `false` — for an unknown or non-failed message, while an
   * answer streams, or when disabled.
   *
   * @param id - The failed message's id.
   * @returns Whether the retry was requested.
   */
  retry(id: string): boolean {
    const message = this.opts.messages.find((candidate) => candidate.id === id)
    if (
      message?.status !== 'error' ||
      this.opts.streaming === true ||
      this.opts.disabled === true
    ) {
      return false
    }
    this.stick = true
    this.scrollToken++
    // The failed message — and the Retry button holding the focus — is about to change or leave.
    this.requestFocus()
    this.commit()
    this.opts.onRetry?.(id)
    return true
  }

  /**
   * Keyboard of the message field: Enter sends, Shift+Enter is a new line. Enter is left alone while
   * an input method composes (it confirms the characters), with Alt / Ctrl / Meta (a shortcut), or
   * when another handler took it. While an answer streams, Enter is consumed and sends nothing.
   *
   * @param event - The keydown, or anything shaped like it.
   * @returns Whether the key was consumed.
   */
  handleKeydown(event: KeyboardLike): boolean {
    if (
      event.key !== 'Enter' ||
      event.shiftKey === true ||
      event.isComposing === true ||
      event.defaultPrevented === true ||
      hasModifier(event)
    ) {
      return false
    }
    event.preventDefault?.()
    this.send()
    return true
  }

  // ---------- scroll ----------

  /**
   * Updates whether the reader is at the bottom, and whether the thread overflows, from its scroll
   * measures. Reading back up stops the following; coming back to the end resumes it. The adapter
   * calls it on scroll and after each render (new content may overflow without a scroll event).
   * Non-finite measures are ignored.
   *
   * @param metrics - The thread's scroll measures.
   */
  setScrollMetrics(metrics: ChatScrollMetrics): void {
    const { scrollTop, scrollHeight, clientHeight } = metrics
    if (![scrollTop, scrollHeight, clientHeight].every(Number.isFinite)) {
      this.opts.onWarn?.(
        `[chat:${this.opts.uid}] ignored non-finite scroll metrics`
      )
      return
    }
    const threshold = this.opts.bottomThreshold ?? DEFAULT_BOTTOM_THRESHOLD
    const atBottom = scrollHeight - scrollTop - clientHeight <= threshold
    const scrollable = scrollHeight > clientHeight
    if (atBottom === this.stick && scrollable === this.scrollable) return
    this.stick = atBottom
    this.scrollable = scrollable
    this.commit()
  }

  // ---------- attributes ----------

  /**
   * Attributes of the conversation log. `aria-live="off"`: a streamed answer is never read token by
   * token — the status region announces it once finished. A tab stop only while it overflows: a
   * keyboard reader then scrolls it; empty or short, it would be a stop with nothing to do.
   *
   * @returns The thread's DOM attributes.
   */
  threadAttrs(): DomAttributes {
    return {
      id: this.threadId(),
      role: 'log',
      'aria-live': 'off',
      'aria-busy': this.opts.streaming === true ? 'true' : undefined,
      'aria-label': this.labels().thread,
      tabindex: this.getState().scrollable ? 0 : undefined,
    }
  }

  /**
   * Attributes of one message: busy while it streams.
   *
   * @param message - The message.
   * @returns The message's DOM attributes.
   */
  messageAttrs(message: ChatMessage): DomAttributes {
    return {
      'aria-busy': message.status === 'streaming' ? 'true' : undefined,
    }
  }

  /**
   * Attributes of the message field.
   *
   * @returns The input's DOM attributes.
   */
  inputAttrs(): DomAttributes {
    return {
      id: this.inputId(),
      'aria-label': this.labels().input,
      enterkeyhint: 'send',
    }
  }

  /**
   * Attributes of the send / stop button. Never `disabled`: a disabled button drops the focus it
   * holds when the answer ends — `aria-disabled` keeps it reachable and says it does nothing.
   *
   * @returns The button's DOM attributes.
   */
  actionAttrs(): DomAttributes {
    const { streaming, canSend } = this.getState()
    const labels = this.labels()
    return {
      'aria-label': streaming ? labels.stop : labels.send,
      'aria-disabled': !streaming && !canSend ? 'true' : undefined,
    }
  }

  /**
   * Attributes of the polite status region that announces a finished or failed answer.
   *
   * @returns The status region's DOM attributes.
   */
  statusAttrs(): DomAttributes {
    return { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }
  }

  // ---------- internals ----------

  /** Announces the last answer — its text, or its error — once it stops streaming. */
  private announceSettled(): void {
    const last = this.lastAnswer()
    if (last) this.announceAnswer(last)
  }

  /**
   * Announces an answer that came without a stream: a new one delivered whole, or one that has just
   * failed. A history the consumer reorders or trims (a retried message removed), or loads at once
   * into an empty chat, says nothing.
   *
   * @param previous - The conversation before this update.
   */
  private announceDelivered(previous: readonly ChatMessage[]): void {
    const last = this.lastAnswer()
    if (!last || last.status === 'streaming') return
    if (previous.length === 0 && this.opts.messages.length > 1) {
      this.markAnnounced(last)
      return
    }
    const before = previous.find((message) => message.id === last.id)
    const arrived = before === undefined
    const failed =
      before !== undefined &&
      before.status !== 'error' &&
      last.status === 'error'
    if (arrived || failed) this.announceAnswer(last)
  }

  /**
   * The last message of the agent.
   *
   * @returns It, or `undefined` when the agent has not spoken.
   */
  private lastAnswer(): ChatMessage | undefined {
    const messages = this.opts.messages
    for (let index = messages.length - 1; index >= 0; index--) {
      if (messages[index].role === 'assistant') return messages[index]
    }
    return undefined
  }

  /**
   * Announces an answer: its text, or its error when it failed. Says nothing for an answer already
   * read (a stream stopped before any new answer) or an empty one (stopped before the first word).
   *
   * @param message - The agent's message.
   */
  private announceAnswer(message: ChatMessage): void {
    const { announced } = this
    if (
      announced?.id === message.id &&
      announced.status === message.status &&
      announced.content === message.content
    ) {
      return
    }
    if (message.status !== 'error' && message.content.trim() === '') return
    this.markAnnounced(message)
    const labels = this.resolvedLabels
    this.announce(
      message.status === 'error'
        ? labels.failed(message.error ?? '')
        : labels.answered(message.content)
    )
  }

  /**
   * Sets the status region's sentence, without notifying. An identical sentence would not be
   * re-read: a trailing no-break space alternates.
   *
   * @param sentence - What the status region says.
   */
  private announce(sentence: string): void {
    this.announcement =
      sentence === this.announcement.replace(NBSP, '') &&
      !this.announcement.endsWith(NBSP)
        ? sentence + NBSP
        : sentence
  }

  /**
   * Records an answer as read.
   *
   * @param message - The answer, or `undefined` when the agent has not spoken.
   */
  private markAnnounced(message: ChatMessage | undefined): void {
    this.announced = message
      ? { id: message.id, status: message.status, content: message.content }
      : null
  }

  /** Requests a focus move to the field, without notifying. */
  private requestFocus(): void {
    this.focusRequested = true
    this.focusToken++
  }

  /** Warns about a duplicate message id — the key of a rendered message and of `onRetry`. */
  private checkContract(): void {
    const warn = this.opts.onWarn
    if (!warn) return
    const seen = new Set<string>()
    for (const { id } of this.opts.messages) {
      if (seen.has(id))
        warn(`[chat:${this.opts.uid}] duplicate message id: ${id}`)
      seen.add(id)
    }
  }
}

/**
 * Creates a {@link ChatService}.
 *
 * @param options - Initial options; `uid` and `messages` are required.
 * @returns A new service instance.
 */
export function createChatService(options: ChatOptions): ChatService {
  return new ChatService(options)
}
