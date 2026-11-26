// Multiline text field — CSS-free subpath (no Tailwind leak in Storybook).
import { Input } from '@fubaritico/react/Input'
import { Textarea } from '@fubaritico/react/Textarea'

import type { TextareaBaseProps } from '@fubaritico/react/Textarea'
import type { Meta, StoryObj } from '@storybook/react-vite'

/**
 * The stories' args, flat: `StoryObj<typeof meta>` collapses the props union (fixed | auto-resize)
 * to `never`, and a controls panel toggles `autoResize` and `maxRows` independently anyway.
 * {@link renderTextarea} maps them back to a member of the union.
 */
type TextareaArgs = TextareaBaseProps & {
  /** Whether the box grows with its content. */
  autoResize?: boolean
  /** Maximum height in rows under `autoResize`. */
  maxRows?: number
}

/**
 * Renders the Textarea of the args, picking the member of the props union they describe.
 *
 * @param args - The flat controls' args.
 * @returns The Textarea, auto-resizing or fixed.
 */
function renderTextarea({ autoResize, maxRows, ...args }: TextareaArgs) {
  return autoResize ? (
    <Textarea {...args} autoResize maxRows={maxRows} />
  ) : (
    <Textarea {...args} />
  )
}

/**
 * Textarea — the multiline sibling of the Input: a `<textarea>` plus an optional label and
 * helper/error message, wired like the Input (`htmlFor` + `aria-describedby`, `aria-invalid` +
 * `role="alert"`). It wears the Input skin extended by a multiline layer (`.ui-input.ui-textarea`),
 * so both look alike at the same size and variant. `autoResize` grows the box with its content from
 * `rows` to `maxRows`, then scrolls.
 */
const meta = {
  title: 'Reference/Textarea',
  component: Textarea,
  render: renderTextarea,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    variant: { control: 'inline-radio', options: ['light', 'dark'] },
    label: { control: 'text' },
    message: { control: 'text' },
    messageType: { control: 'inline-radio', options: ['info', 'error'] },
    placeholder: { control: 'text' },
    rows: { control: { type: 'number', min: 1 } },
    autoResize: { control: 'boolean' },
    maxRows: { control: { type: 'number', min: 1 } },
    disabled: { control: 'boolean' },
    onChange: { table: { disable: true } }, // callback — hidden from the controls table
  },
  args: {
    label: 'Message',
    placeholder: 'Ask about a historical event…',
    size: 'md',
    variant: 'light',
    messageType: 'info',
    rows: 3,
  },
  decorators: [
    (Story) => (
      <div style={{ width: '24rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Textarea>

export default meta

type Story = StoryObj<TextareaArgs>

/** Interactive playground driven by the controls panel. */
export const Playground: Story = {}

/** Every case (sizes beside the Input, label, info/error, disabled, auto-resize, dark) in one view. */
export const Showcase: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div
          key={size}
          style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
        >
          <Input
            size={size}
            aria-label={`Input ${size}`}
            placeholder={`Input ${size}`}
          />
          <Textarea
            size={size}
            rows={2}
            aria-label={`Textarea ${size}`}
            placeholder={`Textarea ${size}`}
          />
        </div>
      ))}
      <Textarea
        label="Biography"
        message="A few lines about yourself."
        placeholder="I was born…"
      />
      <Textarea
        label="Comment"
        message="A comment is required."
        messageType="error"
        placeholder="Your comment"
      />
      <Textarea label="Disabled" placeholder="Can't touch this" disabled />
      <Textarea
        label="Auto-resize (2 to 6 rows)"
        message="Type several lines: the field grows, then scrolls."
        autoResize
        rows={2}
        maxRows={6}
        placeholder="Ask the agent…"
      />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          padding: '1rem',
          backgroundColor: 'var(--color-surface-inverse)',
        }}
      >
        <Input variant="dark" label="Dark Input" placeholder="Title" />
        <Textarea
          variant="dark"
          label="Dark Textarea"
          message="On an inverse panel (a dark admin)."
          placeholder="Notes"
        />
        <Textarea
          variant="dark"
          label="Dark, in error"
          message="This field is required."
          messageType="error"
          placeholder="Required"
        />
      </div>
    </div>
  ),
}
