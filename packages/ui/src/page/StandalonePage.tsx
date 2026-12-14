import type { ReactNode } from 'react';

import { Heading } from '../primitives/Text';
import { ProjectMark } from '../project-mark/ProjectMark';
import './standalone-page.css';

export type StandalonePageProps = {
  /** The system, as in the top nav of `AppShell`: its mark and its name. */
  systemName: string;
  systemIcon?: unknown;
  /** At the right of the bar, such as "Sair". */
  headerActions?: ReactNode;
  /** Title of the page, above the content. */
  title?: ReactNode;
  /** Under the title. */
  description?: ReactNode;
  /** 400 px (sign-in, a message), 640 px (a short form) or 960 px (a page of work). */
  width?: 'small' | 'medium' | 'large';
  /** Content in a card (`true`, default) or straight on the page (for content that has its own cards). */
  isCard?: boolean;
  testId?: string;
  children?: ReactNode;
};

/**
 * A page outside the signed-in shell: sign-in, "sem acesso", a public link. The bar carries the
 * system's mark and name, so the person knows where they are; the content is centered.
 */
export function StandalonePage({ systemName, systemIcon, headerActions, title, description, width = 'small', isCard = true, testId, children }: StandalonePageProps) {
  const heading = title !== undefined && (
    <div className="ui-standalone__heading">
      <Heading as="h1" size="medium">
        {title}
      </Heading>
      {description !== undefined && <div className="ui-standalone__description">{description}</div>}
    </div>
  );
  return (
    <div className="ui-standalone" data-testid={testId}>
      <header className="ui-standalone__bar">
        <span className="ui-standalone__system">
          <ProjectMark icon={systemIcon} size="small" />
          <span className="ui-standalone__system-name">{systemName}</span>
        </span>
        {headerActions !== undefined && <span className="ui-standalone__actions">{headerActions}</span>}
      </header>
      <main className={`ui-standalone__main ui-standalone__main--${width}`}>
        {isCard ? (
          <div className="ui-standalone__card">
            {heading}
            {children}
          </div>
        ) : (
          <>
            {heading}
            {children}
          </>
        )}
      </main>
    </div>
  );
}
