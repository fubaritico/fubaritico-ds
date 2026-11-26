import { render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import Chat from './Chat'

import type { ChatMessage } from './Chat'

// Real Chromium with the real skin: the thread's scroll geometry, the scroll events and the focus
// of an aria-disabled button exist in a browser only.

/**
 * A conversation long enough to overflow a short thread.
 *
 * @param count - Number of messages.
 * @returns The messages, alternating user and assistant.
 */
const conversation = (count: number): ChatMessage[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `m${String(index)}`,
    role: index % 2 === 0 ? 'user' : 'assistant',
    content: `Message ${String(index)} about the Carolingian empire.`,
  }))

/**
 * A chat in a 240px-tall box, so the thread scrolls.
 *
 * @param props - The messages and the streaming flag.
 * @param props.messages - The conversation.
 * @param props.isStreaming - Whether an answer streams.
 * @returns The element to render.
 */
const ChatBox = ({
  messages,
  isStreaming = false,
}: {
  messages: ChatMessage[]
  isStreaming?: boolean
}) => (
  <div style={{ blockSize: '240px' }}>
    <Chat messages={messages} isStreaming={isStreaming}>
      <Chat.Thread />
      <Chat.Composer />
    </Chat>
  </div>
)

const log = () => screen.getByRole('log')

/**
 * Distance between the reader and the end of the thread.
 *
 * @param element - The thread.
 * @returns The px left below the visible area.
 */
const below = (element: HTMLElement) =>
  element.scrollHeight - element.scrollTop - element.clientHeight

/**
 * Scrolls the thread and waits for its scroll event to be handled.
 *
 * @param element - The thread.
 * @param top - The new `scrollTop`.
 */
async function scrollTo(element: HTMLElement, top: number) {
  const scrolled = new Promise((resolve) => {
    element.addEventListener('scroll', resolve, { once: true })
  })
  element.scrollTop = top
  await scrolled
}

