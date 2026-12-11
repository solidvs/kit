import type { ReactNode } from 'react';

import { IconButton } from '../button/Button';
import { createIcon } from '../icons/Icon';
import { DropdownMenu, type DropdownPlacement } from './DropdownMenu';

const ShowMoreHorizontalIcon = createIcon('ShowMoreHorizontal', 'ShowMoreHorizontalIcon');

export type MoreActionsProps = {
  /** Accessible name of the button. */
  label?: string;
  placement?: DropdownPlacement;
  /** `DropdownItem`s, `DropdownLinkItem`s and separators. */
  children: ReactNode;
  testId?: string;
};

/**
 * The "…" button: the page's less used actions, in a menu. Always the last action of a
 * `PageHeader`; the menu opens aligned to its end.
 */
export function MoreActions({ label = 'Mais ações', placement = 'bottom-end', children, testId }: MoreActionsProps) {
  return (
    <DropdownMenu placement={placement} trigger={<IconButton icon={ShowMoreHorizontalIcon} label={label} {...(testId ? { testId } : {})} />}>
      {children}
    </DropdownMenu>
  );
}
