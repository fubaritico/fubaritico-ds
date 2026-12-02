# Integrating the fubaritico design system

Written to be read by a human **or an agent** wiring these packages into another project. It states
what ships, what does not, and the rules that are not guessable from the types.

## What you install

Five packages. Four carry code, one is pure CSS.

| Package                 | What it is                                                   | Why you need it                                                                                                   |
| ----------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `@fubaritico/tokens`    | Design tokens → CSS custom properties, plus JS/TS objects    | Every value the skin reads. **Required.**                                                                         |
| `@fubaritico/styles`    | The native BEM skin: plain CSS in `@layer`, no framework     | How the components look. **Required.**                                                                            |
| `@fubaritico/variants`  | Framework-agnostic CVA resolvers (pure TS, no React, no DOM) | Pulled in by `reference`; install directly only if you render the BEM classes yourself                            |
| `@fubaritico/behaviors` | Component behaviour services (pure TS, no React, no DOM)     | Pulled in by `reference`; use directly to drive a component from outside, or to build another framework's adapter |
| `@fubaritico/react`     | The React components                                         | **Required** for React.                                                                                           |

There is **no Tailwind anywhere** in these packages, and none is required of you.

## Installing from GitHub Packages

The packages live on **GitHub Packages** under the `@fubaritico` scope (no tarballs, no overrides).
GitHub requires a token **even to install public packages**, so two things on the consumer side:

```ini
# .npmrc at the consumer's root (committed)
@fubaritico:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

- **Locally**: a GitHub personal access token (classic) with `read:packages`, exported as
  `NODE_AUTH_TOKEN` (or put in your user `~/.npmrc` — never commit it).
- **In CI** (GitHub Actions): `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}` works once the package
  settings grant the consuming repository read access; otherwise use a PAT secret.

```bash
pnpm add @fubaritico/tokens @fubaritico/styles @fubaritico/react
```

> **Warning** — `@fubaritico/react` declares `next` and `react-router` as **optional** peers
> (only `NextLinkButton` and `LinkButton` use them), but **GitHub Packages drops
> `peerDependenciesMeta` from the metadata it serves**, so pnpm sees two plain peers and
> auto-installs them (`react-router` 8 then asks React >= 19.2.7). If you use neither adapter,
> add `auto-install-peers=false` to your `.npmrc`:
> pnpm then only warns about the missing peers. The tarball itself is correct — this is a registry
> limitation, not fixable by republishing.

Every package carries the **same version** (they are released together): upgrade them together.

## Wiring it up

Load the CSS once, at your application entry, in this order:

```ts
import '@fubaritico/tokens/css' // 1. the variables the skin reads
import '@fubaritico/styles' // 2. the skin itself
```

Order matters: the skin resolves `var(--color-*)`, `var(--spacing-*)` and friends from the tokens
sheet. Then import components by their own subpath:

```tsx
import { Button } from '@fubaritico/react/Button'
import { Drawer } from '@fubaritico/react/Drawer'
```

The package barrel (`@fubaritico/react`) works too and re-exports everything, but the
subpath keeps your bundle honest.

> **The components import no CSS of their own.** Nothing styles itself by side effect: forget step
> 2 and you get working, accessible, completely unstyled components. That is deliberate — the skin
> is swappable.

### Fonts

The DS does not ship fonts. `--font-inter` resolves to
`'Inter', 'Roboto', ui-sans-serif, system-ui, sans-serif`, so without them you fall back to the
system sans-serif — never to a serif. Load Inter and Roboto yourself if you want the intended look.

### Your app needs a base font

The DS ships **no global reset**, by design. Each skin block declares its own `font-family`, but
loose text _outside_ a component falls back to the browser default (a serif). Set a base font on
your app shell, as any application normally would:

```css
body {
  font-family: var(--font-inter);
  color: var(--color-text);
}
```

## What is NOT in this release

|                                  | Why                                                                                               |
| -------------------------------- | ------------------------------------------------------------------------------------------------- |
| `Carousel`                       | Still on Tailwind; excluded so the package stays Tailwind-free. In the migration queue.           |
| `next/*` adapters (`NextImage`…) | Same. `NextLinkButton` **is** included — it only needs `next/link`, declared as an optional peer. |
| `HeroImage`, `TrailerCard`       | Coupled to the TMDB domain of the project this DS was extracted from. One is parked, one removed. |
| `DatePicker`, `Toast`            | Not written yet.                                                                                  |

Paths may move in a later release: this package is the React **reference** implementation, and the
long-term deliverables are per-framework packages generated from a Web Component core.

## Theming and overriding

Three levels, from the most surgical to the broadest.

**1. One instance** — every component exposes `--ui-<block>-*` custom properties:

```tsx
<ProgressBar
  value={62}
  aria-label="Upload"
  style={
    { '--ui-progress-bar-indicator-color': 'rebeccapurple' } as CSSProperties
  }
/>
```

**2. One theme** — redefine a token and every component that reads it follows:

```css
:root {
  --color-primary: #1d4ed8; /* re-skins Button, Tabs, ProgressBar, … */
}
```

**3. Anything else** — the skin lives in `@layer ui.components`, so **any unlayered rule of yours
wins**, with no specificity war and no `!important`:

```css
.ui-button {
  letter-spacing: 0.02em;
}
```

**Corners, one by one.** Every radius is `--ui-<block>-radius` (all four corners) plus four
**optional, logical** corners that fall back to it: `-start-start`, `-start-end`, `-end-start`,
`-end-end` (top-left, top-right, bottom-left, bottom-right in a left-to-right page; mirrored in
right-to-left). Set only the ones you need:

```css
.my-tab-panel.ui-card {
  --ui-card-radius: 0;
  --ui-card-radius-start-start: 12px; /* round the top edge only */
  --ui-card-radius-start-end: 12px;
}
```

Corners read the `--radius-*` tokens, so a theme can square or round the whole system at once.
Shapes that are round by nature (avatar, spinner, slider and color-picker thumbs, dots) have no
corners to set: one radius on `--radius-full`, so a square-cornered theme never squares them.

> **`display` on `Modal`, `Drawer` or `Popover` does nothing while they are closed.** A closed
> native `<dialog>` / `[popover]` is hidden by a browser rule that any author `display` would
> override, leaving it on screen. The skin guards that state in its first layer (`ui.reset`, with
> `!important`), so your class or `style` cannot break it. It does apply once open, but that layout
> belongs to the skin: position their content with `--ui-modal-place-items` or a rule on a child.

## Conventions worth knowing before you write code

- **Logical properties throughout.** `side="start"` on a Drawer is the inline-start edge — the left
  in English, the right in Arabic. Same for `metaStart` / `metaEnd` on ProgressBar. Nothing is
  hard-coded left or right.
- **Neutral by default.** The DS default is greyscale; brand or semantic colour is opt-in through a
  closed `variant` axis. There is no free-form `color` prop anywhere.
- **Accessible names are often required at compile time.** `Modal`, `Drawer` and `ProgressBar` take
  a mandatory `aria-label`, because the underlying role has no content to derive a name from.
- **Sizes are always `sm | md | lg`**, and `md` is the default that emits no modifier class.
- **Components are controlled.** `Modal`, `Drawer` and `BottomSheet` take `open` + `onClose` and
  never close themselves; honouring the callback is your job.

## Per-component documentation

Every shipped component carries its own README **inside the package**:

```
node_modules/@fubaritico/react/dist/components/<Name>/README.md
```

Each one follows the same plan — identity, capabilities, import, basic usage, variants, edge cases,
a props table, accessibility, and a **Notes** section listing the traps. Read the Notes before
using a component; that is where the non-obvious behaviour is written down.

## Reporting a problem

The components are the reference implementation and are still moving. If something looks wrong,
check the component's README Notes first: several behaviours that look like bugs (an unpadded
`Card` root, a `Rating` that is display-only, a `BottomSheet` that does not trap focus) are
documented, deliberate decisions.