describe('Chat (browser)', () => {
  describe('happy path', () => {
    it('opens a long conversation at its end', () => {
      render(<ChatBox messages={conversation(20)} />)
      expect(log().scrollHeight).toBeGreaterThan(log().clientHeight)
      expect(below(log())).toBeLessThanOrEqual(1)
    })

    it('follows a streamed answer while the reader is at the bottom', () => {
      const messages = conversation(20)
      const { rerender } = render(<ChatBox messages={messages} isStreaming />)
      rerender(
        <ChatBox
          isStreaming
          messages={[
            ...messages,
            {
              id: 'new',
              role: 'assistant',
              content: 'A long new answer.\n'.repeat(6),
            },
          ]}
        />
      )
      expect(below(log())).toBeLessThanOrEqual(1)
    })
  })

  describe('variants', () => {
    it.each([
      ['ltr', 'right', 'left'],
      ['rtl', 'left', 'right'],
    ] as const)(
      'gives each bubble its tail on the writer side (%s)',
      (dir, userSide, assistantSide) => {
        const { container } = render(
          <div dir={dir} style={{ blockSize: '240px' }}>
            <Chat messages={conversation(2)}>
              <Chat.Thread />
            </Chat>
          </div>
        )
        const [user, assistant] = container.querySelectorAll('.ui-chat__message')
        const tail = (bubble: Element) => getComputedStyle(bubble, '::after')
        const size = tail(user).width
        expect(Number.parseFloat(size)).toBeGreaterThan(0)
        expect(tail(user)[userSide]).toBe(`-${size}`)
        expect(tail(assistant)[assistantSide]).toBe(`-${size}`)
        expect(tail(user).backgroundColor).toBe(
          getComputedStyle(user).backgroundColor
        )
      }
    )

    it('stops following once the reader scrolls up, and resumes at the bottom', async () => {
      const messages = conversation(20)
      const { rerender } = render(<ChatBox messages={messages} isStreaming />)
      await scrollTo(log(), 0)

      const more = [
        ...messages,
        { id: 'n1', role: 'assistant' as const, content: 'More.' },
      ]
      rerender(<ChatBox messages={more} isStreaming />)
      expect(log().scrollTop).toBe(0)

      await scrollTo(log(), log().scrollHeight)
      rerender(
        <ChatBox
          isStreaming
          messages={[
            ...more,
            { id: 'n2', role: 'assistant', content: 'Even more.\n'.repeat(4) },
          ]}
        />
      )
      expect(below(log())).toBeLessThanOrEqual(1)
    })
  })

  describe('managed errors', () => {
    it('sets the error icon on the first line of an error that wraps', () => {
      const error = 'The agent is unreachable. Check your connection and try again in a moment.'
      render(
        <div style={{ inlineSize: '200px', blockSize: '400px' }}>
          <Chat
            messages={[
              { id: 'a', role: 'assistant', content: '', status: 'error', error },
            ]}
          >
            <Chat.Thread />
          </Chat>
        </div>
      )
      const line = screen.getByText(error)
      const icon = line.querySelector('svg')
      if (!icon) throw new Error('no error icon')
      const lineHeight = Number.parseFloat(getComputedStyle(line).lineHeight)
      const box = line.getBoundingClientRect()
      const glyph = icon.getBoundingClientRect()
      expect(box.height).toBeGreaterThan(lineHeight * 1.5)
      expect(glyph.top + glyph.height / 2).toBeCloseTo(box.top + lineHeight / 2, 0)
    })

    it('keeps the focus on the button when the answer ends', async () => {
      const messages = conversation(2)
      const { rerender } = render(<ChatBox messages={messages} isStreaming />)
      const button = screen.getByRole('button', { name: 'Stop' })
      button.focus()
      rerender(<ChatBox messages={messages} />)
      // The browser drops the focus of a newly disabled element at its next rendering step (the
      // "focus fixup rule"), not synchronously: wait two frames before judging.
      await new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      })
      const send = screen.getByRole('button', { name: 'Send' })
      expect(send).toHaveAttribute('aria-disabled', 'true')
      expect(send).toHaveFocus()
    })
  })

  // L4 unmanaged errors: N/A — no async, no external data; the browser only lays out and scrolls.

  describe('edge cases', () => {
    it('grows the field with the text, then scrolls it', async () => {
      render(<ChatBox messages={[]} />)
      const field = screen.getByRole('textbox', { name: 'Message' })
      const oneLine = field.offsetHeight
      await userEvent.fill(field, 'a\nb\nc')
      expect(field.offsetHeight).toBeGreaterThan(oneLine)
      await userEvent.fill(field, 'line\n'.repeat(20))
      expect(field.scrollHeight).toBeGreaterThan(field.clientHeight)
    })

    it('is no tab stop while empty', () => {
      render(<ChatBox messages={[]} />)
      expect(log()).not.toHaveAttribute('tabindex')
    })

    it('gives the focus to the field after Retry, as the failed message leaves', async () => {
      const failed: ChatMessage[] = [
        { id: 'q', role: 'user', content: 'Who was Pepin?' },
        { id: 'a', role: 'assistant', content: '', status: 'error', error: 'Unreachable.' },
      ]
      /** Removes the failed message on retry, as a consumer would before answering again. */
      function Retrying() {
        const [messages, setMessages] = useState(failed)
        return (
          <div style={{ blockSize: '240px' }}>
            <Chat
              messages={messages}
              onRetry={(id) => {
                setMessages((current) => current.filter((message) => message.id !== id))
              }}
            >
              <Chat.Thread />
              <Chat.Composer />
            </Chat>
          </div>
        )
      }
      render(<Retrying />)
      await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
      expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull()
      expect(screen.getByRole('textbox', { name: 'Message' })).toHaveFocus()
    })

    it('reaches the thread with Tab, for keyboard reading', async () => {
      render(<ChatBox messages={conversation(20)} />)
      await userEvent.tab()
      expect(log()).toHaveFocus()
    })
  })
})
