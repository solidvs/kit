import { createContext, useContext } from 'react';

/** What a `Field` tells the control inside it: its id, what describes it and its state. */
export type FieldControlState = {
  id: string;
  /** Ids of the helper or error message under the control. */
  describedBy?: string;
  isRequired: boolean;
  isInvalid: boolean;
  isDisabled: boolean;
};

export const FieldContext = createContext<FieldControlState | null>(null);

/** The state of the enclosing `Field`, or `null` when the control stands alone. */
export function useFieldControl(): FieldControlState | null {
  return useContext(FieldContext);
}

/**
 * Props of a control merged with its field: explicit props win, the field fills the rest.
 * Returns the id, the ARIA attributes and the effective required, invalid and disabled flags.
 */
export function useFieldProps(own: { id?: string | undefined; isRequired?: boolean | undefined; isInvalid?: boolean | undefined; isDisabled?: boolean | undefined; 'aria-describedby'?: string | undefined }) {
  const field = useFieldControl();
  const ids = [...(own['aria-describedby'] ?? '').split(' '), ...(field?.describedBy ?? '').split(' ')].filter(Boolean);
  const describedBy = [...new Set(ids)].join(' ') || undefined;
  return {
    id: own.id ?? field?.id,
    describedBy,
    isRequired: own.isRequired ?? field?.isRequired ?? false,
    isInvalid: own.isInvalid ?? field?.isInvalid ?? false,
    isDisabled: own.isDisabled ?? field?.isDisabled ?? false,
  };
}
