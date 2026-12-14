import type { ReactNode } from 'react';

import './detail-layout.css';

export type DetailLayoutProps = {
  /** The record's details: one or more `DetailsPanel`, read-only. */
  aside: ReactNode;
  testId?: string;
  /** What the person does with the record: forms, lists, activity. */
  children: ReactNode;
};

/**
 * The page of one record: the work in the main column, the record's details in a column of 360 px
 * beside it. Below 880 px of content width the details come first, above the work.
 */
export function DetailLayout({ aside, testId, children }: DetailLayoutProps) {
  return (
    <div className="ui-detail-layout" data-testid={testId}>
      <div className="ui-detail-layout__grid">
        <div className="ui-detail-layout__main">{children}</div>
        <aside className="ui-detail-layout__aside">{aside}</aside>
      </div>
    </div>
  );
}
