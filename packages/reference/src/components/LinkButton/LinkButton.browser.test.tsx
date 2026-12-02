import { render, screen } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { describe, expect, it } from 'vitest'

import { LinkButton } from './LinkButton'

import type { CSSProperties, ReactElement } from 'react'

// Real Chromium with the real skin: a LinkButton is an `<a>`, which the user-agent stylesheet
// underlines; only the layered `.ui-button` skin removes it — a cascade jsdom does not compute.

/** Inline custom properties for a test link. */
type Vars = CSSProperties & Record<`--${string}`, string>

/**
 * Renders an element at `/` inside a React Router 8 memory router.
 * @param element - The element to render.
 * @returns The Testing Library render result.
 */
function renderInRouter(element: ReactElement) {
  const router = createMemoryRouter([{ path: '/', element }])
  return render(<RouterProvider router={router} />)
}

describe('LinkButton skin (browser)', () => {
  describe('happy path', () => {
    it('does not underline its label', () => {
      renderInRouter(<LinkButton to="/x">Go</LinkButton>)
      expect(
        getComputedStyle(screen.getByRole('link', { name: 'Go' }))
          .textDecorationLine
      ).toBe('none')
    })
  })

  describe('variants', () => {
    it('applies the decoration set through --ui-button-text-decoration', () => {
      renderInRouter(
        <LinkButton
          to="/x"
          style={{ '--ui-button-text-decoration': 'line-through' } as Vars}
        >
          Go
        </LinkButton>
      )
      expect(
        getComputedStyle(screen.getByRole('link', { name: 'Go' }))
          .textDecorationLine
      ).toBe('line-through')
    })
  })

  // L3: N/A — the router contract (throw outside a router) is covered in LinkButton.test.tsx.
  // L4: N/A — no async operation of its own.
  // L5: N/A — one declaration, no boundary to probe.
})
