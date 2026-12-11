import { useState, type ReactNode } from 'react';

import { Button } from '../button/Button';
import { createIcon } from '../icons/Icon';
import { DropdownItemCheckbox, DropdownMenu } from '../menu/DropdownMenu';
import './filters.css';

const AddIcon = createIcon('Add', 'AddIcon');

export type MoreFilter = {
  id: string;
  /** Name in the "Mais" menu, the same as the filter's label. */
  label: string;
  /** The filter itself, usually a `FilterButton`. */
  filter: ReactNode;
  /** A filter with a value is always on the row. */
  isApplied: boolean;
  /** Empties the filter when the person takes it off the row. */
  onRemove: () => void;
};

export type FilterBarProps = {
  /**
   * The row, in this order: the `SegmentedControl` (only when the list has two real modes), the
   * `SearchField`, then the `FilterButton`s always shown.
   */
  children: ReactNode;
  /** Filters behind "Mais": the person adds them to the row; an applied one stays on it. */
  more?: MoreFilter[];
  /** Whether any filter or search is applied: shows "Redefinir". */
  isFiltered?: boolean;
  /** Empties every filter and the search. */
  onReset?: () => void;
  /** Actions at the end of the row, after "Redefinir" (such as saving the search). */
  end?: ReactNode;
  /** Accessible name of the row. */
  label?: string;
  testId?: string;
};

/**
 * The filters of a list, in the Jira pattern, as the `bottomBar` of the `PageHeader`: one row of
 * compact controls of the same height that wraps when narrow, in a fixed order: view switch, search,
 * filters, "Mais", a divider, "Redefinir" (only while something is applied), then the end actions.
 * Every filter applies as it is chosen; there is no "Filtrar" button.
 */
export function FilterBar({ children, more = [], isFiltered = false, onReset, end, label = 'Filtros', testId }: FilterBarProps) {
  const [added, setAdded] = useState<string[]>([]);
  const shown = more.filter((filter) => filter.isApplied || added.includes(filter.id));
  const showReset = isFiltered && onReset !== undefined;
  const hasEnd = end !== undefined && end !== null && end !== false;

  const toggle = (filter: MoreFilter, on: boolean) => {
    setAdded((current) => (on ? [...current, filter.id] : current.filter((id) => id !== filter.id)));
    if (!on && filter.isApplied) filter.onRemove();
  };

  return (
    <div className="ui-filter-bar" role="group" aria-label={label} data-testid={testId}>
      {children}
      {shown.map((filter) => (
        <div key={filter.id} className="ui-filter-bar__item">
          {filter.filter}
        </div>
      ))}
      {more.length > 0 && (
        <DropdownMenu trigger={<Button iconAfter={AddIcon}>Mais</Button>}>
          {more.map((filter) => (
            <DropdownItemCheckbox key={filter.id} isChecked={shown.includes(filter)} onChange={(on) => toggle(filter, on)}>
              {filter.label}
            </DropdownItemCheckbox>
          ))}
        </DropdownMenu>
      )}
      {(showReset || hasEnd) && <span className="ui-filter-bar__divider" aria-hidden="true" />}
      {showReset && (
        <Button
          appearance="subtle"
          onClick={() => {
            setAdded([]);
            onReset();
          }}
        >
          Redefinir
        </Button>
      )}
      {hasEnd && end}
    </div>
  );
}
