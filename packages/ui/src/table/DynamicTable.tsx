import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';

import { Button } from '../button/Button';
import { createIcon } from '../icons/Icon';
import { Spinner } from '../spinner/Spinner';
import './dynamic-table.css';

const ArrowUpIcon = createIcon('ChevronUp', 'ChevronUpIcon');
const ArrowDownIcon = createIcon('ChevronDown', 'ChevronDownIcon');

export type SortOrder = 'ASC' | 'DESC';
export type TableSort = { key: string; order: SortOrder };

export type TableColumn<Row> = {
  key: string;
  label: string;
  render: (row: Row) => ReactNode;
  align?: 'start' | 'end' | 'center';
  /** Any CSS width (`120px`, `20%`); columns without one share the rest. */
  width?: string;
  /** The value the column sorts by; a column without it is not sortable. */
  sortValue?: (row: Row) => string | number | null;
  /** Keeps the cell on one line (default) or lets it wrap. */
  shouldWrap?: boolean;
};

export type DynamicTableProps<Row> = {
  rows: Row[];
  columns: TableColumn<Row>[];
  rowKey: (row: Row) => string | number;
  /** Accessible name of the table, such as "Notas da transportadora". */
  label: string;
  /** Opens a row: the whole row is clickable and reachable with Tab and Enter. */
  onRowClick?: (row: Row) => void;
  /** Accessible name of a row's open action, e.g. `(nota) => \`Abrir nota ${nota.numero}\``. */
  rowLabel?: (row: Row) => string;
  /** Shown instead of the body when there are no rows, usually an `EmptyState`. */
  emptyView?: ReactNode;
  /** Shows a spinner over the rows and dims them. */
  isLoading?: boolean;
  /** Initial sort; the person can change it by clicking a sortable header. */
  defaultSort?: TableSort;
  /** Controlled sort, for a sort done by the server. */
  sort?: TableSort;
  onSort?: (sort: TableSort) => void;
  /** Splits the rows into pages of this size; omit to show them all. */
  rowsPerPage?: number;
  /** Shows "N itens" under the table. */
  showCount?: boolean;
  /** Row count for a server-side list ("N itens" counts these instead of `rows`). */
  totalCount?: number;
  testId?: string;
};

/**
 * Whether the table is wider than its box. Only then the box scrolls sideways: a box that scrolls
 * would hold the sticky header inside it, so a table that fits keeps its header fixed under the page
 * header while the page scrolls.
 */
function useOverflow() {
  const boxRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const box = boxRef.current;
    const table = tableRef.current;
    if (!box || !table || typeof ResizeObserver === 'undefined') return undefined;
    // The table's own width, not its scroll width: a sort button's negative margin must not count.
    const check = () => setOverflows(table.getBoundingClientRect().width > box.clientWidth + 1);
    const observer = new ResizeObserver(check);
    observer.observe(box);
    observer.observe(table);
    check();
    return () => observer.disconnect();
  }, []);
  return { boxRef, tableRef, overflows };
}

/** The nearest ancestor that scrolls up and down: the app's main area, or none (the page itself). */
function verticalScroller(element: HTMLElement): HTMLElement | null {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(parent).overflowY)) return parent;
  }
  return null;
}

/**
 * A table wider than its box scrolls sideways, and a box that scrolls cannot hold a sticky header
 * against the page. Then the header cells are moved down by hand, as far as the page has scrolled
 * past them, so they stay under the page header and still scroll sideways with their columns. On a
 * phone (up to 640 px) the header scrolls away, like the page header.
 */
function useFollowingHeader(tableRef: RefObject<HTMLTableElement | null>, isOn: boolean) {
  useLayoutEffect(() => {
    const table = tableRef.current;
    if (!table) return undefined;
    const setShift = (px: number) => table.style.setProperty('--ui-dynamic-table-head-shift', `${px}px`);
    if (!isOn) {
      setShift(0);
      return undefined;
    }
    const scroller = verticalScroller(table.parentElement ?? table);
    const phone = window.matchMedia('(max-width: 640px)');
    const update = () => {
      const head = table.tHead;
      if (!head || phone.matches) {
        setShift(0);
        return;
      }
      const offset = parseFloat(getComputedStyle(table).getPropertyValue('--ui-page-header-height')) || 0;
      const line = (scroller ? scroller.getBoundingClientRect().top : 0) + offset;
      const box = table.getBoundingClientRect();
      const room = Math.max(box.height - head.getBoundingClientRect().height, 0);
      setShift(Math.round(Math.min(Math.max(line - box.top, 0), room)));
    };
    const target: HTMLElement | Window = scroller ?? window;
    target.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    phone.addEventListener('change', update);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(table);
    update();
    return () => {
      target.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      phone.removeEventListener('change', update);
      observer?.disconnect();
      setShift(0);
    };
  }, [tableRef, isOn]);
}

function compare(a: string | number | null, b: string | number | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'pt-BR', { numeric: true, sensitivity: 'base' });
}

/**
 * Rows and columns to scan, sort and open: header with sort, row hover, clickable rows, an empty
 * view, loading and pagination. It scrolls sideways on narrow screens instead of squeezing columns.
 */
