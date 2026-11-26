import { describe, expect, it, vi } from 'vitest'

import { createChatService } from './chat-service.js'

import type { ChatMessage, ChatOptions } from './types.js'

const QUESTION: ChatMessage = {
  id: 'q1',
  role: 'user',
  content: 'Who signed the Treaty of Verdun?',
}
const ANSWER: ChatMessage = {
  id: 'a1',
  role: 'assistant',
  content: 'The three grandsons of Charlemagne, in 843.',
}

/**
 * A service with sensible defaults, any option overridable.
 *
 * @param options - The options to override.
 * @returns The service.
 */
const create = (options: Partial<ChatOptions> = {}) =>
  createChatService({ uid: 'c', messages: [], ...options })

/**
 * A keydown as the field would hand it.
 *
 * @param key - The key.
 * @param extra - Modifiers and flags.
 * @returns The event and its `preventDefault` spy.
 */
const keydown = (key: string, extra: Record<string, boolean> = {}) => {
  const preventDefault = vi.fn()
  return { event: { key, preventDefault, ...extra }, preventDefault }
}

describe('ChatService', () => {
  describe('happy path', () => {
    it('starts empty, stuck to the bottom, with nothing to send', () => {
      const { labels, ...state } = create().getState()
      expect(labels.send).toBe('Send')
      expect(state).toEqual({
        messages: [],
        draft: '',
        streaming: false,
        disabled: false,
        canSend: false,
        empty: true,
        scrollable: false,
        stickToBottom: true,
        scrollToken: 0,
        announcement: '',
        focusTarget: null,
        focusToken: 0,
      })
    })

    it('sends the trimmed draft on Enter and empties the field', () => {
      const onSend = vi.fn()
      const onDraftChange = vi.fn()
      const service = create({ onSend, onDraftChange })
      service.setDraft('  Who signed it?  ')
      const { event, preventDefault } = keydown('Enter')
      expect(service.handleKeydown(event)).toBe(true)
      expect(preventDefault).toHaveBeenCalled()
      expect(onSend).toHaveBeenCalledWith('Who signed it?')
      expect(onDraftChange).toHaveBeenLastCalledWith('')
      expect(service.getState().draft).toBe('')
    })

    it('announces the answer once it stops streaming', () => {
      const service = create({
        messages: [
          QUESTION,
          { ...ANSWER, content: 'The', status: 'streaming' },
        ],
        streaming: true,
      })
      expect(service.getState().announcement).toBe('')
      service.setOptions({ messages: [QUESTION, ANSWER], streaming: false })
      expect(service.getState().announcement).toBe(
        'Assistant: The three grandsons of Charlemagne, in 843.'
      )
    })

    it('stops the answer from the button and moves focus to the field', () => {
      const onStop = vi.fn()
      const service = create({ streaming: true, onStop })
      expect(service.pressAction()).toBe(true)
      expect(onStop).toHaveBeenCalledTimes(1)
      expect(service.getState()).toMatchObject({
        focusTarget: 'input',
        focusToken: 1,
      })
    })
  })

  describe('variants', () => {
    it('keeps a new line on Shift+Enter', () => {
      const onSend = vi.fn()
      const service = create({ onSend, defaultDraft: 'line' })
      const { event, preventDefault } = keydown('Enter', { shiftKey: true })
      expect(service.handleKeydown(event)).toBe(false)
      expect(preventDefault).not.toHaveBeenCalled()
      expect(onSend).not.toHaveBeenCalled()
    })

    it('sends a suggestion without touching the draft, then focuses the field', () => {
      const onSend = vi.fn()
      const service = create({ onSend, defaultDraft: 'half typed' })
      expect(service.send('What was the Treaty of Verdun?')).toBe(true)
      expect(onSend).toHaveBeenCalledWith('What was the Treaty of Verdun?')
      expect(service.getState()).toMatchObject({
        draft: 'half typed',
        focusTarget: 'input',
        focusToken: 1,
      })
    })

    it('sends from the button when nothing streams', () => {
      const onSend = vi.fn()
      const service = create({ onSend, defaultDraft: 'Hello' })
      expect(service.pressAction()).toBe(true)
      expect(onSend).toHaveBeenCalledWith('Hello')
    })

    it('leaves a controlled draft to its owner and reports each change', () => {
      const onDraftChange = vi.fn()
      const service = create({ draft: 'kept', onDraftChange })
      service.setDraft('typed')
      expect(onDraftChange).toHaveBeenCalledWith('typed')
      expect(service.getState().draft).toBe('kept')
      service.setOptions({ draft: 'typed' })
      expect(service.getState().draft).toBe('typed')
    })

    it('does not empty a controlled draft itself on send, it asks', () => {
      const onDraftChange = vi.fn()
      const service = create({ draft: 'Hello', onDraftChange })
      service.send()
      expect(onDraftChange).toHaveBeenLastCalledWith('')
      expect(service.getState().draft).toBe('Hello')
    })

    it('requests a scroll for new content while the reader is at the bottom', () => {
      const service = create()
      service.setOptions({ messages: [QUESTION] })
      expect(service.getState().scrollToken).toBe(1)
    })

    it('stops following once the reader scrolls up, and resumes at the bottom', () => {
      const service = create({ messages: [QUESTION] })
      service.setScrollMetrics({
        scrollTop: 100,
        scrollHeight: 1000,
        clientHeight: 400,
      })
      expect(service.getState().stickToBottom).toBe(false)
      service.setOptions({ messages: [QUESTION, ANSWER] })
      expect(service.getState().scrollToken).toBe(0)
      service.setScrollMetrics({
        scrollTop: 600,
        scrollHeight: 1000,
        clientHeight: 400,
      })
      expect(service.getState().stickToBottom).toBe(true)
    })

    it('counts a reader within the threshold as at the bottom', () => {
      const service = create({ bottomThreshold: 10 })
      service.setScrollMetrics({
        scrollTop: 590,
        scrollHeight: 1000,
        clientHeight: 400,
      })
      expect(service.getState().stickToBottom).toBe(true)
      service.setScrollMetrics({
        scrollTop: 589,
        scrollHeight: 1000,
        clientHeight: 400,
      })
      expect(service.getState().stickToBottom).toBe(false)
    })

    it('goes back to the bottom when the user sends, even after reading up', () => {
      const service = create({ defaultDraft: 'Next question' })
      service.setScrollMetrics({
        scrollTop: 0,
        scrollHeight: 1000,
        clientHeight: 400,
      })
      service.send()
      expect(service.getState()).toMatchObject({
        stickToBottom: true,
        scrollToken: 1,
      })
    })

    it('announces a failed answer through its error', () => {
      const service = create({
        messages: [QUESTION, { ...ANSWER, status: 'streaming' }],
        streaming: true,
      })
      service.setOptions({
        messages: [
          QUESTION,
          { ...ANSWER, status: 'error', error: 'Network lost' },
        ],
        streaming: false,
      })
      expect(service.getState().announcement).toBe('Error: Network lost')
    })

    it('retries a failed message', () => {
      const onRetry = vi.fn()
      const service = create({
        messages: [QUESTION, { ...ANSWER, status: 'error' }],
        onRetry,
      })
      expect(service.retry('a1')).toBe(true)
      expect(onRetry).toHaveBeenCalledWith('a1')
    })

    it('moves focus to the field on retry, since the Retry button leaves with its message', () => {
      const service = create({
        messages: [QUESTION, { ...ANSWER, status: 'error' }],
      })
      service.retry('a1')
      expect(service.getState()).toMatchObject({
        focusTarget: 'input',
        focusToken: 1,
      })
    })

    it('announces an answer delivered whole, without a stream', () => {
      const service = create({ messages: [QUESTION] })
      service.setOptions({ messages: [QUESTION, ANSWER] })
      expect(service.getState().announcement).toBe(
        'Assistant: The three grandsons of Charlemagne, in 843.'
      )
    })

    it('announces an answer that fails without a stream', () => {
      const service = create({ messages: [QUESTION, ANSWER] })
      service.setOptions({
        messages: [QUESTION, { ...ANSWER, status: 'error', error: 'Timeout' }],
      })
      expect(service.getState().announcement).toBe('Error: Timeout')
    })

    it('says nothing when a retried message is removed from the conversation', () => {
      const older = { ...ANSWER, id: 'a0' }
      const failed = { ...ANSWER, status: 'error' as const }
      const service = create({ messages: [older, QUESTION, failed] })
      service.setOptions({ messages: [older, QUESTION] })
      expect(service.getState().announcement).toBe('')
    })

    it('changes the labels reference only when the labels option changes', () => {
      const french = { send: 'Envoyer' }
      const service = create({ labels: french })
      const first = service.getState().labels
      service.setOptions({ labels: french })
      expect(service.getState().labels).toBe(first)
      service.setOptions({ labels: { send: 'Senden' } })
      expect(service.getState().labels).not.toBe(first)
      expect(service.getState().labels.send).toBe('Senden')
    })

    it('is a tab stop only while the thread overflows and holds messages', () => {
      const service = create({ messages: [QUESTION] })
      expect(service.threadAttrs().tabindex).toBeUndefined()
      service.setScrollMetrics({
        scrollTop: 600,
        scrollHeight: 1000,
        clientHeight: 400,
      })
      expect(service.threadAttrs().tabindex).toBe(0)
      service.setOptions({ messages: [] })
      expect(service.threadAttrs().tabindex).toBeUndefined()
    })

    it('translates every sentence it says, keeping the defaults left out', () => {
      const service = create({
        streaming: true,
        messages: [QUESTION, { ...ANSWER, status: 'streaming' }],
        labels: {
          stop: 'Arrêter',
          answered: (content) => `Réponse : ${content}`,
        },
      })
      expect(service.actionAttrs()['aria-label']).toBe('Arrêter')
      expect(service.labels().send).toBe('Send')
      service.setOptions({ messages: [QUESTION, ANSWER], streaming: false })
      expect(service.getState().announcement).toBe(
        'Réponse : The three grandsons of Charlemagne, in 843.'
      )
    })

    it('marks the log and the streaming message busy while an answer streams', () => {
      const streaming = { ...ANSWER, status: 'streaming' as const }
      const service = create({
        streaming: true,
        messages: [QUESTION, streaming],
      })
      expect(service.threadAttrs()).toEqual({
        id: 'chat-c-thread',
        role: 'log',
        'aria-live': 'off',
        'aria-busy': 'true',
        'aria-label': 'Conversation',
        tabindex: undefined,
      })
      expect(service.messageAttrs(streaming)).toEqual({ 'aria-busy': 'true' })
      expect(service.messageAttrs(QUESTION)).toEqual({ 'aria-busy': undefined })
      service.setOptions({ streaming: false })
      expect(service.threadAttrs()['aria-busy']).toBeUndefined()
    })

    it('exposes the field, the button and the status region attributes', () => {
      const service = create({ defaultDraft: 'Hi' })
      expect(service.inputAttrs()).toEqual({
        id: 'chat-c-input',
        'aria-label': 'Message',
        enterkeyhint: 'send',
      })
      expect(service.actionAttrs()).toEqual({
        'aria-label': 'Send',
        'aria-disabled': undefined,
      })
      expect(service.statusAttrs()).toEqual({
        role: 'status',
        'aria-live': 'polite',
        'aria-atomic': 'true',
      })
    })
  })

  describe('managed errors', () => {
    it.each([
      ['a blank draft', { defaultDraft: '   ' }],
      ['an answer under way', { defaultDraft: 'Hi', streaming: true }],
      ['a disabled chat', { defaultDraft: 'Hi', disabled: true }],
    ])('refuses to send with %s', (_, options) => {
      const onSend = vi.fn()
      const service = create({ onSend, ...options })
      expect(service.send()).toBe(false)
      expect(onSend).not.toHaveBeenCalled()
      expect(service.getState().canSend).toBe(false)
    })

    it('marks the send button aria-disabled, never disabled, when nothing can go', () => {
      expect(create().actionAttrs()).toEqual({
        'aria-label': 'Send',
        'aria-disabled': 'true',
      })
    })

    it('consumes Enter while an answer streams, without sending', () => {
      const onSend = vi.fn()
      const service = create({ streaming: true, defaultDraft: 'Next', onSend })
      const { event, preventDefault } = keydown('Enter')
      expect(service.handleKeydown(event)).toBe(true)
      expect(preventDefault).toHaveBeenCalled()
      expect(onSend).not.toHaveBeenCalled()
      expect(service.getState().draft).toBe('Next')
    })

    it('ignores Stop when nothing streams', () => {
      const onStop = vi.fn()
      const service = create({ onStop })
      expect(service.stop()).toBe(false)
      expect(onStop).not.toHaveBeenCalled()
    })

    it.each([
      ['an unknown message', 'nope', {}],
      ['a message that did not fail', 'a1', {}],
      ['an answer under way', 'a1', { streaming: true }],
      ['a disabled chat', 'a1', { disabled: true }],
    ])('refuses to retry %s', (_, id, options) => {
      const onRetry = vi.fn()
      const failed = id === 'a1' && Object.keys(options).length > 0
      const service = create({
        messages: [
          QUESTION,
          { ...ANSWER, status: failed ? 'error' : 'complete' },
        ],
        onRetry,
        ...options,
      })
      expect(service.retry(id)).toBe(false)
      expect(onRetry).not.toHaveBeenCalled()
    })
  })

  describe('unmanaged errors', () => {
    it('warns about a duplicate message id', () => {
      const onWarn = vi.fn()
      create({ messages: [QUESTION, { ...ANSWER, id: 'q1' }], onWarn })
      expect(onWarn).toHaveBeenCalledWith('[chat:c] duplicate message id: q1')
    })

    it('ignores non-finite scroll metrics, with a warning', () => {
      const onWarn = vi.fn()
      const service = create({ onWarn })
      const listener = vi.fn()
      service.subscribe(listener)
      service.setScrollMetrics({
        scrollTop: Number.NaN,
        scrollHeight: 10,
        clientHeight: 5,
      })
      expect(listener).not.toHaveBeenCalled()
      expect(service.getState().stickToBottom).toBe(true)
      expect(onWarn).toHaveBeenCalledWith(
        '[chat:c] ignored non-finite scroll metrics'
      )
    })
  })

  describe('edge cases', () => {
    it.each([
      ['composing with an input method', { isComposing: true }],
      ['Ctrl', { ctrlKey: true }],
      ['Meta', { metaKey: true }],
      ['Alt', { altKey: true }],
      ['already handled', { defaultPrevented: true }],
    ])('leaves Enter alone when %s', (_, flags) => {
      const onSend = vi.fn()
      const service = create({ defaultDraft: 'こんにちは', onSend })
      const { event, preventDefault } = keydown('Enter', flags)
      expect(service.handleKeydown(event)).toBe(false)
      expect(preventDefault).not.toHaveBeenCalled()
      expect(onSend).not.toHaveBeenCalled()
    })

    it('ignores any other key', () => {
      expect(create().handleKeydown(keydown('a').event)).toBe(false)
    })

    it('re-reads a second answer identical to the first, by alternating a no-break space', () => {
      const service = create({ messages: [QUESTION] })
      service.setOptions({ messages: [QUESTION, ANSWER] })
      const first = service.getState().announcement
      service.setOptions({
        messages: [QUESTION, ANSWER, { ...ANSWER, id: 'a2' }],
      })
      const second = service.getState().announcement
      expect(second).not.toBe(first)
      expect(second.trim()).toBe(first.trim())
    })

    it('never reads the same answer twice', () => {
      const service = create({
        messages: [QUESTION, { ...ANSWER, status: 'streaming' }],
        streaming: true,
      })
      service.setOptions({ messages: [QUESTION, ANSWER], streaming: false })
      const listener = vi.fn()
      service.subscribe(listener)
      service.setOptions({ streaming: true })
      service.setOptions({ streaming: false })
      expect(service.getState().announcement).toBe(
        'Assistant: The three grandsons of Charlemagne, in 843.'
      )
      expect(listener).toHaveBeenCalledTimes(2)
    })

    it('says nothing for an answer stopped before its first word', () => {
      const empty = { id: 'a2', role: 'assistant' as const, content: '' }
      const service = create({
        messages: [QUESTION, { ...empty, status: 'streaming' }],
        streaming: true,
      })
      service.setOptions({
        messages: [QUESTION, { ...empty, status: 'complete' }],
        streaming: false,
      })
      expect(service.getState().announcement).toBe('')
    })

    it('says nothing when a whole history is loaded into an empty chat', () => {
      const service = create()
      service.setOptions({ messages: [QUESTION, ANSWER] })
      expect(service.getState().announcement).toBe('')
    })

    it('says nothing for the conversation present at creation', () => {
      const service = create({ messages: [QUESTION, ANSWER], streaming: true })
      service.setOptions({ streaming: false })
      expect(service.getState().announcement).toBe('')
    })

    it('announces nothing when a stream ends with no answer in the thread', () => {
      const service = create({ messages: [QUESTION], streaming: true })
      service.setOptions({ streaming: false })
      expect(service.getState().announcement).toBe('')
    })

    it('does not notify for a no-op setOptions', () => {
      const service = create({ messages: [QUESTION] })
      const listener = vi.fn()
      service.subscribe(listener)
      service.setOptions({ onSend: () => undefined })
      expect(listener).not.toHaveBeenCalled()
    })

    it('does not notify when the reader stays where they were', () => {
      const service = create()
      const metrics = { scrollTop: 600, scrollHeight: 1000, clientHeight: 400 }
      service.setScrollMetrics(metrics)
      const listener = vi.fn()
      service.subscribe(listener)
      service.setScrollMetrics(metrics)
      expect(listener).not.toHaveBeenCalled()
    })

    it('ignores a draft identical to the current one', () => {
      const onDraftChange = vi.fn()
      const service = create({ defaultDraft: 'same', onDraftChange })
      service.setDraft('same')
      expect(onDraftChange).not.toHaveBeenCalled()
    })

    it('keeps the same snapshot reference until something changes', () => {
      const service = create()
      expect(service.getState()).toBe(service.getState())
    })

    it('emits attributes as strings or numbers only', () => {
      const service = create({ streaming: true })
      const all = [
        service.threadAttrs(),
        service.inputAttrs(),
        service.actionAttrs(),
        service.statusAttrs(),
        service.messageAttrs({ ...ANSWER, status: 'streaming' }),
      ]
      for (const attrs of all) {
        for (const value of Object.values(attrs)) {
          expect(['string', 'number', 'undefined']).toContain(typeof value)
        }
      }
    })
  })
})
