// Conversation with an agent — CSS-free subpath (no Tailwind leak in Storybook).
import { useEffect, useRef, useState } from 'react'

import { Chat } from '@fubaritico/react/Chat'

import type { ChatMessage } from '@fubaritico/react/Chat'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'

/** What the fake agent answers, whatever the question: a short account of a historical event. */
const ANSWER =
  'The Treaty of Verdun was signed in August 843 by the three surviving sons of Louis the Pious, ' +
  'grandsons of Charlemagne: Lothair I, Louis the German and Charles the Bald.\n\n' +
  'It ended three years of civil war by dividing the Carolingian Empire into three kingdoms: West ' +
  'Francia for Charles, East Francia for Louis, and a long Middle Francia, from the North Sea to ' +
  'Italy, for Lothair, who kept the imperial title.\n\n' +
  'Historians often read it as the first sketch of the future France and Germany.'

/** A question containing this word makes the fake agent fail half-way, to show the error state. */
const FAILING_WORD = 'error'

/** What the fake agent says when it fails. */
const FAILURE = 'The agent is unreachable. Check your connection.'

/** Delay before the first word, in ms — the agent "thinks", the typing dots show. */
const THINKING_DELAY = 700

/** Delay between two streamed words, in ms. */
const WORD_DELAY = 45

/** Width of a story frame: a narrow side panel, as in Atlas. */
const FRAME_WIDTH = '26rem'

/** Height of a story frame: the Chat fills it and only its thread scrolls. */
const FRAME_HEIGHT = '30rem'

/** The question every static state of the Showcase answers. */
const QUESTION: ChatMessage = {
  id: 'q1',
  role: 'user',
  content: 'What was the Treaty of Verdun?',
}

/**
 * Applies a change to one message, leaving the others as the same objects (they stay memoised).
 *
 * @param messages - The conversation.
 * @param id - The message to change.
 * @param patch - The fields to change.
 * @returns The new conversation.
 */
const patchMessage = (
  messages: ChatMessage[],
  id: string,
  patch: Partial<ChatMessage>
): ChatMessage[] =>
  messages.map((message) =>
    message.id === id ? { ...message, ...patch } : message
  )

/** What {@link streamAnswer} needs from its host — the story's state and timer. */
interface StreamHost {
  /** Changes the answer being written. */
  patch: (patch: Partial<ChatMessage>) => void
  /** Ends the stream: the Chat leaves its streaming state. */
  end: () => void
  /** Runs the next step after a delay, keeping its handle so Stop can cancel it. */
  schedule: (step: () => void, delay: number) => void
}

/**
 * Writes {@link ANSWER} word by word into the host's answer, after a thinking delay — or fails a
 * third of the way.
 *
 * @param host - Where the words go, and the timer.
 * @param fail - Whether this answer fails.
 */
function streamAnswer(host: StreamHost, fail: boolean) {
  const words = ANSWER.split(' ')
  const failAt = fail ? Math.floor(words.length / 3) : -1
  let index = 0

  /** Writes the next word — or fails, or ends. */
  const tick = () => {
    if (index === failAt) {
      host.patch({ status: 'error', error: FAILURE })
      host.end()
      return
    }
    index++
    const done = index === words.length
    host.patch({
      content: words.slice(0, index).join(' '),
      status: done ? 'complete' : 'streaming',
    })
    if (done) host.end()
    else host.schedule(tick, WORD_DELAY)
  }

  host.schedule(tick, THINKING_DELAY)
}

/**
 * A stand-in for a real agent: streams {@link ANSWER} word by word, can be stopped, fails when the
 * question contains {@link FAILING_WORD}, and retries. It returns exactly what a real adapter (an
 * SDK, a fetch stream) hands the Chat: `messages`, `isStreaming` and the callbacks.
 *
 * @returns The conversation, the streaming flag and the Chat's callbacks.
 */
function useFakeAgent() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const counter = useRef(0)

  // Stops any pending word when the story unmounts.
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    []
  )

  /**
   * Appends an empty answer and streams {@link ANSWER} into it.
   *
   * @param fail - Whether this answer fails a third of the way.
   */
  const answer = (fail: boolean) => {
    counter.current++
    const id = `a${String(counter.current)}`
    setMessages((current) => [
      ...current,
      { id, role: 'assistant', content: '', status: 'streaming' },
    ])
    setIsStreaming(true)
    streamAnswer(
      {
        patch: (patch) => {
          setMessages((current) => patchMessage(current, id, patch))
        },
        end: () => {
          setIsStreaming(false)
        },
        schedule: (step, delay) => {
          timer.current = setTimeout(step, delay)
        },
      },
      fail
    )
  }

  return {
    messages,
    isStreaming,
    /**
     * Appends the user's question, then answers it.
     *
     * @param text - The question.
     */
    onSend: (text: string) => {
      counter.current++
      setMessages((current) => [
        ...current,
        { id: `q${String(counter.current)}`, role: 'user', content: text },
      ])
      answer(text.toLowerCase().includes(FAILING_WORD))
    },
    /**
     * Ends the stream where it is: a partial answer stays, complete; an answer stopped before its
     * first word leaves the thread.
     */
    onStop: () => {
      if (timer.current) clearTimeout(timer.current)
      setMessages((current) =>
        current
          .filter(
            (message) =>
              message.status !== 'streaming' || message.content !== ''
          )
          .map((message) =>
            message.status === 'streaming'
              ? { ...message, status: 'complete' }
              : message
          )
      )
      setIsStreaming(false)
    },
    /**
     * Drops the failed answer and answers again — successfully this time.
     *
     * @param id - The failed message.
     */
    onRetry: (id: string) => {
      setMessages((current) => current.filter((message) => message.id !== id))
      answer(false)
    },
  }
}

