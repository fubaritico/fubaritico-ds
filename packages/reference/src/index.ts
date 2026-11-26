export { Alert } from './components/Alert'
export type { AlertProps, AlertVariant } from './components/Alert'

export { Avatar } from './components/Avatar'
export type {
  AvatarProps,
  AvatarSize,
  AvatarImageProps,
  AvatarFallbackProps,
  AvatarIconProps,
  AvatarInitialsProps,
  AvatarImageStatus,
} from './components/Avatar'

export { Badge } from './components/Badge'
export type {
  BadgeBaseProps,
  BadgeProps,
  BadgeSize,
  BadgeVariant,
  RemovableBadgeProps,
  StaticBadgeProps,
} from './components/Badge'

export { Button } from './components/Button'
export type { ButtonProps } from './components/Button'
// Router-coupled Button adapters are intentionally NOT re-exported here — import them from their
// dedicated subpaths so the plain `Button` stays framework-free (presentational-first):
//   import { LinkButton } from '@fubaritico/react/LinkButton'         (react-router)
//   import { NextLinkButton } from '@fubaritico/react/NextLinkButton' (next)

export { Card } from './components/Card'
export type {
  CardProps,
  CardVariant,
  CardSlotProps,
  CardFooterProps,
  CardFooterAlign,
} from './components/Card'

export { Chat } from './components/Chat'
export type {
  ChatComposerProps,
  ChatEmptyProps,
  ChatLabels,
  ChatMessage,
  ChatMessageStatus,
  ChatProps,
  ChatRole,
  ChatSuggestionProps,
  ChatSuggestionsProps,
  ChatThreadProps,
} from './components/Chat'

export { Checkbox } from './components/Checkbox'
export type { CheckboxProps, CheckboxSize } from './components/Checkbox'
export { ColorField } from './components/ColorField'
export type { ColorFieldProps } from './components/ColorField'
export { ColorPicker, useColorPickerController } from './components/ColorPicker'
export type {
  ColorClipboard,
  ColorPickerAreaProps,
  ColorPickerController,
  ColorPickerCopyButtonProps,
  ColorPickerDensity,
  ColorPickerHexFieldProps,
  ColorPickerMode,
  ColorPickerModeGroupProps,
  ColorPickerPasteButtonProps,
  ColorPickerProps,
  ColorPickerSwatchProps,
  ColorPickerTrackProps,
  ColorValue,
  HsvaColor,
  NoColor,
} from './components/ColorPicker'

export {
  default as DataTable,
  DataTableVirtualized,
} from './components/DataTable'
export type {
  DataTableProps,
  DataTableVirtualizedProps,
} from './components/DataTable'

export { Drawer } from './components/Drawer'
export type {
  DrawerProps,
  DrawerHeaderProps,
  DrawerBodyProps,
  DrawerFooterProps,
  DrawerSide,
  DrawerSize,
  DrawerVariant,
} from './components/Drawer'

export { Dropdown } from './components/Dropdown'
export type { DropdownProps, DropdownOption } from './components/Dropdown'

export { BottomSheet } from './components/BottomSheet'
export type {
  BottomSheetProps,
  BottomSheetHeaderProps,
  BottomSheetBodyProps,
  BottomSheetVariant,
} from './components/BottomSheet'

export { Icon, isIconName } from './components/Icon'
export type { IconProps, IconName, IconSize } from './components/Icon'

export { IconButton } from './components/IconButton'
export type { IconButtonProps } from './components/IconButton'

export { Image } from './components/Image'
export type {
  AspectRatio,
  ImageLoading,
  ImageProps,
  ImageState,
} from './components/Image'

export { Input } from './components/Input'
export type {
  InputProps,
  InputSize,
  InputVariant,
  InputMessageType,
} from './components/Input'

export { ListboxItem, ListboxList } from './components/Listbox'
export type {
  ListboxItemProps,
  ListboxItemState,
  ListboxListProps,
  ListboxVariant,
} from './components/Listbox'

export { Menu } from './components/Menu'
export type { MenuProps, MenuItemProps, MenuVariant } from './components/Menu'

export { Modal } from './components/Modal'
export type { ModalProps } from './components/Modal'

export { Pagination } from './components/Pagination'
export type { PaginationProps } from './components/Pagination'
export { Popover } from './components/Popover'
export type {
  PopoverContentProps,
  PopoverProps,
  PopoverTriggerProps,
} from './components/Popover'

export { ProgressBar } from './components/ProgressBar'
export type {
  ProgressBarProps,
  ProgressBarSize,
  ProgressBarVariant,
} from './components/ProgressBar'

export { Rating } from './components/Rating'
export type {
  RatingProps,
  RatingSize,
  RatingVariant,
} from './components/Rating'

export { Tabs } from './components/Tabs'
export type { TabsProps, TabsVariant } from './components/Tabs'

export { Textarea } from './components/Textarea'
export type {
  TextareaAutoResizeProps,
  TextareaBaseProps,
  TextareaFixedProps,
  TextareaMessageType,
  TextareaProps,
  TextareaSize,
  TextareaVariant,
} from './components/Textarea'

export { TruncatedText } from './components/TruncatedText'
export type { TruncatedTextProps } from './components/TruncatedText'

export { Toaster, createToastApi, toast } from './components/Toast'
export type {
  ReactToastContent,
  ReactToaster,
  ToastApi,
  ToastCustomOptions,
  ToasterPosition,
  ToasterProps,
  ToastMessageOptions,
  ToastOptions,
  ToastVariant,
} from './components/Toast'
export { Tooltip, useTooltip } from './components/Tooltip'
export type {
  TooltipProps,
  TooltipPlacement,
  TooltipManualPosition,
  TooltipPosition,
  UseTooltipOptions,
  UseTooltipResult,
} from './components/Tooltip'

export { Skeleton } from './components/Skeleton'
export type { SkeletonProps, SkeletonShape } from './components/Skeleton'

export { Typography } from './components/Typography'
export type {
  TypographyProps,
  TypographyVariant,
} from './components/Typography'

export { MultiSelect } from './components/MultiSelect'
export type {
  MultiSelectMessageType,
  MultiSelectMessages,
  MultiSelectOption,
  MultiSelectProps,
  MultiSelectSize,
  MultiSelectVariant,
} from './components/MultiSelect'

export { Portal } from './components/Portal'
export type { PortalProps } from './components/Portal'

export { Slider } from './components/Slider'
export type { SliderProps, SliderSize } from './components/Slider'

export { Spinner } from './components/Spinner'
export type { SpinnerProps, SpinnerSize } from './components/Spinner'

export { Typeahead } from './components/Typeahead'
export type {
  TypeaheadProps,
  TypeaheadItemProps,
  TypeaheadEmptyProps,
  TypeaheadInputProps,
  TypeaheadMenuProps,
} from './components/Typeahead'