export function DynamicTable<Row>({
  rows,
  columns,
  rowKey,
  label,
  onRowClick,
  rowLabel,
  emptyView,
  isLoading = false,
  defaultSort,
  sort: controlledSort,
  onSort,
  rowsPerPage,
  showCount = false,
  totalCount,
  testId,
}: DynamicTableProps<Row>) {
  const [ownSort, setOwnSort] = useState<TableSort | undefined>(defaultSort);
  const [page, setPage] = useState(0);
  const sort = controlledSort ?? ownSort;

  const sorted = useMemo(() => {
    if (controlledSort || !sort) return rows;
    const column = columns.find((c) => c.key === sort.key);
    if (!column?.sortValue) return rows;
    const value = column.sortValue;
    const factor = sort.order === 'ASC' ? 1 : -1;
    return [...rows].sort((a, b) => factor * compare(value(a), value(b)));
  }, [rows, columns, sort, controlledSort]);

  const pageCount = rowsPerPage ? Math.max(1, Math.ceil(sorted.length / rowsPerPage)) : 1;
  const current = Math.min(page, pageCount - 1);
  const visible = rowsPerPage ? sorted.slice(current * rowsPerPage, (current + 1) * rowsPerPage) : sorted;

  const changeSort = (key: string) => {
    const next: TableSort = sort?.key === key && sort.order === 'ASC' ? { key, order: 'DESC' } : { key, order: 'ASC' };
    setOwnSort(next);
    setPage(0);
    onSort?.(next);
  };

  const onRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, row: Row) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onRowClick?.(row);
    }
  };

  const { boxRef, tableRef, overflows } = useOverflow();
  useFollowingHeader(tableRef, overflows);
  const isEmpty = rows.length === 0 && !isLoading;
  const count = totalCount ?? rows.length;

  return (
    <div className="ui-dynamic-table" data-testid={testId}>
      <div
        ref={boxRef}
        className={`ui-dynamic-table__scroll${isLoading ? ' ui-dynamic-table__scroll--loading' : ''}${overflows ? ' ui-dynamic-table__scroll--overflow' : ''}`}
        aria-busy={isLoading || undefined}
      >
        <table ref={tableRef} className="ui-dynamic-table__table" aria-label={label}>
          <thead>
            <tr>
              {columns.map((column) => {
                const isSorted = sort?.key === column.key;
                const ariaSort = isSorted ? (sort.order === 'ASC' ? 'ascending' : 'descending') : column.sortValue ? 'none' : undefined;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    className={`ui-dynamic-table__head ui-dynamic-table__cell--${column.align ?? 'start'}`}
                    style={column.width ? { inlineSize: column.width } : undefined}
                    aria-sort={ariaSort}
                  >
                    {column.sortValue ? (
                      <button type="button" className="ui-dynamic-table__sort" onClick={() => changeSort(column.key)}>
                        <span>{column.label}</span>
                        <span className={`ui-dynamic-table__sort-icon${isSorted ? ' ui-dynamic-table__sort-icon--active' : ''}`}>
                          {isSorted && sort.order === 'DESC' ? <ArrowDownIcon label="" size="small" /> : <ArrowUpIcon label="" size="small" />}
                        </span>
                      </button>
                    ) : (
                      <span className="ui-dynamic-table__head-label">{column.label}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          {!isEmpty && (
            <tbody>
              {visible.map((row) => (
                <tr
                  key={rowKey(row)}
                  className={`ui-dynamic-table__row${onRowClick ? ' ui-dynamic-table__row--interactive' : ''}`}
                  {...(onRowClick
                    ? {
                        onClick: () => onRowClick(row),
                        onKeyDown: (event: KeyboardEvent<HTMLTableRowElement>) => onRowKeyDown(event, row),
                        tabIndex: 0,
                        ...(rowLabel ? { 'aria-label': rowLabel(row) } : {}),
                      }
                    : {})}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`ui-dynamic-table__cell ui-dynamic-table__cell--${column.align ?? 'start'}${column.shouldWrap ? ' ui-dynamic-table__cell--wrap' : ''}`}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          )}
        </table>
        {isLoading && (
          <div className="ui-dynamic-table__spinner">
            <Spinner label="Carregando" size={rows.length > 0 ? 'large' : 'medium'} />
          </div>
        )}
        {isLoading && rows.length === 0 && <div className="ui-dynamic-table__loading-space" />}
      </div>
      {isEmpty && <div className="ui-dynamic-table__empty">{emptyView}</div>}
      {!isEmpty && (showCount || pageCount > 1) && (
        <div className="ui-dynamic-table__footer">
          <span className="ui-dynamic-table__count">
            {rowsPerPage && pageCount > 1
              ? `${current * rowsPerPage + 1}–${Math.min((current + 1) * rowsPerPage, sorted.length)} de ${count} ${count === 1 ? 'item' : 'itens'}`
              : `${count} ${count === 1 ? 'item' : 'itens'}`}
          </span>
          {pageCount > 1 && (
            <nav className="ui-dynamic-table__pages" aria-label={`Páginas de ${label}`}>
              <Button appearance="subtle" spacing="compact" isDisabled={current === 0} onClick={() => setPage(current - 1)}>
                Anterior
              </Button>
              <span className="ui-dynamic-table__page" aria-current="page">
                {current + 1} de {pageCount}
              </span>
              <Button appearance="subtle" spacing="compact" isDisabled={current >= pageCount - 1} onClick={() => setPage(current + 1)}>
                Próxima
              </Button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
