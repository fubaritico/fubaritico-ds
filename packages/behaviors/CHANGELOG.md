# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [0.12.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.11.0...v0.12.0) (2026-12-02)

**Note:** Version bump only for package @fubaritico/behaviors

# [0.11.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.10.0...v0.11.0) (2026-11-26)

### Features

- **reference:** a headless chat to talk with an agent ([1162591](https://github.com/fubaritico/fubaritico-ds/commit/11625916f072db70ad44d4702320ddf3ed484bc3))

# [0.10.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.9.0...v0.10.0) (2026-11-14)

- feat(reference)!: a "no colour" state for the color picker, beside automatic ([62e9baf](https://github.com/fubaritico/fubaritico-ds/commit/62e9baf44a8d312b22d3d00d36da39df8180e99e))

### Features

- **reference:** copy and paste a colour from the color field ([5656c3d](https://github.com/fubaritico/fubaritico-ds/commit/5656c3dcf2a046a82d42ed56b5aeac34106ad07b))

### BREAKING CHANGES

- ColorPicker.AutoToggle, toggleAuto() and autoToggleAttrs() are removed (use
  ColorPicker.ModeGroup / setMode); colorPickerSwatchVariants takes mode instead of auto;
  ColorPickerLabels gains mode, modeColor, none, noneDescription; automaticDescription defaults to
  "Automatic color".

# [0.9.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.8.0...v0.9.0) (2026-10-30)

### Features

- **reference:** multi-select with search and removable badges, dark input and badge ([b2bdcde](https://github.com/fubaritico/fubaritico-ds/commit/b2bdcde413794ad609001c72b12ea8374d90d70c))

# [0.8.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.7.0...v0.8.0) (2026-10-23)

### Features

- **behaviors:** add the toast machine, one notification stack per page ([947b395](https://github.com/fubaritico/fubaritico-ds/commit/947b395e12f5ff438ff221e44900314aadb1ee0f))
- **behaviors:** one toast view per page, in the host ([a371b1a](https://github.com/fubaritico/fubaritico-ds/commit/a371b1a3423d2d8927fb20f16caeaf4ad86534ee))
- **behaviors:** own the toast announcements, icons and naming in the machine ([a400fb2](https://github.com/fubaritico/fubaritico-ds/commit/a400fb25c46698f887438b2b6ff4e7b48fac3235))

### BREAKING CHANGES

- **behaviors:** `TooltipService.setOptions` no longer takes `scheduler` (`TooltipOptionsPatch`): the timer port is fixed when the service is created, so a pending timer is always cleared by the scheduler that set it. Pass it to `createTooltipService` instead. `useTooltip` never passed one. ([9afcf37](https://github.com/fubaritico/fubaritico-ds/commit/9afcf37))

### Other changes

- **behaviors:** new shared types `TimerScheduler` and `KeyboardLike.defaultPrevented` (optional) ([9afcf37](https://github.com/fubaritico/fubaritico-ds/commit/9afcf37))

# [0.7.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.6.0...v0.7.0) (2026-10-21)

**Note:** Version bump only for package @fubaritico/behaviors

# [0.6.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.5.0...v0.6.0) (2026-10-12)

### Features

- **behaviors:** drive tooltips with a TooltipService and the useTooltip hook ([6b6cce3](https://github.com/fubaritico/fubaritico-ds/commit/6b6cce305f400a76ea5ec875eeff244443cfb8c5))

# [0.5.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.4.1...v0.5.0) (2026-10-11)

### Features

- **behaviors:** preview a typed hex live and make the compact color picker shorter ([81ee5c2](https://github.com/fubaritico/fubaritico-ds/commit/81ee5c24e3221436256d5af7b4f660be840fa46d))

# [0.4.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.3.0...v0.4.0) (2026-10-09)

### Features

- **reference:** add popover and color field, usable inside a modal dialog ([38f99ae](https://github.com/fubaritico/fubaritico-ds/commit/38f99ae3b15b9d5422aa316072f39a0b3762f49b))

# [0.3.0](https://github.com/fubaritico/fubaritico-ds/compare/v0.2.1...v0.3.0) (2026-10-09)

### Bug Fixes

- **reference:** apply the ColorPicker review — behaviour back in the service, browser-tested ([d79c753](https://github.com/fubaritico/fubaritico-ds/commit/d79c753793e24f92abb764f1769cdfa70b9ebc43))

### Features

- **behaviors:** add ColorPickerService and extract the shared store ([4d897c4](https://github.com/fubaritico/fubaritico-ds/commit/4d897c48659579b7e486adfcfad05e919ed3f4bd))
- **reference:** add the ColorPicker panel on ColorPickerService ([6cb5c5d](https://github.com/fubaritico/fubaritico-ds/commit/6cb5c5d2f0d2637530a665b03b2e746d895bbf58))

# 0.2.0 (2026-10-09)

### Features

- **behaviors:** add TabsService, the first behaviour service ([0503650](https://github.com/fubaritico/fubaritico-ds/commit/05036509b5966300ffad64ae3aba2348fc9daa0e))
- **behaviors:** add the framework-agnostic behaviours package, with colour conversions ([f9d5948](https://github.com/fubaritico/fubaritico-ds/commit/f9d5948cbe9edaf73519b180612fdedd60cc377e))
