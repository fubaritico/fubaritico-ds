import { render, renderHook, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import Field from './Field'
import { useFieldState } from './useFieldState'

describe('Field', () => {
  describe('happy path', () => {
    it('stacks a label pointing to the control, the control and the message', () => {
      render(
        <Field
          size="md"
          variant="light"
          controlId="c"
          label="Name"
          message="Hint"
          messageId="c-message"
          hasError={false}
        >
          <input id="c" />
        </Field>
      )
      expect(screen.getByLabelText('Name')).toHaveAttribute('id', 'c')
      expect(screen.getByText('Hint')).toHaveAttribute('id', 'c-message')
    })
  })

  describe('variants', () => {
    it('sizes and schemes the field wrapper', () => {
      const { container } = render(
        <Field size="sm" variant="dark" controlId="c" hasError={false}>
          <input id="c" />
        </Field>
      )
      expect(container.firstChild).toHaveClass(
        'ui-field',
        'ui-field--sm',
        'ui-field--dark'
      )
    })

    it('renders an info message without role nor icon', () => {
      render(
        <Field
          size="md"
          variant="light"
          controlId="c"
          message="Hint"
          hasError={false}
        >
          <input id="c" />
        </Field>
      )
      const message = screen.getByText('Hint')
      expect(message).not.toHaveAttribute('role')
      expect(message.querySelector('svg')).toBeNull()
    })
  })

  describe('managed errors', () => {
    it('renders an error message as an alert prefixed by an icon', () => {
      render(
        <Field
          size="md"
          variant="light"
          controlId="c"
          message="Required"
          hasError
        >
          <input id="c" />
        </Field>
      )
      const alert = screen.getByRole('alert')
      expect(alert).toHaveClass('ui-field__message--error')
      expect(alert.querySelector('svg')).toBeInTheDocument()
    })
  })

  // L4 unmanaged errors: N/A — a pure layout of what the control resolved; no async, no data.

  describe('edge cases', () => {
    it('renders neither label nor message when none is given', () => {
      const { container } = render(
        <Field size="md" variant="light" controlId="c" hasError={false}>
          <input id="c" />
        </Field>
      )
      expect(container.querySelector('label')).toBeNull()
      expect(container.querySelector('p')).toBeNull()
    })
  })
})

describe('useFieldState', () => {
  describe('happy path', () => {
    it("derives the message id from the consumer's id", () => {
      const { result } = renderHook(() =>
        useFieldState({ id: 'c', message: 'Hint', messageType: 'info' })
      )
      expect(result.current).toEqual({
        controlId: 'c',
        messageId: 'c-message',
        describedBy: 'c-message',
        hasError: false,
      })
    })
  })

  describe('variants', () => {
    it('generates a control id when none is given', () => {
      const { result } = renderHook(() =>
        useFieldState({ messageType: 'info' })
      )
      expect(result.current.controlId).not.toBe('')
      expect(result.current.messageId).toBeUndefined()
      expect(result.current.describedBy).toBeUndefined()
    })

    it("merges the consumer's aria-describedby after the message id", () => {
      const { result } = renderHook(() =>
        useFieldState({
          id: 'c',
          message: 'Hint',
          messageType: 'info',
          describedBy: 'counter',
        })
      )
      expect(result.current.describedBy).toBe('c-message counter')
    })
  })

  describe('managed errors', () => {
    it('is in error with an error message', () => {
      const { result } = renderHook(() =>
        useFieldState({ message: 'Required', messageType: 'error' })
      )
      expect(result.current.hasError).toBe(true)
    })
  })

  // L4 unmanaged errors: N/A — pure derivation of the given strings.

  describe('edge cases', () => {
    it('is not in error with an empty error message', () => {
      const { result } = renderHook(() =>
        useFieldState({ message: '', messageType: 'error' })
      )
      expect(result.current.hasError).toBe(false)
      expect(result.current.messageId).toBeUndefined()
    })
  })
})
