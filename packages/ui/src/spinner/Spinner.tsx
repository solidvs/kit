import type { CSSProperties, ReactNode } from 'react';

import './spinner.css';

const SIZES = { small: 16, medium: 24, large: 48 } as const;

export type SpinnerProps = {
  /** What is happening, for screen readers: "Carregando", "Gravando". */
  label?: string;
  size?: keyof typeof SIZES;
  testId?: string;
};

/** Shows that something is on its way. Use one at a time, where the content will appear. */
export function Spinner({ label = 'Carregando', size = 'medium', testId }: SpinnerProps) {
  const px = SIZES[size];
  return (
    <span className="ui-spinner" role="status" aria-label={label} style={{ inlineSize: px, blockSize: px }} data-testid={testId}>
      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="33 11" />
      </svg>
    </span>
  );
}

export type LoadingStateProps = {
  /** Shown under the spinner. */
  children?: ReactNode;
  label?: string;
  testId?: string;
};

/** A spinner centered in the space the content will take, for a page or a section loading. */
export function LoadingState({ children, label = 'Carregando', testId }: LoadingStateProps) {
  return (
    <div className="ui-loading-state" data-testid={testId}>
      <Spinner label={label} size="large" />
      {children !== undefined && <span className="ui-loading-state__text">{children}</span>}
    </div>
  );
}

export type SkeletonProps = {
  /** Any CSS length: the size of the content it stands for. */
  width?: CSSProperties['inlineSize'];
  height?: CSSProperties['blockSize'];
  borderRadius?: 'small' | 'medium' | 'full';
  testId?: string;
};

/** A placeholder of the size and shape of content still loading, so the layout does not jump. */
export function Skeleton({ width = '100%', height = 16, borderRadius = 'small', testId }: SkeletonProps) {
  return <span className={`ui-skeleton ui-skeleton--${borderRadius}`} style={{ inlineSize: width, blockSize: height }} aria-hidden="true" data-testid={testId} />;
}
