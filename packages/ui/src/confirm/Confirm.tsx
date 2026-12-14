import { AlertDialog } from '@base-ui/react/alert-dialog';
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

import { Button } from '../button/Button';
import { StatusIcon } from '../icons/StatusIcon';
import '../modal/modal.css';
import './confirm.css';

export type ConfirmOptions = {
  /** The question, e.g. "Remover a ligação?". */
  title: string;
  /** What happens, in one or two sentences. */
  description?: ReactNode;
  /** Label of the confirming button, a verb: "Remover", "Enviar". */
  confirmLabel: string;
  cancelLabel?: string;
  /** `danger` for what cannot be undone (red button and icon); `warning` for what deserves care. */
  appearance?: 'default' | 'warning' | 'danger';
};

type Pending = ConfirmOptions & { resolve: (confirmed: boolean) => void };

const ConfirmContext = createContext<((options: ConfirmOptions) => Promise<boolean>) | null>(null);

/**
 * Asks before an action, in a dialog of the platform instead of the browser's `window.confirm`:
 * `if (!(await confirm({ title, confirmLabel }))) return;`. Resolves `true` on the confirming
 * button and `false` on Cancel, Escape or a click outside. Rendered by `PlatformProvider`.
 */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const last = useRef<Pending | null>(null);
  if (pending) last.current = pending;
  const shown = pending ?? last.current;

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        setPending((current) => {
          current?.resolve(false);
          return { ...options, resolve };
        });
      }),
    [],
  );

  const settle = (confirmed: boolean) => {
    setPending((current) => {
      current?.resolve(confirmed);
      return null;
    });
  };

  const appearance = shown?.appearance ?? 'default';
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <AlertDialog.Root
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) settle(false);
        }}
      >
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="ui-modal__blanket" />
          <AlertDialog.Viewport className="ui-modal__viewport">
            <AlertDialog.Popup className="ui-modal ui-modal--small ui-confirm">
              <div className="ui-modal__header">
                <div className="ui-confirm__heading">
                  {appearance !== 'default' && <StatusIcon appearance={appearance === 'danger' ? 'error' : 'warning'} size={20} />}
                  <AlertDialog.Title className="ui-modal__title">{shown?.title ?? ''}</AlertDialog.Title>
                </div>
              </div>
              {shown?.description !== undefined && (
                <AlertDialog.Description render={<div />} className="ui-modal__body ui-confirm__body">
                  {shown.description}
                </AlertDialog.Description>
              )}
              <div className="ui-modal__footer">
                <AlertDialog.Close render={<Button appearance="subtle">{shown?.cancelLabel ?? 'Cancelar'}</Button>} />
                <Button appearance={appearance === 'default' ? 'primary' : appearance} onClick={() => settle(true)} autoFocus>
                  {shown?.confirmLabel ?? 'Confirmar'}
                </Button>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Viewport>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </ConfirmContext.Provider>
  );
}

/** The `confirm` of the platform; see `ConfirmProvider`. */
export function useConfirm(): (options: ConfirmOptions) => Promise<boolean> {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error('useConfirm must be used inside PlatformProvider');
  return confirm;
}
