import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { describe, expect, it, vi } from 'vitest'

import { renderWithRouter } from '@fubaritico/shared/test-utils'

import { LinkButton } from './LinkButton'

/**
 * Renders a two-route memory router: `/` holds the LinkButton, `/details` a heading.
 * @returns The Testing Library render result.
 */
function renderTwoRoutes() {
  const router = createMemoryRouter(
    [
      { path: '/', element: <LinkButton to="/details">Details</LinkButton> },
      { path: '/details', element: <h1>Details page</h1> },
    ],
    { initialEntries: ['/'] }
  )
  return render(<RouterProvider router={router} />)
}

describe('LinkButton', () => {
  describe('happy path', () => {
    it('renders a link with the correct href', () => {
      renderWithRouter(<LinkButton to="/movie/278">Details</LinkButton>)
      expect(screen.getByRole('link', { name: 'Details' })).toHaveAttribute(
        'href',
        '/movie/278'
      )
    })

    it('applies the base skin class', () => {
      renderWithRouter(<LinkButton to="/x">Go</LinkButton>)
      expect(screen.getByRole('link').className).toContain('ui-button')
    })

    it('navigates to its route through the surrounding router on click', async () => {
      const user = userEvent.setup()
      renderTwoRoutes()
      await user.click(screen.getByRole('link', { name: 'Details' }))
      expect(
        await screen.findByRole('heading', { name: 'Details page' })
      ).toBeInTheDocument()
    })

    it('navigates to its route on Enter', async () => {
      const user = userEvent.setup()
      renderTwoRoutes()
      screen.getByRole('link', { name: 'Details' }).focus()
      await user.keyboard('{Enter}')
      expect(
        await screen.findByRole('heading', { name: 'Details page' })
      ).toBeInTheDocument()
    })
  })

  describe('variants', () => {
    it('applies variant and size modifiers', () => {
      renderWithRouter(
        <LinkButton to="/x" variant="outline" size="lg">
          Outline
        </LinkButton>
      )
      const cls = screen.getByRole('link').className
      expect(cls).toContain('ui-button--outline')
      expect(cls).toContain('ui-button--lg')
    })
  })

  describe('managed errors', () => {
    it('throws an error naming LinkButton when rendered outside a router', () => {
      // React reports the render error on console.error before rethrowing it.
      const consoleError = vi
        .spyOn(console, 'error')
        .mockImplementation(() => undefined)
      expect(() => render(<LinkButton to="/x">Go</LinkButton>)).toThrow(
        'LinkButton must be rendered inside a react-router <Router>'
      )
      consoleError.mockRestore()
    })
  })

  // L4: N/A — no async operation of its own; routing is owned by react-router.

  describe('edge cases', () => {
    it('merges a consumer className with the resolved skin classes', () => {
      renderWithRouter(
        <LinkButton to="/x" className="my-class">
          Go
        </LinkButton>
      )
      expect(screen.getByRole('link').className).toContain('my-class')
    })
  })
})
