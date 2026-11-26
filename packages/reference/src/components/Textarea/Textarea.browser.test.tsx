import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import { Input } from '../Input'

import Textarea from './Textarea'

import type { CSSProperties } from 'react'

// Real Chromium with the real skin: `field-sizing: content`, the `lh` unit, the mixin cascade on
// `.ui-input` and `:focus-visible` are computed by a browser only.

/**
 * The height a textarea of the skin takes for a number of lines: lines × line height, plus the
 * block padding and the border on both edges (the box is `border-box`).
 *
 * @param element - The textarea, for its computed line height, padding and border.
 * @param lines - The number of text lines.
 * @returns The expected border-box height, in px.
 */
function heightFor(element: HTMLElement, lines: number) {
  const style = getComputedStyle(element)
  return (
    lines * Number.parseFloat(style.lineHeight) +
    Number.parseFloat(style.paddingTop) +
    Number.parseFloat(style.paddingBottom) +
    Number.parseFloat(style.borderTopWidth) +
    Number.parseFloat(style.borderBottomWidth)
  )
}

/**
 * A text of `count` lines.
 *
 * @param count - The number of lines.
 * @returns The lines joined by line breaks.
 */
const lines = (count: number) =>
  Array.from({ length: count }, (_, i) => `line ${String(i + 1)}`).join('\n')

describe('Textarea (browser)', () => {
  describe('happy path', () => {
    it('starts at rows lines tall under autoResize', () => {
      render(<Textarea autoResize rows={2} maxRows={4} />)
      const textarea = screen.getByRole('textbox')
      expect(textarea.offsetHeight).toBeCloseTo(heightFor(textarea, 2), 0)
    })

    it('grows with its content up to maxRows', async () => {
      render(<Textarea autoResize rows={2} maxRows={4} />)
      const textarea = screen.getByRole('textbox')
      await userEvent.fill(textarea, lines(3))
      expect(textarea.offsetHeight).toBeCloseTo(heightFor(textarea, 3), 0)
    })

    it('stops at maxRows, then scrolls', async () => {
      render(<Textarea autoResize rows={2} maxRows={4} />)
      const textarea = screen.getByRole('textbox')
      await userEvent.fill(textarea, lines(10))
      expect(textarea.offsetHeight).toBeCloseTo(heightFor(textarea, 4), 0)
      expect(textarea.scrollHeight).toBeGreaterThan(textarea.clientHeight)
    })
  })

  describe('variants', () => {
    it('keeps its rows height when fixed, however long the text', async () => {
      render(<Textarea rows={3} />)
      const textarea = screen.getByRole('textbox')
      const before = textarea.offsetHeight
      await userEvent.fill(textarea, lines(10))
      expect(textarea.offsetHeight).toBe(before)
      expect(getComputedStyle(textarea).resize).toBe('vertical')
    })

    it('removes the resize handle under autoResize', () => {
      render(<Textarea autoResize />)
      expect(getComputedStyle(screen.getByRole('textbox')).resize).toBe('none')
    })

    it.each(['light', 'dark'] as const)(
      'paints the same border and background as the Input (%s)',
      (variant) => {
        render(
          <>
            <Input variant={variant} aria-label="input" />
            <Textarea variant={variant} aria-label="textarea" />
          </>
        )
        const input = getComputedStyle(screen.getByLabelText('input'))
        const textarea = getComputedStyle(screen.getByLabelText('textarea'))
        expect(textarea.borderTopColor).toBe(input.borderTopColor)
        expect(textarea.borderTopWidth).toBe(input.borderTopWidth)
        expect(textarea.backgroundColor).toBe(input.backgroundColor)
        expect(textarea.borderTopLeftRadius).toBe(input.borderTopLeftRadius)
      }
    )

    it('shows the same focus ring as the Input when reached by Tab', async () => {
      render(
        <>
          <Input aria-label="input" />
          <Textarea aria-label="textarea" />
        </>
      )
      await userEvent.tab()
      const inputRing = getComputedStyle(screen.getByLabelText('input'))
      const ring = {
        color: inputRing.outlineColor,
        style: inputRing.outlineStyle,
        width: inputRing.outlineWidth,
      }
      await userEvent.tab()
      const textarea = screen.getByLabelText('textarea')
      expect(textarea).toHaveFocus()
      const style = getComputedStyle(textarea)
      expect({
        color: style.outlineColor,
        style: style.outlineStyle,
        width: style.outlineWidth,
      }).toEqual(ring)
      expect(style.outlineStyle).toBe('solid')
    })
  })

  describe('managed errors', () => {
    it('paints the same error border as an Input in error', () => {
      render(
        <>
          <Input aria-label="input" message="Required" messageType="error" />
          <Textarea
            aria-label="textarea"
            message="Required"
            messageType="error"
          />
        </>
      )
      expect(
        getComputedStyle(screen.getByLabelText('textarea')).borderTopColor
      ).toBe(getComputedStyle(screen.getByLabelText('input')).borderTopColor)
    })
  })

  // L4 unmanaged errors: N/A — no async, no external data; the browser only lays out.

  describe('edge cases', () => {
    it('grows without a cap when autoResize has no maxRows', async () => {
      render(<Textarea autoResize rows={2} />)
      const textarea = screen.getByRole('textbox')
      await userEvent.fill(textarea, lines(8))
      expect(textarea.offsetHeight).toBeCloseTo(heightFor(textarea, 8), 0)
    })

    it('keeps whole rows at maxRows when a theme thickens the Input border', async () => {
      render(
        <Textarea
          autoResize
          rows={2}
          maxRows={4}
          style={{ '--ui-input-border-width': '4px' } as CSSProperties}
        />
      )
      const textarea = screen.getByRole('textbox')
      await userEvent.fill(textarea, lines(10))
      expect(getComputedStyle(textarea).borderTopWidth).toBe('4px')
      expect(textarea.offsetHeight).toBeCloseTo(heightFor(textarea, 4), 0)
    })

    it('focuses the control when its label is clicked', async () => {
      render(<Textarea label="Message" />)
      await userEvent.click(screen.getByText('Message'))
      expect(screen.getByRole('textbox')).toHaveFocus()
    })
  })
})
