import { cva } from 'class-variance-authority'

import type { VariantProps } from 'class-variance-authority'

/** Size of the Textarea — mirrors the Input sizes; drives the block padding of the multiline box. */
export type TextareaSize = 'sm' | 'md' | 'lg'

/**
 * Resolves the Textarea's **multiline-extension** BEM classes for the native skin
 * (`@fubaritico/styles` → `.ui-textarea`, `.ui-textarea--sm`, …).
 *
 * Textarea is Input **extended, not modified** (Open/Closed): the colour, scheme and invalid classes
 * come from `inputVariants`; this resolver only emits the multiline layer mixed onto `.ui-input`
 * (auto block size, block padding, resize, auto-resize) — Input itself is never touched.
 *
 * Pure string output (framework-agnostic): consumed by the React reference and the
 * Stencil / Angular / Vue packages alike.
 *
 * @param props - Multiline options (all optional — CVA defaults apply).
 * @param props.size - Textarea size; defaults to `'md'`.
 * @param props.autoResize - Whether the box grows with its content; defaults to `false`.
 * @returns The space-separated BEM class string for the resolved props.
 */
export const textareaVariants = cva('ui-textarea', {
  variants: {
    size: {
      sm: 'ui-textarea--sm',
      md: '', // default size — fully defined by the `.ui-textarea` base; no modifier emitted
      lg: 'ui-textarea--lg',
    },
    autoResize: {
      true: 'ui-textarea--auto-resize',
      false: '',
    },
  },
  defaultVariants: {
    size: 'md',
    autoResize: false,
  },
})

/** Variant props inferred from {@link textareaVariants}. */
export type TextareaVariantProps = VariantProps<typeof textareaVariants>
