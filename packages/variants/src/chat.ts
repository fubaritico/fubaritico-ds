import { cva } from 'class-variance-authority'

import type { VariantProps } from 'class-variance-authority'

/** Who wrote a message — drives the side and the colours of its bubble. */
export type ChatMessageRole = 'user' | 'assistant'

/**
 * Resolves a chat message's role into the BEM class names of the native skin
 * (`@fubaritico/styles` → `.ui-chat__message`, `.ui-chat__message--user`, …): the user's bubble at
 * the inline end, the assistant's at the inline start.
 *
 * Pure string output (framework-agnostic): consumed by the React reference and the
 * Stencil / Angular / Vue packages alike.
 *
 * @param props - Message options.
 * @param props.role - Who wrote the message; defaults to `'assistant'`.
 * @returns The space-separated BEM class string for the resolved role.
 */
export const chatMessageVariants = cva('ui-chat__message', {
  variants: {
    role: {
      user: 'ui-chat__message--user',
      assistant: 'ui-chat__message--assistant',
    },
  },
  defaultVariants: {
    role: 'assistant',
  },
})

/** Variant props inferred from {@link chatMessageVariants}. */
export type ChatMessageVariantProps = VariantProps<typeof chatMessageVariants>

/** BEM block class of the chat root (`.ui-chat` — a column: thread, empty state, composer). */
export const CHAT_CLASS = 'ui-chat'

/** BEM element class of the conversation log (`.ui-chat__thread` — the part that scrolls). */
export const CHAT_THREAD_CLASS = 'ui-chat__thread'

/** BEM element class of a message's text (`.ui-chat__content` — keeps the typed line breaks). */
export const CHAT_CONTENT_CLASS = 'ui-chat__content'

/** BEM element class of the screen-reader-only speaker before a message (`.ui-chat__speaker`). */
export const CHAT_SPEAKER_CLASS = 'ui-chat__speaker'

/** BEM element class of a failed message's error line (`.ui-chat__error` — icon + text). */
export const CHAT_ERROR_CLASS = 'ui-chat__error'

/**
 * BEM element class of the icon before a failed message's error (`.ui-chat__error-icon` — one line
 * tall, so it sits on the first line however many the error wraps to).
 */
export const CHAT_ERROR_ICON_CLASS = 'ui-chat__error-icon'

/** BEM element class of a failed message's retry button (`.ui-chat__retry`). */
export const CHAT_RETRY_CLASS = 'ui-chat__retry'

/** BEM element class of the typing dots of an answer not started yet (`.ui-chat__typing`). */
export const CHAT_TYPING_CLASS = 'ui-chat__typing'

/** BEM element class of one typing dot (`.ui-chat__typing-dot`). */
export const CHAT_TYPING_DOT_CLASS = 'ui-chat__typing-dot'

/** BEM element class of the empty state (`.ui-chat__empty`). */
export const CHAT_EMPTY_CLASS = 'ui-chat__empty'

/** BEM element class of the suggestion list (`.ui-chat__suggestions`). */
export const CHAT_SUGGESTIONS_CLASS = 'ui-chat__suggestions'

/** BEM element class of the composer (`.ui-chat__composer` — the field and the button). */
export const CHAT_COMPOSER_CLASS = 'ui-chat__composer'

/** BEM element class mixed onto the composer's Textarea (`.ui-chat__input` — it fills the row). */
export const CHAT_INPUT_CLASS = 'ui-chat__input'

/** BEM element class mixed onto the send / stop IconButton (`.ui-chat__action`). */
export const CHAT_ACTION_CLASS = 'ui-chat__action'

/** BEM element class of the polite status region, screen-reader only (`.ui-chat__status`). */
export const CHAT_STATUS_CLASS = 'ui-chat__status'
