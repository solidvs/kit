# Layout rules of the platform UI

Binding for every system built on `@solidvs/ui` (0.9.0 and later). They follow the patterns of the
Atlassian Design System and Jira, the design the kit already uses for its tokens, shell, board and
project page, restated in our own words; no code or asset of theirs is used. A screen that breaks a
rule needs a reason in its pull request.

## 1. Page

- **One `PageHeader` per page**: breadcrumbs (the path from the list down; the page itself is the
  title, not a crumb), one `h1` title, an optional status lozenge right after it (`titleAfter`) and
  the page actions at the end of the title row, primary last. No "Voltar" button: the breadcrumb is
  the way back.
- **Views of one subject are tabs** (`PageHeader.tabs`, `AreaPage.tabs`), each a route.
- **The same header on every screen** (Jira pattern), top to bottom: breadcrumbs (14 px,
  `text.muted`, no icon), the `h1`, the item's tabs, a 1 px line across the whole content area, then
  the page's `FilterBar` (`bottomBar`). The root page of an item (Início, Notas, Cadastros,
  Administração) passes no breadcrumbs: `PageHeader` shows the system's name there ("Transportes",
  "Suprimentos", "Identity"), linking to Início, so the top is the same on every screen. The name is
  the `systemName` the portal gives `AppShell`; never write it again in the page.
- **The header is fixed**: inside `Page` it stays at the top of the content area while only the
  content scrolls, and a `DynamicTable`'s header sticks right under it, also when the table is wider
  than the page and scrolls sideways (the header follows both scrolls; no column is hidden for it).
  Once the content scrolls under the header, a line closes it below the filter bar too.
- **On a phone (640 px or less) nothing is fixed**: neither the page header nor the table header;
  both scroll with the page, so the content keeps the screen. The actions wrap and the tabs scroll
  sideways.
- **Page actions, in this order**, at the end of the title row: plain buttons ("Minhas notas"), menu
  buttons with a chevron ("Classificar por"), the view switch (`SegmentedControl`), the primary
  action if the page has one, and `MoreActions` ("…", "Mais ações") always last, holding the less
  used actions. When narrow they wrap onto more lines; they never run off the page.
- **Tabs or segmented control**: screens that are routes (each with its own address) are tabs.
  A `SegmentedControl` only switches how the same list is shown, or filters it with two to four
  options; it never leads to another screen. On a phone the tabs scroll sideways, never cut.

## 1a. Side nav and tabs

- **The side nav has only loose items**: no section headings and no parent that opens and closes.
  Screens that belong together are **one item**, and its page shows them as tabs under the title
  (`PageHeader.tabs`), each tab a route. Every page of the item repeats the same title (the item's
  name) and the same tabs; the selected tab says which screen it is.
- **One level of tabs.** A screen that had tabs of its own gives them to the item, named in full
  ("Performance por UF", "Log de acessos"); never tabs inside a tab.
- **Every register of a system is a tab of one item "Cadastros"** (`RegisterIcon`), in every
  system, even when the person sees a single register. The system's own settings (parameters,
  routines) are not registers: they are tabs of "Administração".
- A tab shows only to whom may use it; an item whose tabs are all hidden is not in the side nav.
- The page of one record opened from a tab (a customer, a person) has no item tabs: its breadcrumbs
  start with the item and the tab ("Cadastros › Clientes"), and the item stays selected.
- **Page gutter** comes from `Page` (24 px top, 32 px sides, 16 px on a phone). `width="narrow"`
  (864 px) for a form alone, `wide` (1296 px) for a record, `full` for tables and boards.
- **The page of one record** uses `DetailLayout`: what the person does with it (forms, lists,
  activity) in the main column; its data in `DetailsPanel`s in the 360 px column beside it. Below
  880 px of content the details come first.
- **A page outside the shell** (sign-in, "sem acesso", a link sent to someone outside) is a
  `StandalonePage`: a bar with the system's mark and name, the content centered in a card (400 px
  for a message or sign-in, 640 for a short form, 960 for a page of work). Never bare text on the
  page.

## 2. Containers

- **`Card`** is the only container of page content: flat, default surface, 1 px border, radius 8,
  padding 16, title `h2` 16 px. Raised surface and shadow are for things that move (board cards,
  overlays), never for a static block.
- **Never a card inside a card.** Inside a card, group with `FormSection` or a heading.
- Space between cards: 16 px in a column, 24 px between columns and between page sections.

## 3. Reading versus editing

- **Read-only data is a `DescriptionList`**, never disabled fields and never the field grid of a
  form. `horizontal` (label column up to 176 px, value beside it) in a details panel; `vertical`
  (label above value, 2 or 3 columns that drop to 1 when narrow) for a summary inside the main
  column. An empty value shows "—".
- Status is a `Lozenge`, money and quantities are right-aligned in tables and formatted pt-BR.

## 4. Forms

- **One column.** Fields stack 16 px apart; sections (`FormSection`, title 14 px) 24 px apart.
  Short fields that belong together (two dates, code and name) may share a `FormRow`; every field of
  a row starts on the same line because each has its own label above.
