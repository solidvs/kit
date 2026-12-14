import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Breadcrumbs, BreadcrumbsItem } from '../breadcrumbs/Breadcrumbs';
import { Heading } from '../primitives/Text';
import { linkHandler, type Navigate } from '../shell/navigate';
import { useSystem } from '../shell/system';
import type { AreaBreadcrumb, AreaTab } from './AreaPage';
import { useSelectedTabInView } from './route-tabs';
import '../tabs/tabs.css';
import './area-page.css';
import './page-header.css';

export type PageHeaderProps = {
  /**
   * Path above the title, from the list down; the page itself is the title, not a crumb. A root page
   * (Início, Notas, Cadastros...) passes none and shows the system's name, as given to `AppShell`,
   * so the top of every page looks the same.
   */
  breadcrumbs?: AreaBreadcrumb[];
  title: ReactNode;
  /** Right after the title, such as the record's status lozenge. */
  titleAfter?: ReactNode;
  /**
   * Buttons at the end of the title row, in this order: plain buttons, menu buttons, the view
   * switch (`SegmentedControl`), the primary action if any, then `MoreActions` ("…") last.
   */
  actions?: ReactNode;
  /** The page's `FilterBar`, under the header's line. */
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
 * Keeps `--ui-page-header-height` on the page up to date, so a table's header can stick right under
 * this one, and says whether the header is stuck (the content scrolled under it).
 */
function useStickyHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [isStuck, setStuck] = useState(false);

  useEffect(() => {
    const header = headerRef.current;
    const holder = header?.parentElement;
    if (!header || !holder || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => holder.style.setProperty('--ui-page-header-height', `${Math.ceil(header.getBoundingClientRect().height)}px`);
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    measure();
    return () => {
      observer.disconnect();
      holder.style.removeProperty('--ui-page-header-height');
    };
  }, []);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setStuck(entry ? !entry.isIntersecting : false));
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return { headerRef, sentinelRef, isStuck };
}

/**
 * The top of a page, in the Jira pattern: breadcrumbs, title (one `h1`) with its actions at the end,
 * the page's tabs, a line across the whole content area, then the page's filter bar. Inside a `Page`
 * it stays fixed at the top of the content area while the content scrolls under it. One per page;
 * dialogs and panels do not use it.
 */
export function PageHeader({ breadcrumbs, title, titleAfter, actions, bottomBar, tabs, selectedTabId, tabsLabel, navigate, testId }: PageHeaderProps) {
  const { headerRef, sentinelRef, isStuck } = useStickyHeader();
  const tabsRef = useSelectedTabInView(selectedTabId);
  const hasTabs = tabs !== undefined && tabs.length > 0;
  const system = useSystem();
  const crumbs = breadcrumbs && breadcrumbs.length > 0 ? breadcrumbs : system ? [{ label: system.name, href: system.homeHref }] : [];
  return (
    <>
      <div ref={sentinelRef} className="ui-page-header__sentinel" aria-hidden="true" />
      <header
        ref={headerRef}
        className={`ui-page-header${hasTabs ? ' ui-page-header--tabs' : ''}`}
        data-testid={testId}
        {...(isStuck ? { 'data-stuck': '' } : {})}
      >
        <div className="ui-page-header__main">
          <div className="ui-page-header__inner">
            <div className="ui-page-header__breadcrumbs">
              {crumbs.length > 0 && (
                <Breadcrumbs>
                  {crumbs.map((crumb) => {
                    const onClick = linkHandler(crumb.href, navigate);
                    return <BreadcrumbsItem key={crumb.href} text={crumb.label} href={crumb.href} {...(onClick ? { onClick } : {})} />;
                  })}
                </Breadcrumbs>
              )}
            </div>
            <div className="ui-page-header__title-row">
              <div className="ui-page-header__title">
                <Heading size="large" as="h1">
                  {title}
                </Heading>
                {titleAfter !== undefined && <span className="ui-page-header__title-after">{titleAfter}</span>}
              </div>
              {actions !== undefined && <div className="ui-page-header__actions">{actions}</div>}
            </div>
            {hasTabs && (
              <nav className="ui-page-header__tabs" aria-label={tabsLabel ?? 'Visões da página'}>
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
        </div>
        {bottomBar !== undefined && (
          <div className="ui-page-header__bottom-bar">
            <div className="ui-page-header__inner">{bottomBar}</div>
          </div>
        )}
      </header>
    </>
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

/**
 * A page of the main area: the header, fixed at the top of the content area, then the content, with
 * the page gutter (24 px on top, 32 px on the sides, 16 px on a phone). The header's line and
 * background span the whole content area; header and content keep the page's width.
 */
export function Page({ header, width = 'full', testId, children }: PageProps) {
  return (
    <div className={`ui-page ui-page--${width}`} data-testid={testId}>
      {header}
      <div className="ui-page__body">{children}</div>
    </div>
  );
}
