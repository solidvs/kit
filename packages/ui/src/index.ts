/**
 * @solidvs/ui — the platform's single UI entry point (ADR-0011).
 *
 * Platform code only: behavior from Base UI and dnd-kit (MIT), fonts Inter and JetBrains Mono
 * (SIL OFL 1.1, see NOTICE). Systems import from here only.
 */
export { PlatformProvider, useColorMode, type ColorMode } from './theme/PlatformProvider';
export { token, type Space, type TokenName } from './token';
export { Box, type BoxProps } from './primitives/Box';
export { Inline, Stack, type InlineProps, type StackProps } from './primitives/Flex';
export { Heading, Text, type HeadingProps, type TextProps } from './primitives/Text';
export { Button, IconButton, type ButtonAppearance, type ButtonProps, type IconButtonProps } from './button/Button';
export { Lozenge, type LozengeProps } from './lozenge/Lozenge';
export { StatusBadge, STATUS_STAGES, type StatusBadgeProps, type StatusStage } from './status-badge/StatusBadge';
export { Badge, type BadgeProps } from './badge/Badge';
export { Avatar, type AvatarProps } from './avatar/Avatar';
export { AvatarGroup, type AvatarGroupProps } from './avatar/AvatarGroup';
export { Tooltip, TooltipGroup, type TooltipProps } from './tooltip/Tooltip';
export {
  DropdownMenu,
  DropdownItem,
  DropdownItemCheckbox,
  DropdownItemRadio,
  DropdownItemRadioGroup,
  DropdownLinkItem,
  DropdownSeparator,
  DropdownHeader,
  type DropdownItemCheckboxProps,
  type DropdownItemProps,
  type DropdownLinkItemProps,
  type DropdownItemRadioGroupProps,
  type DropdownItemRadioProps,
  type DropdownMenuProps,
  type DropdownPlacement,
} from './menu/DropdownMenu';
export { MoreActions, type MoreActionsProps } from './menu/MoreActions';
export { FilterBar, type FilterBarProps, type MoreFilter } from './filters/FilterBar';
export { FilterButton, type FilterButtonProps, type FilterOption, type FilterPeriod } from './filters/FilterButton';
export { SearchField, type SearchFieldProps } from './filters/SearchField';
export { SegmentedControl, type SegmentedControlProps, type SegmentedOption } from './filters/SegmentedControl';
export { Tabs, TabList, Tab, TabPanel, type TabsProps, type TabListProps, type TabProps, type TabPanelProps } from './tabs/Tabs';
export { Breadcrumbs, BreadcrumbsItem, type BreadcrumbsProps, type BreadcrumbsItemProps } from './breadcrumbs/Breadcrumbs';
export { Textfield, type TextfieldProps } from './textfield/Textfield';
export { TextArea, type TextAreaProps } from './textarea/TextArea';
export { Field, type FieldProps, type FieldWidth } from './field/Field';
export { useFieldControl, type FieldControlState } from './field/context';
export { Form, FormSection, FormRow, FormFooter, type FormProps, type FormSectionProps, type FormRowProps, type FormFooterProps } from './form/Form';
export { Select, type SelectOption, type SelectProps } from './select/Select';
export { Checkbox, CheckboxGroup, type CheckboxProps, type CheckboxGroupProps } from './checkbox/Checkbox';
export { DatePicker, type DatePickerProps } from './date-picker/DatePicker';
export { DateTimePicker, type DateTimePickerProps } from './date-picker/DateTimePicker';
export { RadioGroup, type RadioGroupProps, type RadioOption } from './radio/Radio';
export { ConfirmProvider, useConfirm, type ConfirmOptions } from './confirm/Confirm';
export { Calendar, type CalendarProps } from './date-picker/Calendar';
export { SectionMessage, type SectionMessageAction, type SectionMessageAppearance, type SectionMessageProps } from './section-message/SectionMessage';
export { Spinner, LoadingState, Skeleton, type SpinnerProps, type LoadingStateProps, type SkeletonProps } from './spinner/Spinner';
export { EmptyState, type EmptyStateProps } from './empty-state/EmptyState';
export { DynamicTable, type DynamicTableProps, type TableColumn, type TableSort, type SortOrder } from './table/DynamicTable';
export { Card, type CardProps } from './card/Card';
export { DescriptionList, DetailsPanel, type DescriptionItem, type DescriptionListProps, type DetailsPanelProps } from './details/DescriptionList';
export { AppShell, type AppShellProps } from './shell/AppShell';
export { ProjectMark, type ProjectMarkProps, type ProjectMarkSize } from './project-mark/ProjectMark';
export {
  PROJECT_MARK_COLORS,
  PROJECT_MARK_GLYPHS,
  renderProjectMarkSvg,
  resolveProjectMark,
  type ProjectMarkColor,
  type ProjectMarkGlyph,
  type ProjectMarkSpec,
} from './project-mark/model';
export {
  NavMenuItem,
  navItemContains,
  ProjectsMenuItem,
  SideNavMenu,
  type Navigate,
  type NavItem,
  type NavSection,
  type ProjectLink,
  type ProjectsMenuItemProps,
} from './shell/side-nav';
export { ProjectPage, type ProjectPageProps, type ProjectView } from './page/ProjectPage';
export { AreaPage, type AreaBreadcrumb, type AreaPageProps, type AreaTab } from './page/AreaPage';
export { PageHeader, Page, type PageHeaderProps, type PageProps } from './page/PageHeader';
export { DetailLayout, type DetailLayoutProps } from './page/DetailLayout';
export { StandalonePage, type StandalonePageProps } from './page/StandalonePage';
export { Modal, type ModalProps, type ModalWidth } from './modal/Modal';
export { Board, type BoardProps } from './board/Board';
export { moveCard, type CardMove } from './board/move-card';
export type { BoardCardData, BoardColumnData, Priority, WorkType } from './board/types';
export * from './icons';
