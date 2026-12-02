# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [0.12.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.11.0...v0.12.0) (2026-12-02)

**Note:** Version bump only for package @fubaritico/tokens

# [0.11.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.10.0...v0.11.0) (2026-11-26)

**Note:** Version bump only for package @fubaritico/tokens

# [0.10.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.9.0...v0.10.0) (2026-11-14)

**Note:** Version bump only for package @fubaritico/tokens

# [0.9.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.8.0...v0.9.0) (2026-10-30)

### Features

- **reference:** multi-select with search and removable badges, dark input and badge ([b2bdcde](https://github.com/fubaritico/fubaritico-ds/commit/b2bdcde413794ad609001c72b12ea8374d90d70c))

# [0.8.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.7.0...v0.8.0) (2026-10-23)

### Bug Fixes

- **tokens:** lift the success role to 3:1 on white ([af4d7a1](https://github.com/fubaritico/fubaritico-ds/commit/af4d7a1b9f97c6560a3b279cbf49b0f81f378144))

# [0.7.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.6.0...v0.7.0) (2026-10-21)

- feat(tokens)!: rename the colour tokens to roles named after what they paint ([c88df0f](https://github.com/fubaritico/fubaritico-ds/commit/c88df0f2d19cd35c5901b9f8c53cc30a12ea789b))

### BREAKING CHANGES

- foreground, muted, background, secondary, accent, card, popover, input, ring,
  primary-foreground and their variants are removed, with no alias. Overrides of the old names are
  silently ignored: rename them (mapping in the tokens README).

Claude-Session: https://claude.ai/code/session_01QJfJybYnBeCFAZi3gKjBaL

# [0.6.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.5.0...v0.6.0) (2026-10-12)

**Note:** Version bump only for package @fubaritico/tokens

# [0.5.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.4.1...v0.5.0) (2026-10-11)

**Note:** Version bump only for package @fubaritico/tokens

# [0.4.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.3.0...v0.4.0) (2026-10-09)

**Note:** Version bump only for package @fubaritico/tokens

# [0.3.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.2.1...v0.3.0) (2026-10-09)

**Note:** Version bump only for package @fubaritico/tokens

# 0.2.0 (2026-10-09)

### Bug Fixes

- **styles:** raise focus-ring contrast and honour reduced motion on the button skin ([bacc280](https://github.com/fubaritico/fubaritico-ds/commit/bacc28029250b40894cf5448cfc1b6ee43afa818)), closes [#6b6b6](https://github.com/fubaritico/fubaritico-ds/issues/6b6b6)
- **tokens:** darken DataTable column-header text to clear WCAG AA ([2df4c3b](https://github.com/fubaritico/fubaritico-ds/commit/2df4c3b2268d2c04f9868fa4cc3edeb3532db6f0))

### Features

- **reference:** migrate Input onto the native skin ([587712b](https://github.com/fubaritico/fubaritico-ds/commit/587712b82037d16bc39938351e71daa5a795b4f6)), closes [#949494](https://github.com/fubaritico/fubaritico-ds/issues/949494)
- **reference:** migrate Rating onto the native skin (grayscale, display-only) ([f3c572b](https://github.com/fubaritico/fubaritico-ds/commit/f3c572b234973f4367f0819436ea8caa719d6b3b))
- **reference:** migrate Typography to native skin (BEM + CVA + tokens) ([e1b3ba8](https://github.com/fubaritico/fubaritico-ds/commit/e1b3ba8a1e5dba3ae9b615dec9aea3ca3ea2d173))
- **reference:** split Typography body into body1 and body2 ([ffb6a0b](https://github.com/fubaritico/fubaritico-ds/commit/ffb6a0b92f35a28f359b7d97300aadb97156cf33))
- **repo:** make the design system installable, Tailwind-free, in a sibling project ([01be734](https://github.com/fubaritico/fubaritico-ds/commit/01be734c5c7ae73e61ed357b8a5b18f7f0925b4a))
- **styles:** white-label native BEM skin + Badge spike ([fc30ab7](https://github.com/fubaritico/fubaritico-ds/commit/fc30ab7fa818b6d9073d9d08956a497fe3ac0efe)), closes [#1976d2](https://github.com/fubaritico/fubaritico-ds/issues/1976d2)
- **tokens:** 20-step neutral grey scale + dash-ify dotted CSS var names ([fecac53](https://github.com/fubaritico/fubaritico-ds/commit/fecac539c9998c0b77e868fc0b76f59cb075d345))
- **tokens:** add motion duration + easing tokens ([f1c0609](https://github.com/fubaritico/fubaritico-ds/commit/f1c0609df3fce6b6c46ab5df4e9b5a647ebf1f26))
- **tokens:** cap the border-radius scale at 6px ([a902e20](https://github.com/fubaritico/fubaritico-ds/commit/a902e205d5ead5abb8461131649f8d6fd1c732bb))
- **tokens:** make primary default neutral instead of brand blue ([4cebb80](https://github.com/fubaritico/fubaritico-ds/commit/4cebb80c63fdf362ae60b55490d3b6d440aeff7a))