/**
 * The Chat wired to the fake agent, with an empty state offering three questions.
 *
 * @returns The live chat.
 */
function FakeAgentChat() {
  const agent = useFakeAgent()
  return (
    <Chat {...agent}>
      <Chat.Thread />
      <Chat.Empty>
        <p>Ask the agent about a historical event.</p>
        <Chat.Suggestions>
          <Chat.Suggestion>What was the Treaty of Verdun?</Chat.Suggestion>
          <Chat.Suggestion>Who was Charlemagne?</Chat.Suggestion>
          <Chat.Suggestion>Show me an error</Chat.Suggestion>
        </Chat.Suggestions>
      </Chat.Empty>
      <Chat.Composer placeholder="Ask the agent…" />
    </Chat>
  )
}

/**
 * A fixed-size frame: the Chat fills its container and only the thread scrolls.
 *
 * @param props - The frame's content.
 * @param props.children - The chat.
 * @param props.title - A caption above the frame.
 * @returns The framed chat.
 */
function Frame({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <figure
      style={{
        margin: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
      }}
    >
      {title ? <figcaption>{title}</figcaption> : null}
      <div
        style={{
          inlineSize: FRAME_WIDTH,
          blockSize: FRAME_HEIGHT,
          border: '1px solid var(--color-border)',
        }}
      >
        {children}
      </div>
    </figure>
  )
}

/**
 * A static chat showing one state, with the composer.
 *
 * @param props - The state.
 * @param props.messages - The conversation.
 * @param props.isStreaming - Whether an answer streams.
 * @returns The chat.
 */
function StaticChat({
  messages,
  isStreaming = false,
}: {
  messages: ChatMessage[]
  isStreaming?: boolean
}) {
  return (
    <Chat messages={messages} isStreaming={isStreaming}>
      <Chat.Thread />
      <Chat.Composer placeholder="Ask the agent…" />
    </Chat>
  )
}

/**
 * Chat — a headless conversation with an agent: a `role="log"` thread of bubbles (the user's at the
 * end, the agent's at the start), an empty state with suggestions, a composer whose send button
 * becomes Stop while the agent answers. No AI SDK: it takes `messages` + `isStreaming` and emits
 * `onSend` / `onStop` / `onRetry`. Enter sends, Shift+Enter is a new line; a finished answer is
 * announced once, never token by token.
 */
const meta = {
  title: 'Reference/Chat',
  component: Chat,
  tags: ['autodocs'],
  args: { messages: [] },
  argTypes: {
    messages: { table: { disable: true } }, // the conversation — driven by the fake agent
    onSend: { table: { disable: true } },
    onStop: { table: { disable: true } },
    onRetry: { table: { disable: true } },
    onDraftChange: { table: { disable: true } },
    onWarn: { table: { disable: true } },
    service: { table: { disable: true } },
  },
} satisfies Meta<typeof Chat>

export default meta

type Story = StoryObj<typeof meta>

/**
 * A live conversation with a fake agent: ask anything (or click a suggestion) and it streams an
 * account of the Treaty of Verdun. Stop it half-way; ask something with "error" to see a failure
 * and retry it. Scroll up while it writes: the thread stops following until you come back down.
 */
export const Playground: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Frame>
      <FakeAgentChat />
    </Frame>
  ),
}

/** Every state side by side — empty, conversation, answer starting, streaming, failed. */
export const Showcase: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem' }}>
      <Frame title="Empty, with suggestions">
        <Chat messages={[]}>
          <Chat.Thread />
          <Chat.Empty>
            <p>Ask the agent about a historical event.</p>
            <Chat.Suggestions>
              <Chat.Suggestion>What was the Treaty of Verdun?</Chat.Suggestion>
              <Chat.Suggestion>Who was Charlemagne?</Chat.Suggestion>
            </Chat.Suggestions>
          </Chat.Empty>
          <Chat.Composer placeholder="Ask the agent…" />
        </Chat>
      </Frame>
      <Frame title="A conversation">
        <StaticChat
          messages={[
            QUESTION,
            { id: 'a1', role: 'assistant', content: ANSWER },
          ]}
        />
      </Frame>
      <Frame title="The answer is starting (Stop)">
        <StaticChat
          isStreaming
          messages={[
            QUESTION,
            { id: 'a1', role: 'assistant', content: '', status: 'streaming' },
          ]}
        />
      </Frame>
      <Frame title="Streaming">
        <StaticChat
          isStreaming
          messages={[
            QUESTION,
            {
              id: 'a1',
              role: 'assistant',
              content: ANSWER.slice(0, 120),
              status: 'streaming',
            },
          ]}
        />
      </Frame>
      <Frame title="A failed answer (Retry)">
        <StaticChat
          messages={[
            QUESTION,
            {
              id: 'a1',
              role: 'assistant',
              content: ANSWER.slice(0, 80),
              status: 'error',
              error: FAILURE,
            },
          ]}
        />
      </Frame>
    </div>
  ),
}
