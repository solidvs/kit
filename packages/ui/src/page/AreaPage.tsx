import type { ComponentType, ReactNode } from 'react';

import { Breadcrumbs, BreadcrumbsItem } from '../breadcrumbs/Breadcrumbs';
import type { IconProps } from '../icons/Icon';
import { Heading } from '../primitives/Text';
import { linkHandler, type Navigate } from '../shell/navigate';
import { useSelectedTabInView } from './route-tabs';
import '../tabs/tabs.css';
import './area-page.css';

export type AreaBreadcrumb = { label: string; href: string };

export type AreaTab = {
  id: string;
  label: string;
  /** Every tab is a route: it can be linked to, reloaded and reached with the back button. */
  href: string;
  icon?: ComponentType<IconProps>;
};

export type AreaPageProps = {
  /** Path above the title, from the resource down; the area itself is the title, not a crumb. */
  breadcrumbs?: AreaBreadcrumb[];
  title: string;
  /** Shown before the title, such as the resource's icon or a person's avatar. */
  icon?: ReactNode;
  /** Buttons at the end of the title row. */
  actions?: ReactNode;
  /** Other ways of seeing the same subject. Omit when the area has one view. */
  tabs?: AreaTab[];
  selectedTabId?: string;
  navigate?: Navigate;
  testId?: string;
  children: ReactNode;
};

/**
 * One area of a resource: path, title and actions, then the area's views as tabs, over the gray page
 * surface. Content sits on that surface, as cards or columns on a board; an item opens in front of it
 * in a `Modal`. A different subject or task is another area in the side nav, not a tab.
 */
export function AreaPage({ breadcrumbs, title, icon, actions, tabs, selectedTabId, navigate, testId, children }: AreaPageProps) {
  const tabsRef = useSelectedTabInView(selectedTabId);
  return (
    <div className="ui-area-page" data-testid={testId}>
      <div className="ui-area-page__header">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs>
            {breadcrumbs.map((crumb) => {
              const onClick = linkHandler(crumb.href, navigate);
              return <BreadcrumbsItem key={crumb.href} text={crumb.label} href={crumb.href} {...(onClick ? { onClick } : {})} />;
            })}
          </Breadcrumbs>
        )}
        <div className="ui-area-page__title-row">
          <div className="ui-area-page__title">
            {icon !== undefined && <span className="ui-area-page__icon">{icon}</span>}
            <Heading size="medium" as="h1">
              {title}
            </Heading>
          </div>
          {actions !== undefined && <div className="ui-area-page__actions">{actions}</div>}
        </div>
        {tabs && tabs.length > 0 && (
          <nav className="ui-area-page__tabs" aria-label={`Visões de ${title}`}>
            <div className="ui-tabs__list" ref={tabsRef}>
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
      </div>
      <div className="ui-area-page__body">{children}</div>
    </div>
  );
}
