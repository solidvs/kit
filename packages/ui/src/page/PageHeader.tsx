import type { ReactNode } from 'react';

import { Breadcrumbs, BreadcrumbsItem } from '../breadcrumbs/Breadcrumbs';
import { Heading } from '../primitives/Text';
import { linkHandler, type Navigate } from '../shell/navigate';
import type { AreaBreadcrumb, AreaTab } from './AreaPage';
import '../tabs/tabs.css';
import './area-page.css';
import './page-header.css';

export type PageHeaderProps = {
  /** Path above the title, from the list down; the page itself is the title, not a crumb. */
  breadcrumbs?: AreaBreadcrumb[];
  title: ReactNode;
  /** Right after the title, such as the record's status lozenge. */
  titleAfter?: ReactNode;
  /** Buttons at the end of the title row, primary last. */
  actions?: ReactNode;
  /** Filters or search of the page, on one row under the title. */
  bottomBar?: ReactNode;
  /** Views of the same subject, as routes. */
  tabs?: AreaTab[];
  selectedTabId?: string;
  /** Accessible name of the tabs ("Visões da nota"). */
  tabsLabel?: string;
  navigate?: Navigate;
  testId?: string;
};

/**
 * The top of a page: breadcrumbs, title (one `h1`) with its actions at the end, an optional filter
 * bar and the page's tabs. One per page; dialogs and panels do not use it.
 */
export function PageHeader({ breadcrumbs, title, titleAfter, actions, bottomBar, tabs, selectedTabId, tabsLabel, navigate, testId }: PageHeaderProps) {
  return (
    <header className="ui-page-header" data-testid={testId}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumbs>
          {breadcrumbs.map((crumb) => {
            const onClick = linkHandler(crumb.href, navigate);
            return <BreadcrumbsItem key={crumb.href} text={crumb.label} href={crumb.href} {...(onClick ? { onClick } : {})} />;
          })}
        </Breadcrumbs>
      )}
      <div className="ui-page-header__title-row">
        <div className="ui-page-header__title">
          <Heading size="large" as="h1">
            {title}
          </Heading>
          {titleAfter !== undefined && <span className="ui-page-header__title-after">{titleAfter}</span>}
        </div>
        {actions !== undefined && <div className="ui-page-header__actions">{actions}</div>}
      </div>
      {bottomBar !== undefined && <div className="ui-page-header__bottom-bar">{bottomBar}</div>}
      {tabs && tabs.length > 0 && (
        <nav className="ui-page-header__tabs" aria-label={tabsLabel ?? 'Visões da página'}>
          <div className="ui-tabs__list">
            {tabs.map((tab) => {
              const isSelected = tab.id === selectedTabId;
              const onClick = linkHandler(tab.href, navigate);
              return (
                <a
                  key={tab.id}
                  href={tab.href}
                  className="ui-tabs__tab ui-area-page__tab"
                  aria-current={isSelected ? 'page' : undefined}
                  {...(isSelected ? { 'data-active': '' } : {})}
                  {...(onClick ? { onClick } : {})}
                >
                  {tab.icon && <tab.icon label="" color="currentColor" />}
                  <span className="ui-tabs__tab-label">{tab.label}</span>
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}

export type PageProps = {
  /** A `PageHeader`. */
  header: ReactNode;
  /** Keeps long text readable: `narrow` (864 px) for a form alone, `wide` (1296 px), or `full`. */
  width?: 'narrow' | 'wide' | 'full';
  testId?: string;
  children: ReactNode;
};

/** A page of the main area: the header, then the content, with the page gutter (24 px, 16 px on a phone). */
export function Page({ header, width = 'full', testId, children }: PageProps) {
  return (
    <div className={`ui-page ui-page--${width}`} data-testid={testId}>
      {header}
      <div className="ui-page__body">{children}</div>
    </div>
  );
}
