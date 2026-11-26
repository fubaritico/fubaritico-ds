# Chat

A headless conversation with an agent — a log of messages, an empty state with suggestions and a
composer — that knows nothing of AI: it takes `messages` and `isStreaming`, and emits `onSend`,
`onStop` and `onRetry`. Plugging an agent in (an SDK, a `fetch` stream) is an adapter on your side.

## Capabilities

- **A conversation log** (`role="log"`): bubbles on both sides — yours at the inline end, the agent's
  at the inline start — each one preceded, for a screen reader, by its speaker (`You`, `Assistant`).
- **Streaming**: an answer's `content` grows while its `status` is `'streaming'`; typing dots show
  until its first word. The thread **follows** new content while you are at the bottom, **stops** as
  soon as you scroll up to read, and **resumes** when you come back down.
- **Announced once**: a finished answer is read by the status region, in full, once — never token by
  token (`aria-live="off"` on the log, `aria-busy` while it streams). An answer appended whole, or one
  that fails without a stream, is announced too.
- **Composer**: a Textarea that grows with the text (1 to 6 rows by default). **Enter** sends,
  **Shift+Enter** is a new line, Enter while an input method composes (Japanese, Chinese…) only
  confirms the characters. The send button becomes **Stop** while the agent answers.
- **Failure**: a message with `status: 'error'` shows its error (icon + text) and a **Retry** button.
- **Empty state**: an invitation and clickable suggestions; it leaves with the first message.
- **Controlled or not**: the draft is internal by default, or yours (`draft` + `onDraftChange`).
- **Translatable**: every sentence it says or shows through `labels` (English by default).
- **Behaviour service**: the logic lives in `ChatService` (`@fubaritico/behaviors`), framework-free;
  inject your own instance through `service`.

## Import

```tsx
import { Chat } from '@fubaritico/react/Chat'
```

## Basic usage

```tsx
const [messages, setMessages] = useState<ChatMessage[]>([])
const [isStreaming, setIsStreaming] = useState(false)

<Chat
  messages={messages}
  isStreaming={isStreaming}
  onSend={(text) => {
    setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'user', content: text }])
    askTheAgent(text) // appends the answer, grows its content, then sets isStreaming to false
  }}
  onStop={() => abortTheAgent()}
>
  <Chat.Thread />
  <Chat.Composer placeholder="Ask the agent…" />
</Chat>
```

## Variants & options

```tsx
// Empty state with suggestions — a click sends the question
<Chat messages={messages} onSend={send}>
  <Chat.Thread />
  <Chat.Empty>
    <p>Ask the agent about a historical event.</p>
    <Chat.Suggestions>
      <Chat.Suggestion>What was the Treaty of Verdun?</Chat.Suggestion>
      <Chat.Suggestion>Who was Charlemagne?</Chat.Suggestion>
    </Chat.Suggestions>
  </Chat.Empty>
  <Chat.Composer />
</Chat>

// An answer under way: the button is Stop, typing dots until the first word
<Chat
  isStreaming
  messages={[question, { id: 'a1', role: 'assistant', content: '', status: 'streaming' }]}
  onStop={stop}
>
  <Chat.Thread />
  <Chat.Composer />
</Chat>

// A failed answer: its error and a Retry button
<Chat
  messages={[question, { id: 'a1', role: 'assistant', content: '', status: 'error', error: 'The agent is unreachable.' }]}
  onRetry={(id) => retry(id)}
>
  <Chat.Thread />
</Chat>

// Your content renderer (Markdown, links, citations) — no dependency imposed
<Chat.Thread renderContent={(message) => <Markdown>{message.content}</Markdown>} />

// Controlled draft
<Chat messages={messages} draft={draft} onDraftChange={setDraft} onSend={send}>
  <Chat.Composer />
</Chat>

// Translated
<Chat
  messages={messages}
  labels={{
    thread: 'Conversation',
    input: 'Votre question',
    send: 'Envoyer',
    stop: 'Arrêter',
    retry: 'Réessayer',
    speaker: (role) => (role === 'user' ? 'Vous' : 'Agent'),
    answered: (content) => `Réponse : ${content}`,
    failed: (error) => `Erreur : ${error}`,
  }}
/>

// Disabled: field, send button and suggestions
<Chat messages={messages} disabled />
```

## Edge cases