- **Every control sits in a `Field`**: label above (12 px, semibold, muted), red `*` after the label
  when required, helper below, and the error **replacing** the helper, with an icon, while it lasts.
  The placeholder is never the label (only a search with a magnifier may do without one, and it keeps
  `isLabelHidden`).
- **Width follows the content**, not the container: `xsmall` 80 px (code, quantity), `small` 176 px
  (date, short number), `medium` 256 px (name, select), `large` 352 px (e-mail, title), `xlarge`
  496 px, `full` only for long text.
- **A checkbox has its own label** to its right, and is never the title of another field.
- **A field that depends on a choice appears** when the choice is made (a checkbox that reveals the
  date it asks for); it is not shown disabled.
- **The footer** (`FormFooter`) is the last row of the form, inside the card's footer: buttons at the
  end, primary last, "Cancelar" subtle before it. One primary action per form.
- Saving shows the button text in progress ("Gravando…"); the result is a `SectionMessage` above the
  form (success) or inside it (error), never a browser alert.

## 5. Controls

- **No native control is drawn by the browser**: dates are `DatePicker` (typing dd/mm/aaaa with the
  slashes added, calendar in pt-BR, clear button, min and max; value `AAAA-MM-DD`), choices are
  `Select` (search turns on from 9 options), boxes are `Checkbox`, long text is `TextArea`, date and
  time is `DateTimePicker`, and one choice among up to five visible options is a `RadioGroup`.
- All controls are 40 px tall (32 px with `isCompact` in filter bars and dense tables), radius 6,
  focus ring 2 px in `border.focused`, invalid border `border.danger`.

## 6. Tables and filters

- **Lists are `DynamicTable`**: header 12 px semibold with sort where it helps (aria-sort), row 40 px
  with hover, the whole row opens the record (Tab and Enter included), money right-aligned, the count
  ("N itens") and pages under the table.
- **Empty is an `EmptyState`** (icon, what is empty, what to do), never a bare sentence.
- **Loading is a `Spinner`** where the content will appear (`LoadingState` for a page or section,
  `isLoading` on a table, `Skeleton` when the shape is known), never the word "Carregando…" alone.
- **Filters are a `FilterBar` in the `PageHeader`** (`bottomBar`), never a row of fields built by the
  screen. Every control of the bar is 32 px tall. Order: the `SegmentedControl` (only when the list
  has two real modes), the `SearchField`, the `FilterButton`s, "Mais" (`more`, the filters not shown
  until the person adds them), a divider, "Redefinir" (only while a filter or the search is applied),
  then the end actions.
- **A filter applies as it is chosen**: no "Filtrar" button. `SearchField` searches a moment after
  typing stops (`searchOn="enter"` for a heavy query), with the magnifier inside at the end and the
  placeholder saying what it searches ("Pesquisar notas").
- **A filter is a `FilterButton`**, never a `Select` or a field in the bar: label and chevron, its
  choice in a popover (`multi` checkboxes and `single` options, both with a search from 9 options,
  `text` for one typed value such as a number or a code, `period` with "De" and "Até", or `custom`
  fields, such as a range, with "Aplicar"). Once applied it shows the value in the selected
  look: "Status: Aberto" for one, "Status (2)" for more. A filter that always has a value, such
  as the month of a list read month by month, is a `single` with `isRequired`: no "Limpar", and
  the button shows the value ("Mês: Dezembro") without the selected look; "Redefinir" takes it
  back to its default.
- **Filters live in the address** when the list can be linked to: "Redefinir" and the browser's
  back button then do what the person expects.

## 7. Messages

- **`SectionMessage`** for anything about a part of the screen: `information`, `success`, `warning`,
  `error`, `discovery`. A title says the issue, the text says how to go on; errors list every
  problem the server returned. It replaces the home-made `Problems` and `Notice`.
- **Asking before an action** is `useConfirm()`, never `window.confirm`: the title is the question
  ("Remover a ligação?"), the text says what happens, the button repeats the verb ("Remover").
  `appearance: 'danger'` for what cannot be undone.
- **A page the person cannot use** (no permission, not found) shows a `SectionMessage` or an
  `EmptyState` with the way out, and nothing of the page that would not work: never the form
  behind an error, never "Carregando…" after the answer came.

## 8. Shell

- **No button without an action.** The top nav shows search, app switcher, notifications and
  settings only when the system passes their handler (`onSearch`, `onAppSwitch`, `onNotifications`,
  `onSettings` with `showSettings`).
- **The avatar opens the profile menu**: name and e-mail, Tema (Claro, Escuro, Igual ao sistema),
  the help item (`helpHref`, label `helpLabel`, default "Ajuda"; opens in a new tab; the address
  comes from the system's configuration, never from the kit), Sair (`onSignOut`). Theme and sign out live nowhere else; the side nav footer is
  not for "Sair".

## 9. Interaction details

- Hover uses plain `:hover`, never `@media (hover: hover)` (some of our Chrome installs report no
  hover capability).
- Every interactive element is reachable with the keyboard and shows the focus ring; menus and
  popovers close on Escape and return focus to their trigger.
- Styles use tokens (`token('space.16')`, `var(--ui-border)`), never raw colors.
