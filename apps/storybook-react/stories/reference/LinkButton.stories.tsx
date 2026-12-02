// LinkButton — the React Router adapter of Button: it needs a router, so every story runs inside a
// React Router 8 memory data router (`react-router` + `react-router/dom`), the way an app provides one.
import { createContext, use, useMemo, useState } from 'react'
import { createMemoryRouter, useLocation } from 'react-router'
import { RouterProvider } from 'react-router/dom'

import { LinkButton } from '@fubaritico/react/LinkButton'

import type { Args, Decorator, Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentType } from 'react'

/** What the route element renders: the story and the args it was last rendered with. */
interface CurrentStory {
  /** The story function Storybook handed the decorator. */
  Story: ComponentType
  /** The story's current args — a new object on every controls change. */
  args: Args
}

/**
 * The story currently rendered. The router is created once, so its route element cannot capture the
 * story; and Storybook keeps the same `Story` across a controls change, only `args` changes — the
 * context carries both so the route re-renders when a control moves.
 */
const CurrentStoryContext = createContext<CurrentStory | null>(null)

/**
 * Reads the current story.
 * @returns The story the decorator received last.
 */
function useCurrentStory(): CurrentStory {
  const current = use(CurrentStoryContext)
  if (!current)
    throw new Error('RoutedStory must be rendered by MemoryRouterFrame')
  return current
}

/**
 * Renders the current story and, under it, the router's current path — a click on a link changes
 * the path without reloading the page.
 * @returns The story followed by the current route.
 */
function RoutedStory() {
  const { Story } = useCurrentStory()
  const { pathname } = useLocation()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <Story />
      <output aria-label="Current route" style={{ fontFamily: 'monospace' }}>
        Current route: {pathname}
      </output>
    </div>
  )
}

/**
 * Holds one memory router for the story's lifetime (a new router per render would reset the path).
 * @param props - {@link CurrentStory}
 * @returns The story inside a `RouterProvider`.
 */
function MemoryRouterFrame({ Story, args }: Readonly<CurrentStory>) {
  const [router] = useState(() =>
    createMemoryRouter([{ path: '*', element: <RoutedStory /> }], {
      initialEntries: ['/'],
    })
  )
  const current = useMemo(() => ({ Story, args }), [Story, args])
  return (
    <CurrentStoryContext value={current}>
      <RouterProvider router={router} />
    </CurrentStoryContext>
  )
}

/** Wraps every LinkButton story in a React Router 8 memory router. */
const withMemoryRouter: Decorator = (Story, { args }) => (
  <MemoryRouterFrame Story={Story} args={args} />
)

/**
 * LinkButton — a React Router `<Link>` wearing the Button skin: same variant/size/icon API as
 * `Button`, but it renders a real link and navigates client-side.
 */
const meta = {
  title: 'Reference/LinkButton',
  component: LinkButton,
  tags: ['autodocs'],
  decorators: [withMemoryRouter],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'destructive', 'outline', 'ghost'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    iconPosition: { control: 'inline-radio', options: ['left', 'right'] },
    children: { control: 'text' },
    icon: { control: 'text' },
    to: { control: 'text' },
  },
  args: {
    children: 'Open details',
    to: '/details',
    variant: 'primary',
    size: 'md',
  },
} satisfies Meta<typeof LinkButton>

export default meta

type Story = StoryObj<typeof meta>

/** Interactive playground driven by the controls panel; a click moves the current route. */
export const Playground: Story = {}

/** Every case (variants + sizes + icon), each link to its own route; controls disabled. */
export const Showcase: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <LinkButton to="/primary" variant="primary">
          Primary
        </LinkButton>
        <LinkButton to="/secondary" variant="secondary">
          Secondary
        </LinkButton>
        <LinkButton to="/destructive" variant="destructive">
          Destructive
        </LinkButton>
        <LinkButton to="/outline" variant="outline">
          Outline
        </LinkButton>
        <LinkButton to="/ghost" variant="ghost">
          Ghost
        </LinkButton>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <LinkButton to="/small" size="sm">
          Small
        </LinkButton>
        <LinkButton to="/medium" size="md">
          Medium
        </LinkButton>
        <LinkButton to="/large" size="lg">
          Large
        </LinkButton>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <LinkButton to="/previous" icon="ArrowLeft">
          Previous
        </LinkButton>
        <LinkButton to="/next" icon="ArrowRight" iconPosition="right">
          Next
        </LinkButton>
      </div>
    </div>
  ),
}
