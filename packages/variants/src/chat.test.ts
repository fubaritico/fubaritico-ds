import { describe, expect, it } from 'vitest'

import { CHAT_CLASS, chatMessageVariants } from './chat.js'

describe('chatMessageVariants', () => {
  describe('happy path', () => {
    it('defaults to the assistant bubble', () => {
      expect(chatMessageVariants()).toBe(
        'ui-chat__message ui-chat__message--assistant'
      )
    })
  })

  describe('variants', () => {
    it.each([
      ['user', 'ui-chat__message ui-chat__message--user'],
      ['assistant', 'ui-chat__message ui-chat__message--assistant'],
    ] as const)('emits the %s modifier', (role, expected) => {
      expect(chatMessageVariants({ role })).toBe(expected)
    })
  })

  // L3 managed errors: N/A — a pure CVA resolver has no user-facing error path.
  // L4 unmanaged errors: N/A — no async, no external input beyond the typed variant props.

  describe('edge cases', () => {
    it('names the block the message elements belong to', () => {
      expect(chatMessageVariants().startsWith(`${CHAT_CLASS}__`)).toBe(true)
    })
  })
})