```tsx
// The Chat fills its container: give the container a height, only the thread scrolls
<div style={{ blockSize: '30rem' }}>
  <Chat messages={messages}>…</Chat>
</div>

// A blank draft (spaces, new lines) is never sent; the button is aria-disabled
<Chat.Composer />

// Enter while an answer streams sends nothing — the draft waits for the answer to end

// A service driven from outside the tree (or a stub in a test)
const service = createChatService({ uid: 'support', messages: [] })
<Chat messages={messages} service={service}>…</Chat>
```

## Props / API

**`Chat`**

| Prop              | Type                      | Default | Description                                                     |
| ----------------- | ------------------------- | ------- | --------------------------------------------------------------- |
| `messages`        | `readonly ChatMessage[]`  | —       | The conversation, owned by you.                                 |
| `isStreaming`     | `boolean`                 | `false` | The agent is answering: Stop instead of Send, sending waits.    |
| `disabled`        | `boolean`                 | `false` | Disables the field, the button and the suggestions.             |
| `draft`           | `string`                  | —       | Controlled draft.                                               |
| `defaultDraft`    | `string`                  | `''`    | Initial draft when uncontrolled.                                |
| `onDraftChange`   | `(draft: string) => void` | —       | Each new draft — typed, or emptied by a send.                   |
| `onSend`          | `(text: string) => void`  | —       | The trimmed text sent (Enter, the button, a suggestion).        |
| `onStop`          | `() => void`              | —       | The user stopped the answer.                                    |
| `onRetry`         | `(id: string) => void`    | —       | The user retried a failed message.                              |
| `labels`          | `Partial<ChatLabels>`     | English | Every sentence, to translate.                                   |
| `bottomThreshold` | `number`                  | `24`    | Px from the end under which the reader counts as at the bottom. |
| `onWarn`          | `(message: string) => void`  | —       | A duplicate message id; silent when absent.                           |
| `service`         | `ChatService`             | —       | An injected service, read once at mount.                        |
| _...rest_         | `ComponentProps<'div'>`   | —       | On the root.                                                    |

**`ChatMessage`**: `{ id: string; role: 'user' | 'assistant'; content: string; status?: 'complete' | 'streaming' | 'error'; error?: string }`.

**Parts**: `Chat.Thread` (`renderContent?: (message) => ReactNode`, div props), `Chat.Empty` (div
props), `Chat.Suggestions` (ul props), `Chat.Suggestion` (`children: string`, Button props),
`Chat.Composer` (`placeholder?: string`, `maxRows?: number` = `6`, div props).

## Accessibility

- **Log**: `role="log"`, named by `labels.thread`; a tab stop (`tabindex="0"`) only while it overflows,
  so a keyboard reader can scroll it; `aria-live="off"` and `aria-busy` while streaming, so tokens are
  never read one by one.
- **Status region**: `role="status"`, polite, atomic — says a finished answer (`Assistant: …`) or a
  failure (`Error: …`) once. A repeated identical answer is still read.
- **Speaker**: each message starts with a visually hidden `You` / `Assistant` — the side of the bubble
  is visual only.
- **Field**: a Textarea named by `labels.input`, `enterkeyhint="send"` on touch keyboards.
- **Send / Stop**: an IconButton named `Send` or `Stop`. Never `disabled` — with nothing to send it is
  `aria-disabled="true"` and does nothing, so it keeps the focus when an answer ends.
- **Focus**: after Stop, a suggestion or Retry, focus moves to the field.
- **Error**: icon + text, never colour alone (WCAG 1.4.1); Retry is a real button.

## Notes

> **Warning** — message content comes from the agent: **untrusted**. The default renderer shows it as
> text. A `renderContent` of yours must return React elements; if it produces HTML, sanitise it before
> `dangerouslySetInnerHTML`, and allow only `http:`, `https:` and `mailto:` links.

> **Note** — keep `renderContent` referentially stable (module scope or `useCallback`), and keep the
> messages you do not change as the same objects: each message is memoised, so while an answer
> streams only that answer re-renders.

> **Note** — the Chat holds no conversation: `onSend` only tells you what the user sent. Append it to
> `messages` yourself, then the answer; while it streams, update its `content` and keep `isStreaming`
> true, then set it to `false` — that is what triggers the announcement.

> **Warning** — message `id`s must be unique and stable: they are the React keys and what `onRetry`
> receives. A duplicate is reported to `onWarn` — the chat keeps rendering.

> **Note** — the Chat fills its container (`block-size: 100%`). Without a height on the container, the
> thread never scrolls and the page grows instead.

> **Note** — `onStop` only reports the click: abort your request and set `isStreaming` to `false`; until
> then the button stays Stop.

> **Note** — the field stays editable while the agent answers: the user can prepare the next question,
> Enter just does not send it until the answer ends.
