import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { StrictMode } from 'react'
import { describe, expect, expectTypeOf, it, vi } from 'vitest'

import { createChatService } from '@fubaritico/behaviors'

import Chat from './Chat'

import type { ChatMessage, ChatProps, ChatRole } from './Chat'
import type { ChatMessageRole } from '@fubaritico/variants'

const QUESTION: ChatMessage = {
  id: 'q1',
  role: 'user',
  content: 'Who signed the Treaty of Verdun?',
}
const ANSWER: ChatMessage = {
  id: 'a1',
  role: 'assistant',
  content: 'The three grandsons of Charlemagne.',
}

/**
 * A full chat: thread, empty state with two suggestions, composer.
 *
 * @param props - The root props.
 * @returns The rendered chat.
 */
function renderChat(props: Partial<ChatProps> = {}) {
  return render(
    <Chat messages={[]} {...props}>
      <Chat.Thread />
      <Chat.Empty>
        <p>Ask about a historical event</p>
        <Chat.Suggestions>
          <Chat.Suggestion>What was the Treaty of Verdun?</Chat.Suggestion>
          <Chat.Suggestion>Who was Charlemagne?</Chat.Suggestion>
        </Chat.Suggestions>
      </Chat.Empty>
      <Chat.Composer placeholder="Ask the agent" />
    </Chat>
  )
}

const field = () => screen.getByRole('textbox', { name: 'Message' })
const status = () => screen.getByRole('status')

