# Textarea

A multiline text field with an optional label and a helper/error message — the presentational,
accessible multiline sibling of the `Input`, wearing the same skin.

## Capabilities

- **Same look as the Input**: the control wears `.ui-input` extended by the multiline layer
  `.ui-textarea` — same border, background, radius, focus ring, dark scheme and error state at the same
  `size` and `variant`.
- **Two sizing modes**: fixed — the height is `rows` lines, the user can drag the vertical resize
  handle; **auto-resize** (`autoResize`) — the box grows with its content from `rows` up to `maxRows`,
  then scrolls; the resize handle is removed.
- **Sizes**: `sm` / `md` (default) / `lg` — the font size, inline padding and block padding, and the
  label/message font sizes.
- **Colour schemes**: `variant` `'light'` (default) / `'dark'` for a field on an inverse panel.
- **States**: native `disabled`, `readOnly`, `required`; an **error** state (`messageType="error"` + a
  `message`) that recolours the border, the focus ring and the message, and prefixes the message with
  an icon.
- **Accessibility wired in**: the label is linked via `htmlFor`, the message via `aria-describedby`; an
  error sets `aria-invalid` on the control and `role="alert"` on the message.
- **Native passthrough**: every `<textarea>` attribute (`name`, `rows`, `maxLength`, `value`,
  `onChange`, `onKeyDown`, …) is forwarded; `className` and `style` land on the control.

## Import

```tsx
import { Textarea } from '@fubaritico/react/Textarea'
```

## Basic usage

```tsx
<Textarea label="Message" placeholder="Write your message" />
```

## Variants & options

```tsx
// Sizes
<Textarea size="sm" aria-label="Small" placeholder="Small" />
<Textarea size="md" aria-label="Medium" placeholder="Medium (default)" />
<Textarea size="lg" aria-label="Large" placeholder="Large" />

// Height in rows (native)
<Textarea label="Notes" rows={5} />

// Auto-resize: from 2 rows, up to 6, then it scrolls
<Textarea
  aria-label="Message to the agent"
  autoResize
  rows={2}
  maxRows={6}
  placeholder="Ask the agent…"
/>

// Dark scheme, on an inverse panel
<Textarea variant="dark" label="Notes" message="On a dark panel." />

// Info message
<Textarea label="Biography" message="A few lines about yourself." />

// Error message (border, ring and message recoloured; aria-invalid + role="alert")
<Textarea label="Comment" message="A comment is required." messageType="error" />

// Disabled
<Textarea label="Disabled" disabled placeholder="Can't touch this" />
```

## Edge cases

```tsx
// Auto-resize with no cap: grows as long as the content does
<Textarea label="Story" autoResize />

// maxRows equal to rows: a fixed height without the resize handle
<Textarea label="Summary" autoResize rows={3} maxRows={3} />

// messageType="error" with NO message → no error styling, no aria-invalid
<Textarea label="Comment" messageType="error" />

// Controlled, submitted on Enter (Shift+Enter keeps a new line)
<Textarea
  aria-label="Message"
  value={value}
  onChange={(e) => setValue(e.target.value)}
  onKeyDown={(e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(value)
    }
  }}
/>
```

## Props / API

| Prop          | Type                         | Default    | Description                                                                          |
| ------------- | ---------------------------- | ---------- | ------------------------------------------------------------------------------------ |
| `size`        | `'sm' \| 'md' \| 'lg'`       | `'md'`     | Control size (font, paddings) and label/message font sizes.                          |
| `variant`     | `'light' \| 'dark'`          | `'light'`  | Colour scheme; `'dark'` for an inverse panel.                                        |
| `label`       | `string`                     | —          | Label above the control, linked via `htmlFor`.                                       |
| `message`     | `string`                     | —          | Helper/error message below the control.                                              |
| `messageType` | `'info' \| 'error'`          | `'info'`   | Semantic of `message`: drives colour, `aria-invalid`, `role`.                        |
| `rows`        | `number`                     | `2` (HTML) | Height in lines; the minimum height under `autoResize`.                              |
| `autoResize`  | `boolean`                    | `false`    | Grows the box with its content; removes the resize handle.                           |
| `maxRows`     | `number`                     | —          | Only with `autoResize`: maximum height in lines, then it scrolls. No cap if omitted. |
| `id`          | `string`                     | auto       | Falls back to a `useId()` value if omitted.                                          |
| _...rest_     | `ComponentProps<'textarea'>` | —          | All native `<textarea>` attributes (forwarded).                                      |

## Accessibility

- **Label**: a real `<label htmlFor>`; clicking it focuses the control.
- **No label**: without `label`, the control has no accessible name — pass `aria-label` or
  `aria-labelledby`. A `placeholder` is not a name.
- **Message**: linked to the control with `aria-describedby="<id>-message"`; an `aria-describedby` of
  yours is kept beside it, never in its place.
- **Error**: `aria-invalid="true"` on the control, `role="alert"` on the message (announced), and a
  leading icon — the error is conveyed by **icon + text**, never by colour alone (WCAG 1.4.1).
- **Keyboard**: native — Enter inserts a new line, Tab leaves the field. The focus ring is the Input's
  (`:focus-visible`).

## Notes

> **Warning** — a Textarea without `label` must get `aria-label` or `aria-labelledby`, or screen
> readers announce an unnamed field (the chat input of an agent is the usual case).

> **Warning** — `maxRows` must be a positive integer, at least `rows`: otherwise the Textarea throws a
> `RangeError` naming the values. TypeScript only accepts `maxRows` together with `autoResize`.

> **Note** — auto-resize relies on CSS `field-sizing: content` (Chrome 123, Safari 26.2, Firefox 152).
> In an older browser the field keeps its `rows` height and scrolls — it never breaks, it just does not
> grow.

> **Warning** — `messageType="error"` alone does **nothing**: the error state only activates with a
> non-empty `message`.

> **Note** — there is no `size` HTML attribute on a `<textarea>`: `size` is the design-system axis
> (`sm`/`md`/`lg`). The width follows the container (`inline-size: 100%`).
