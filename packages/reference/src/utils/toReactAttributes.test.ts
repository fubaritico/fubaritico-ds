import { describe, expect, it } from 'vitest'

import { toReactAttributes } from './toReactAttributes'

describe('toReactAttributes', () => {
  describe('happy path', () => {
    it('renames tabindex to tabIndex', () => {
      expect(toReactAttributes({ tabindex: 0 })).toEqual({ tabIndex: 0 })
    })
  })

  describe('variants', () => {
    it('keeps role, aria-* and data-* verbatim', () => {
      expect(
        toReactAttributes({
          role: 'tab',
          'aria-selected': 'true',
          'data-state': 'active',
        })
      ).toEqual({
        role: 'tab',
        'aria-selected': 'true',
        'data-state': 'active',
      })
    })

    it('camel-cases the attributes React spells differently', () => {
      expect(
        toReactAttributes({
          maxlength: 9,
          spellcheck: 'false',
          autocapitalize: 'off',
          autocomplete: 'off',
        })
      ).toEqual({ maxLength: 9, spellCheck: 'false', autoCapitalize: 'off', autoComplete: 'off' })
    })

    it('maps enterkeyhint to enterKeyHint', () => {
      expect(toReactAttributes({ enterkeyhint: 'send' })).toEqual({ enterKeyHint: 'send' })
    })

    it('maps popovertarget to popoverTarget', () => {
      expect(toReactAttributes({ popovertarget: 'p' })).toEqual({ popoverTarget: 'p' })
    })

    it('renames AND turns on a boolean attribute (readonly → readOnly: true)', () => {
      expect(toReactAttributes({ readonly: '' })).toEqual({ readOnly: true })
    })

    it('turns a present boolean attribute into true (React drops an empty string)', () => {
      expect(toReactAttributes({ hidden: '' })).toEqual({ hidden: true })
    })

    it('always gives checked as a boolean, so a radio stays controlled', () => {
      expect(toReactAttributes({ checked: '' })).toEqual({ checked: true })
      expect(toReactAttributes({ checked: undefined })).toEqual({ checked: false })
    })
  })

  // L3: N/A — no managed error path, every attribute map converts.
  // L4: N/A — the input is typed DomAttributes; nothing to coerce.

  describe('edge cases', () => {
    it('drops undefined values, meaning "omit the attribute"', () => {
      expect(toReactAttributes({ id: 'x', hidden: undefined })).toEqual({
        id: 'x',
      })
    })

    it('returns an empty object for no attributes', () => {
      expect(toReactAttributes({})).toEqual({})
    })
  })
})