describe('Chat', () => {
  describe('happy path', () => {
    it('renders the conversation as a log, each message after its speaker', () => {
      renderChat({ messages: [QUESTION, ANSWER] })
      const log = screen.getByRole('log', { name: 'Conversation' })
      expect(log).toHaveTextContent(
        'YouWho signed the Treaty of Verdun?AssistantThe three grandsons of Charlemagne.'
      )
      expect(log).toHaveAttribute('aria-live', 'off')
      // jsdom lays nothing out: the thread never overflows, so it is no tab stop here (browser test).
      expect(log).not.toHaveAttribute('tabindex')
    })

    it('sends the typed message on Enter and empties the field', async () => {
      const onSend = vi.fn()
      renderChat({ onSend })
      await userEvent.type(field(), 'Who was Pepin?{Enter}')
      expect(onSend).toHaveBeenCalledWith('Who was Pepin?')
      expect(field()).toHaveValue('')
    })

    it('sends from the send button', async () => {
      const onSend = vi.fn()
      renderChat({ onSend })
      await userEvent.type(field(), 'Hello')
      await userEvent.click(screen.getByRole('button', { name: 'Send' }))
      expect(onSend).toHaveBeenCalledWith('Hello')
    })

    it('announces the answer once it has finished streaming', () => {
      const { rerender } = render(
        <Chat
          messages={[
            QUESTION,
            { ...ANSWER, content: 'The', status: 'streaming' },
          ]}
          isStreaming
        >
          <Chat.Thread />
        </Chat>
      )
      expect(status()).toHaveTextContent('')
      rerender(
        <Chat messages={[QUESTION, ANSWER]}>
          <Chat.Thread />
        </Chat>
      )
      expect(status()).toHaveTextContent(
        'Assistant: The three grandsons of Charlemagne.'
      )
    })
  })

  describe('variants', () => {
    it('inserts a new line on Shift+Enter, without sending', async () => {
      const onSend = vi.fn()
      renderChat({ onSend })
      await userEvent.type(field(), 'one{Shift>}{Enter}{/Shift}two')
      expect(onSend).not.toHaveBeenCalled()
      expect(field()).toHaveValue('one\ntwo')
    })

    it('turns the send button into Stop while streaming, which calls onStop and focuses the field', async () => {
      const onStop = vi.fn()
      renderChat({ messages: [QUESTION], isStreaming: true, onStop })
      expect(screen.queryByRole('button', { name: 'Send' })).toBeNull()
      await userEvent.click(screen.getByRole('button', { name: 'Stop' }))
      expect(onStop).toHaveBeenCalledTimes(1)
      expect(field()).toHaveFocus()
    })

    it('marks the log busy while streaming', () => {
      renderChat({ messages: [QUESTION], isStreaming: true })
      expect(screen.getByRole('log')).toHaveAttribute('aria-busy', 'true')
    })

    it('shows typing dots for an answer with no text yet', () => {
      const { container } = renderChat({
        messages: [QUESTION, { ...ANSWER, content: '', status: 'streaming' }],
        isStreaming: true,
      })
      const dots = container.querySelector('.ui-chat__typing')
      expect(dots).toHaveAttribute('aria-hidden', 'true')
    })

    it('shows the empty state with its suggestions, then hides it once the conversation starts', () => {
      const { rerender } = renderChat()
      expect(
        screen.getByText('Ask about a historical event')
      ).toBeInTheDocument()
      rerender(
        <Chat messages={[QUESTION]}>
          <Chat.Empty>Ask about a historical event</Chat.Empty>
        </Chat>
      )
      expect(screen.queryByText('Ask about a historical event')).toBeNull()
    })

    it('sends a suggestion when clicked, and moves focus to the field', async () => {
      const onSend = vi.fn()
      renderChat({ onSend })
      await userEvent.click(
        screen.getByRole('button', { name: 'Who was Charlemagne?' })
      )
      expect(onSend).toHaveBeenCalledWith('Who was Charlemagne?')
      expect(field()).toHaveFocus()
    })

    it('renders the content through renderContent', () => {
      render(
        <Chat messages={[ANSWER]}>
          <Chat.Thread
            renderContent={(message) => <strong>{message.content}</strong>}
          />
        </Chat>
      )
      expect(
        screen.getByText('The three grandsons of Charlemagne.').tagName
      ).toBe('STRONG')
    })

    it('translates the labels', () => {
      renderChat({
        labels: {
          thread: 'Conversation avec l’agent',
          input: 'Votre question',
          send: 'Envoyer',
        },
      })
      expect(
        screen.getByRole('log', { name: 'Conversation avec l’agent' })
      ).toBeInTheDocument()
      expect(
        screen.getByRole('textbox', { name: 'Votre question' })
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Envoyer' })
      ).toBeInTheDocument()
    })

    it('works with a controlled draft', async () => {
      const onDraftChange = vi.fn()
      renderChat({ draft: 'Fixed', onDraftChange })
      await userEvent.type(field(), 'x')
      expect(onDraftChange).toHaveBeenCalledWith('Fixedx')
      expect(field()).toHaveValue('Fixed')
    })

    it('drives an injected service', () => {
      const service = createChatService({ uid: 'injected', messages: [] })
      render(
        <Chat messages={[QUESTION]} service={service}>
          <Chat.Thread />
        </Chat>
      )
      expect(screen.getByRole('log')).toHaveAttribute(
        'id',
        'chat-injected-thread'
      )
      expect(service.getState().messages).toEqual([QUESTION])
    })

    it('re-renders the memoised messages when the labels change', () => {
      const { rerender } = render(
        <Chat messages={[QUESTION]}>
          <Chat.Thread />
        </Chat>
      )
      rerender(
        <Chat
          messages={[QUESTION]}
          labels={{ speaker: (role) => (role === 'user' ? 'Vous' : 'Agent') }}
        >
          <Chat.Thread />
        </Chat>
      )
      expect(screen.getByRole('log')).toHaveTextContent(
        'VousWho signed the Treaty of Verdun?'
      )
    })

    it('reports a duplicate message id through onWarn', () => {
      const onWarn = vi.fn()
      render(
        <Chat messages={[QUESTION, { ...ANSWER, id: 'q1' }]} onWarn={onWarn}>
          <Chat.Thread />
        </Chat>
      )
      expect(onWarn).toHaveBeenCalledWith(
        expect.stringContaining('duplicate message id: q1')
      )
    })

    it('keeps the message roles of the service and of the skin resolver identical', () => {
      expectTypeOf<ChatRole>().toEqualTypeOf<ChatMessageRole>()
    })

    it('registers nothing twice under StrictMode', async () => {
      const onSend = vi.fn()
      render(
        <StrictMode>
          <Chat messages={[]} onSend={onSend}>
            <Chat.Composer />
          </Chat>
        </StrictMode>
      )
      await userEvent.type(field(), 'Once{Enter}')
      expect(onSend).toHaveBeenCalledTimes(1)
    })
  })

  describe('managed errors', () => {
    it('shows a failed message with its error, readable without colour, and retries it', async () => {
      const onRetry = vi.fn()
      renderChat({
        messages: [
          QUESTION,
          { ...ANSWER, status: 'error', error: 'The agent is unreachable.' },
        ],
        onRetry,
      })
      const error = screen.getByText('The agent is unreachable.')
      expect(error.querySelector('svg')).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
      expect(onRetry).toHaveBeenCalledWith('a1')
      expect(field()).toHaveFocus()
    })

    it('keeps the send button focusable but inert when there is nothing to send', async () => {
      const onSend = vi.fn()
      renderChat({ onSend })
      const send = screen.getByRole('button', { name: 'Send' })
      expect(send).toHaveAttribute('aria-disabled', 'true')
      expect(send).not.toBeDisabled()
      await userEvent.click(send)
      expect(onSend).not.toHaveBeenCalled()
    })

    it('disables the field and the suggestions of a disabled chat', () => {
      renderChat({ disabled: true })
      expect(field()).toBeDisabled()
      expect(
        screen.getByRole('button', { name: 'Who was Charlemagne?' })
      ).toBeDisabled()
    })

    it('throws when a part is used outside <Chat>', () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined)
      expect(() => render(<Chat.Thread />)).toThrow(
        'Chat compound components must be used within <Chat>'
      )
    })
  })

  describe('unmanaged errors', () => {
    // L4: N/A for async — the chat makes no request; the agent is the consumer's. A malformed
    // conversation (duplicate ids) is the service's warning, tested in behaviors.
    it('shows an empty error line when a failed message gives no error text', () => {
      renderChat({ messages: [{ ...ANSWER, status: 'error' }] })
      expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
    })
  })

  describe('edge cases', () => {
    it('keeps the line breaks of a message', () => {
      renderChat({ messages: [{ ...QUESTION, content: 'one\ntwo' }] })
      expect(screen.getByText(/one\s+two/)).toHaveClass('ui-chat__content')
    })

    it('does not send a blank message', async () => {
      const onSend = vi.fn()
      renderChat({ onSend })
      await userEvent.type(field(), '   {Enter}')
      expect(onSend).not.toHaveBeenCalled()
    })

    it('updates the thread and announces an answer the parent appends whole', () => {
      const { rerender } = render(
        <Chat messages={[QUESTION]}>
          <Chat.Thread />
        </Chat>
      )
      rerender(
        <Chat messages={[QUESTION, ANSWER]}>
          <Chat.Thread />
        </Chat>
      )
      expect(screen.getByRole('log')).toHaveTextContent('Charlemagne')
      expect(status()).toHaveTextContent(
        'Assistant: The three grandsons of Charlemagne.'
      )
    })

    it('keeps the props as the source of truth over a service driven from outside', () => {
      const service = createChatService({ uid: 'u', messages: [] })
      const { rerender } = render(
        <Chat messages={[QUESTION]} service={service}>
          <Chat.Thread />
        </Chat>
      )
      act(() => {
        service.setOptions({ messages: [QUESTION, ANSWER] })
      })
      rerender(
        <Chat messages={[QUESTION]} service={service}>
          <Chat.Thread />
        </Chat>
      )
      expect(service.getState().messages).toEqual([QUESTION])
    })
  })
})
