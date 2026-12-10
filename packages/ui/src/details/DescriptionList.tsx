import type { ReactNode } from 'react';

import { Card } from '../card/Card';
import './description-list.css';

export type DescriptionItem = {
  label: ReactNode;
  /** Empty values (`null`, `undefined`, `''`) show as "—". */
  value: ReactNode;
  /** Spans every column of a `vertical` list (a long text). */
  isWide?: boolean;
};

export type DescriptionListProps = {
  items: DescriptionItem[];
  /**
   * `horizontal`: label and value side by side, labels in one column (a details panel).
   * `vertical`: label above value, in a grid of `columns` (a summary).
   */
  layout?: 'horizontal' | 'vertical';
  /** Columns of the `vertical` layout on a wide container; it drops to one on a narrow one. */
  columns?: 1 | 2 | 3;
  testId?: string;
};

const isEmpty = (value: ReactNode) => value === null || value === undefined || value === '' || value === false;

/** Read-only data of a record as label and value pairs: never drawn as disabled form fields. */
export function DescriptionList({ items, layout = 'horizontal', columns = 2, testId }: DescriptionListProps) {
  return (
    <div className="ui-description-list-container" data-testid={testId}>
    <dl className={`ui-description-list ui-description-list--${layout} ui-description-list--columns-${columns}`}>
      {items.map((item, index) => (
        <div key={index} className={`ui-description-list__item${item.isWide ? ' ui-description-list__item--wide' : ''}`}>
          <dt className="ui-description-list__label">{item.label}</dt>
          <dd className="ui-description-list__value">{isEmpty(item.value) ? <span className="ui-description-list__none">—</span> : item.value}</dd>
        </div>
      ))}
    </dl>
    </div>
  );
}

export type DetailsPanelProps = {
  title: ReactNode;
  items: DescriptionItem[];
  /** Small buttons at the end of the header. */
  actions?: ReactNode;
  /** Shown instead of the list, such as an error or a spinner while it loads. */
  children?: ReactNode;
  testId?: string;
};

/** The "Detalhes" box of a record page: a card with a horizontal description list. */
export function DetailsPanel({ title, items, actions, children, testId }: DetailsPanelProps) {
  return (
    <Card title={title} actions={actions} testId={testId}>
      {children ?? <DescriptionList items={items} layout="horizontal" />}
    </Card>
  );
}
