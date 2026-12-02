import { render } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'

import type { RenderOptions } from '@testing-library/react'
import type { ReactElement } from 'react'

/**
 * Renders an element inside an in-memory data router (React Router v8: `react-router`, with the DOM
 * `RouterProvider` from `react-router/dom` — what `react-router-dom` re-exported in v7).
 * @param element - the element to render at the route
 * @param routes - the route to match as declared in the router configuration
 * @param path - the path to navigate to, supposed to match the route
 * @param options - additional options to pass to the render method
 * @returns The Testing Library render result.
 */
export const renderWithRouter = (
  element: ReactElement,
  routes: string | string[] = '/',
  path: string | string[] = '/',
  options?: Omit<RenderOptions, 'wrapper'>
): ReturnType<typeof render> => {
  const router = createMemoryRouter(
    Array.isArray(routes)
      ? routes.map((route) => ({
          path: route,
          element,
        }))
      : [
          {
            path: routes,
            element,
          },
        ],
    {
      initialEntries: Array.isArray(path) ? path : [path],
    }
  )
  return render(<RouterProvider router={router} />, {
    ...options,
  })
}
