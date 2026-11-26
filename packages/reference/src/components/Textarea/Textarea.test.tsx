import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import Textarea from './Textarea'

describe('Textarea', () => {
  describe('happy path', () => {
    it('renders a textarea wearing the Input skin and the multiline layer', () => {
      render(<Textarea placeholder="Your message" />)
      const textarea = screen.getByPlaceholderText('Your message')
      expect(textarea.tagName).toBe('TEXTAREA')
      expect(textarea).toHaveClass('ui-input', 'ui-textarea')
    })

    it('forwards native attributes', () => {
      render(<Textarea name="bio" rows={5} maxLength={200} required disabled />)
      const textarea = screen.getByRole('textbox')
      expect(textarea).toHaveAttribute('name', 'bio')
      expect(textarea).toHaveAttribute('rows', '5')
      expect(textarea).toHaveAttribute('maxlength', '200')
      expect(textarea).toBeRequired()
      expect(textarea).toBeDisabled()
    })

    it('merges a custom className onto the control', () => {
      render(<Textarea className="custom-class" />)
      expect(screen.getByRole('textbox')).toHaveClass(
        'ui-textarea',
        'custom-class'
      )
    })

    it('calls onChange for each typed character, line breaks included', async () => {
      const onChange = vi.fn()
      render(<Textarea onChange={onChange} />)
      await userEvent.type(screen.getByRole('textbox'), 'a{Enter}b')
      expect(onChange).toHaveBeenCalledTimes(3)
      expect(screen.getByRole('textbox')).toHaveValue('a\nb')
    })
  })

  describe('variants', () => {
    it.each(['sm', 'lg'] as const)(
      'sizes both the Input skin and the multiline layer for "%s"',
      (size) => {
        render(<Textarea size={size} />)
        expect(screen.getByRole('textbox')).toHaveClass(
          `ui-input--${size}`,
          `ui-textarea--${size}`
        )
      }
    )

    it('emits no size modifier for md (base)', () => {
      render(<Textarea size="md" />)
      const textarea = screen.getByRole('textbox')
      expect(textarea.className).not.toMatch(/--(sm|lg)/)
    })

    it('renders the dark scheme on the control and the field', () => {
      const { container } = render(
        <Textarea variant="dark" label="Notes" message="Help" />
      )
      expect(screen.getByRole('textbox')).toHaveClass('ui-input--dark')
      expect(container.firstChild).toHaveClass('ui-field--dark')
    })

    it('renders a label linked to the control', () => {
      render(<Textarea label="Message" />)
      expect(screen.getByLabelText('Message').tagName).toBe('TEXTAREA')
      expect(screen.getByText('Message')).toHaveClass('ui-field__label')
    })

    it('uses an external id for the label association', () => {
      render(<Textarea label="Message" id="my-textarea" />)
      expect(screen.getByLabelText('Message')).toHaveAttribute(
        'id',
        'my-textarea'
      )
    })

    it('links an info message through aria-describedby', () => {
      render(<Textarea message="Markdown is supported." id="t" />)
      expect(screen.getByRole('textbox')).toHaveAttribute(
        'aria-describedby',
        't-message'
      )
      expect(screen.getByText('Markdown is supported.')).toHaveAttribute(
        'id',
        't-message'
      )
    })

    it('adds the auto-resize modifier and passes the bounds as custom properties', () => {
      render(<Textarea autoResize rows={2} maxRows={6} />)
      const textarea = screen.getByRole('textbox')
      expect(textarea).toHaveClass('ui-textarea--auto-resize')
      expect(textarea.style.getPropertyValue('--ui-textarea-rows')).toBe('2')
      expect(textarea.style.getPropertyValue('--ui-textarea-max-rows')).toBe(
        '6'
      )
    })

    it('sets no bound property without autoResize', () => {
      render(<Textarea rows={4} />)
      const textarea = screen.getByRole('textbox')
      expect(textarea).not.toHaveClass('ui-textarea--auto-resize')
      expect(textarea.style.getPropertyValue('--ui-textarea-rows')).toBe('')
    })

    it('keeps the consumer style beside the bounds', () => {
      render(<Textarea autoResize maxRows={4} style={{ color: 'red' }} />)
      const textarea = screen.getByRole('textbox')
      expect(textarea.style.color).toBe('red')
      expect(textarea.style.getPropertyValue('--ui-textarea-max-rows')).toBe(
        '4'
      )
    })
  })

  describe('managed errors', () => {
    it('sets aria-invalid and the invalid modifier on error', () => {
      render(<Textarea message="Required" messageType="error" />)
      const textarea = screen.getByRole('textbox')
      expect(textarea).toHaveAttribute('aria-invalid', 'true')
      expect(textarea).toHaveClass('ui-input--invalid')
    })

    it('renders the error message as an alert, prefixed by an icon', () => {
      render(<Textarea message="Required" messageType="error" />)
      const alert = screen.getByRole('alert')
      expect(alert).toHaveTextContent('Required')
      expect(alert).toHaveClass('ui-field__message--error')
      expect(alert.querySelector('svg')).toBeInTheDocument()
    })

    it.each([0, -1, 2.5, Number.NaN])(
      'throws a RangeError when maxRows is %s',
      (maxRows) => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined)
        expect(() => render(<Textarea autoResize maxRows={maxRows} />)).toThrow(
          /Textarea: maxRows must be a positive integer/
        )
      }
    )

    it('throws a RangeError when maxRows is lower than rows', () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined)
      expect(() =>
        render(<Textarea autoResize rows={4} maxRows={3} />)
      ).toThrow('Textarea: maxRows (3) must be at least rows (4).')
    })
  })

  describe('unmanaged errors', () => {
    // L4: N/A — no async operation, no external data; the only malformed input (maxRows) is a
    // contract break covered in L3.
    it('does not flag invalid when messageType is error but there is no message', () => {
      render(<Textarea messageType="error" />)
      const textarea = screen.getByRole('textbox')
      expect(textarea).not.toHaveAttribute('aria-invalid')
      expect(textarea).not.toHaveClass('ui-input--invalid')
    })
  })

  describe('edge cases', () => {
    it('renders bare (no field wrapper) without label nor message', () => {
      const { container } = render(<Textarea />)
      expect(container.querySelector('.ui-field')).not.toBeInTheDocument()
    })

    it('accepts maxRows equal to rows', () => {
      render(<Textarea autoResize rows={3} maxRows={3} />)
      expect(screen.getByRole('textbox')).toHaveAttribute('rows', '3')
    })

    it('grows without a cap when autoResize has no maxRows', () => {
      render(<Textarea autoResize />)
      const textarea = screen.getByRole('textbox')
      expect(textarea.style.getPropertyValue('--ui-textarea-max-rows')).toBe('')
    })

    it('renders a field with only a message and no label', () => {
      const { container } = render(<Textarea message="Hint only" />)
      expect(container.querySelector('label')).not.toBeInTheDocument()
      expect(container.querySelector('.ui-field')).toBeInTheDocument()
    })

    it("keeps the consumer's aria-describedby beside the message's", () => {
      render(
        <Textarea id="t" message="Required" aria-describedby="counter hint" />
      )
      expect(screen.getByRole('textbox')).toHaveAttribute(
        'aria-describedby',
        't-message counter hint'
      )
    })

    it("uses the consumer's aria-describedby alone when there is no message", () => {
      render(<Textarea aria-describedby="counter" />)
      expect(screen.getByRole('textbox')).toHaveAttribute(
        'aria-describedby',
        'counter'
      )
    })
  })
})
