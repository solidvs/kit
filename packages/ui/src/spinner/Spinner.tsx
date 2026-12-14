import { useId, type CSSProperties, type ReactNode } from 'react';

import './spinner.css';

const SIZES = { small: 16, medium: 24, large: 24 } as const;

export type SpinnerProps = {
  /** What is happening, for screen readers: "Carregando", "Gravando". */
  label?: string;
  size?: keyof typeof SIZES;
  testId?: string;
};

/** Shows that something is on its way. Use one at a time, where the content will appear. */
export function Spinner({ label = 'Carregando', size = 'medium', testId }: SpinnerProps) {
  const px = SIZES[size];
  const id = `ui-spinner-${useId().replace(/:/g, '')}`;
  return (
    <span className="ui-spinner" role="status" aria-label={label} style={{ inlineSize: px, blockSize: px }} data-testid={testId}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${id}-a`} gradientUnits="userSpaceOnUse" x1="0" y1="1.25" x2="0" y2="22.75">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.06" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0.53" />
          </linearGradient>
          <linearGradient id={`${id}-b`} gradientUnits="userSpaceOnUse" x1="0" y1="22.75" x2="0" y2="1.25">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.53" />
            <stop offset="1" stopColor="currentColor" stopOpacity="1" />
          </linearGradient>
        </defs>
        <path d="M12 1.25A10.75 10.75 0 0 1 12 22.75" fill="none" stroke={`url(#${id}-a)`} strokeWidth="2.5" />
        <path d="M12 22.75A10.75 10.75 0 0 1 12 1.25" fill="none" stroke={`url(#${id}-b)`} strokeWidth="2.5" />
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
