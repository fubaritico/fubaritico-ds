import { describe, expect, it } from 'vitest'

import { textareaVariants } from './textarea.js'

describe('textareaVariants', () => {
  describe('happy path', () => {
    it('returns the base class with defaults when called with no args', () => {
      expect(textareaVariants()).toBe('ui-textarea')
    })
  })

  describe('variants', () => {
    it.each([
      ['sm', 'ui-textarea ui-textarea--sm'],
      ['lg', 'ui-textarea ui-textarea--lg'],
    ] as const)('emits the size modifier for "%s"', (size, expected) => {
      expect(textareaVariants({ size })).toBe(expected)
    })

    it('emits no size modifier for the default md', () => {
      expect(textareaVariants({ size: 'md' })).toBe('ui-textarea')
    })

    it('emits the auto-resize modifier when autoResize=true', () => {
      expect(textareaVariants({ autoResize: true })).toBe(
        'ui-textarea ui-textarea--auto-resize'
      )
    })

    it('composes size + auto-resize together', () => {
      expect(textareaVariants({ size: 'sm', autoResize: true })).toBe(
        'ui-textarea ui-textarea--sm ui-textarea--auto-resize'
      )
    })
  })

  // L3 managed errors: N/A — a pure CVA resolver has no user-facing error path.
  // L4 unmanaged errors: N/A — no async, no external input beyond the typed variant props.

  describe('edge cases', () => {
    it('emits no auto-resize modifier when autoResize=false', () => {
      expect(textareaVariants({ autoResize: false })).toBe('ui-textarea')
    })
  })
})
