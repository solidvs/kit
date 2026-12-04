import { Dialog } from '@base-ui/react/dialog';
import type { ReactNode } from 'react';

import { IconButton } from '../button/Button';
import { CloseIcon } from '../icons';
import './modal.css';

export type ModalWidth = 'small' | 'medium' | 'large' | 'x-large';

export type ModalProps = {
  isOpen: boolean;
  /** Called on the close button, Escape and a click on the blanket. */
  onClose: () => void;
  /** Accessible name and visible title of the dialog. */
  title: string;
  /** Shown above the title, such as the item's key or a breadcrumb. */
  header?: ReactNode;
  /** Buttons next to the close button, such as "Editar" or "…". */
  actions?: ReactNode;
  /** Fixed at the bottom; the body scrolls between header and footer. */
  footer?: ReactNode;
  /** 400, 600, 800 or 968 px, at most the viewport less a margin. */
  width?: ModalWidth;
  /** Accessible name of the close button. */
  closeLabel?: string;
  testId?: string;
  children: ReactNode;
};

/**
 * A dialog in front of the page: the page stays behind a blanket, as an item opened over a board.
 * Systems keep which item is open in the address (`?item=…`), so the dialog can be linked to,
 * reloaded and closed with the browser's back button; the dialog itself holds no route.
 */
export function Modal({
  isOpen,
  onClose,
  title,
  header,
  actions,
  footer,
  width = 'medium',
  closeLabel = 'Fechar',
  testId,
  children,
}: ModalProps) {
  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="ui-modal__blanket" />
        <Dialog.Viewport className="ui-modal__viewport">
          <Dialog.Popup className={`ui-modal ui-modal--${width}`} data-testid={testId}>
            <div className="ui-modal__header">
              <div className="ui-modal__heading">
                {header !== undefined && <div className="ui-modal__eyebrow">{header}</div>}
                <Dialog.Title className="ui-modal__title">{title}</Dialog.Title>
              </div>
              <div className="ui-modal__actions">
                {actions}
                <Dialog.Close render={<IconButton icon={CloseIcon} label={closeLabel} appearance="subtle" />} />
              </div>
            </div>
            <div className="ui-modal__body">{children}</div>
            {footer !== undefined && <div className="ui-modal__footer">{footer}</div>}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
