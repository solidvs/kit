# Components added in 0.9.0

Every component reads its field (`Field`) for id, `aria-describedby`, required, invalid and disabled
state, so a form only writes the label once. Values are strings, as with the browser's controls:
empty means nothing chosen. All are in the gallery (`packages/gallery`, sections `forms`, `table`,
`messages`, `status-badges`, `record`, `choices`, `confirm-open`, `standalone`, `shell-minimal`, `shell-profile-menu`).

| Component | Props (main) | Replaces in the systems |
|---|---|---|
| `Field` | `label`, `isRequired`, `helperMessage`, `errorMessage`, `width` (`xsmall` 80 · `small` 176 · `medium` 256 · `large` 352 · `xlarge` 496 · `full`), `isLabelHidden`, `isDisabled`, `id`; children or `(state) => control` | `FormField` |
| `Form` | `onSubmit(event)` (no reload; native validation first) | `<form>` + `preventDefault` |
| `FormSection` | `title`, `description`, `headingLevel` | headings inside forms |
| `FormRow` | short fields side by side, same top line | `FieldGrid` in forms |
| `FormFooter` | `align` (`end`), `description`; children = buttons, primary last | loose `Inline` of buttons |
| `Select` | `options: {value,label,description?,isDisabled?}[]`, `value`, `onChange(value)`, `placeholder`, `isSearchable` (default from 9 options), `isClearable`, `isCompact`, `isInvalid`, `isDisabled`, `noOptionsMessage` | native `<select>` (`Select` of Controls) |
| `DatePicker` | `value` / `onChange` in `AAAA-MM-DD` (empty = none), `minDate`, `maxDate`, `isClearable`, `isCompact`, `placeholder` (`dd/mm/aaaa`) | `<input type="date">` (`Input`) |
| `DateTimePicker` | `value` / `onChange` in `AAAA-MM-DDTHH:mm` (the datetime-local format; empty while a part is missing), `minDate`, `maxDate`, `isCompact`; time typed as `hh:mm` | `<input type="datetime-local">` |
| `RadioGroup` | `label`, `description`, `options: {value,label,description?,isDisabled?}[]`, `value` ('' = none), `onChange(value)`, `isInline`, `isRequired`, `isDisabled`, `helperMessage`, `errorMessage`, `name` | native radios |
| `useConfirm()` | `confirm({title, description, confirmLabel, cancelLabel, appearance: default · warning · danger})` → `Promise<boolean>`; the dialog is rendered by `PlatformProvider` | `window.confirm` |
| `StandalonePage` | `systemName`, `systemIcon`, `headerActions`, `title`, `description`, `width` (`small` 400 · `medium` 640 · `large` 960), `isCard` | pages outside the shell: sign-in, "sem acesso", public links |
| `Calendar` | `value`, `onChange`, `minDate`, `maxDate`, `autoFocus` | — |
| `Checkbox` | `label`, `description`, `isChecked`, `onChange(checked)`, `isIndeterminate`, `isDisabled`, `isInvalid`, `isRequired`, `name`, `value` | native checkbox (`Checkbox` of Controls) |
| `CheckboxGroup` | `label` (legend), `description`, `helperMessage`, `errorMessage`, `isInline` | lists of checkboxes |
| `TextArea` | textarea props + `minimumRows`, `resize` (`smart` grows with the text), `isInvalid` | native `<textarea>` |
| `SectionMessage` | `appearance` (`information` · `success` · `warning` · `error` · `discovery`), `title`, children, `actions: {label, href?, onClick?}[]` | `Problems`, `Notice`, colored `Text` |
| `DynamicTable` | `rows`, `columns: {key,label,render,align?,width?,sortValue?,shouldWrap?}[]`, `rowKey`, `label`, `onRowClick`, `rowLabel`, `emptyView`, `isLoading`, `defaultSort` / `sort` + `onSort`, `rowsPerPage`, `showCount`, `totalCount` | `Table` |
| `EmptyState` | `header`, `description`, `icon`, `primaryAction`, `secondaryAction`, `width` (`narrow` 304 · `wide` 464), `headingLevel` | "Nenhum …" text |
| `Spinner`, `LoadingState`, `Skeleton` | `label`, `size` (16 · 24); `LoadingState` children; `Skeleton` `width`, `height`, `borderRadius` | `Loading` ("Carregando…") |
| `StatusBadge` | `stage` (`todo` · `started` · `inprogress` · `review` · `done` · `canceled`), children (the status text), `spacing` (`default` 24 · `compact` 20), `isIconOnly` (text goes to the tooltip), `maxWidth` (200) | `Lozenge` used for a work status (a stage of a flow); attributes such as active/inactive stay on `Lozenge` |
| `PageHeader` | `breadcrumbs: {label,href}[]`, `title`, `titleAfter`, `actions`, `bottomBar`, `tabs` + `selectedTabId`, `navigate` | `Page` title row, "Voltar" buttons |
| `Page` | `header`, `width` (`narrow` · `wide` · `full`) | `Page` of Controls |
| `DetailLayout` | `aside` (details), children (work) | stacked `Panel`s of a record |
| `Card` | `title`, `description`, `actions`, `footer`, `headingLevel` | `Panel` |
| `DescriptionList` | `items: {label,value,isWide?}[]`, `layout` (`horizontal` · `vertical`), `columns` | `Field` grids of read-only data |
| `DetailsPanel` | `title`, `items`, `actions`, children (instead of the list) | — |
| `DropdownLinkItem`, `DropdownSeparator`, `DropdownHeader` | link item (`href`, `isExternal`), line, static header | — |
| `useFieldControl()` | the enclosing field's state, for a custom control | — |

## AppShell

New props: `userEmail`, `onSignOut`, `helpHref`, `helpLabel` (default "Ajuda"), `onNotifications`,
`onAppSwitch`. The avatar opens the profile menu (name, e-mail, Tema, help item, Sair). The help item
opens `helpHref` in a new tab and is drawn only when the system passes it; the kit holds no address. See the release note for what stopped rendering.
