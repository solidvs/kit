import { Combobox } from '@base-ui/react/combobox';
import { Select as BaseSelect } from '@base-ui/react/select';
import { useMemo, useRef, type FocusEventHandler } from 'react';

import { IconButton } from '../button/Button';
import { useFieldProps } from '../field/context';
import { createIcon } from '../icons/Icon';
import './select.css';

const ChevronDownIcon = createIcon('ChevronDown', 'ChevronDownIcon');
const CheckIcon = createIcon('Check', 'CheckIcon');
const CloseIcon = createIcon('Close', 'CloseIcon');

export type SelectOption = {
  value: string;
  label: string;
  /** Second line under the label in the menu. */
  description?: string;
  isDisabled?: boolean;
};

export type SelectProps = {
  options: SelectOption[];
  /** The chosen option's value; empty for none. */
  value: string;
  /** Receives the chosen value, or empty when cleared. */
  onChange: (value: string) => void;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  /** Type to filter the options. On by default from 9 options up. */
  isSearchable?: boolean;
  /** A button that empties the choice. */
  isClearable?: boolean;
  isDisabled?: boolean;
  isInvalid?: boolean;
  isRequired?: boolean;
  isCompact?: boolean;
  id?: string;
  name?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  onBlur?: FocusEventHandler<HTMLElement>;
  /** Text of the menu when the search finds nothing. */
  noOptionsMessage?: string;
  testId?: string;
};

const SEARCH_FROM = 9;

/**
 * Pick one option from a list, in a menu that opens below the field. Long lists get a search box.
 * Values are strings; empty means nothing chosen, as with the browser's select.
 */
export function Select({
  options,
  value,
  onChange,
  placeholder = 'Selecione',
  isSearchable,
  isClearable = false,
  isDisabled,
  isInvalid,
  isRequired,
  isCompact = false,
  id,
  name,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  onBlur,
  noOptionsMessage = 'Nenhuma opção encontrada',
  testId,
}: SelectProps) {
  const field = useFieldProps({ id, isDisabled, isInvalid, isRequired, 'aria-describedby': ariaDescribedBy });
  const searchable = isSearchable ?? options.length >= SEARCH_FROM;
  const selected = options.find((option) => option.value === value) ?? null;
  const classes = ['ui-select', isCompact ? 'ui-select--compact' : '', field.isInvalid ? 'ui-select--invalid' : '', field.isDisabled ? 'ui-select--disabled' : '']
    .filter(Boolean)
    .join(' ');
  const clear =
    isClearable && selected && !field.isDisabled ? (
      <span className="ui-select__clear">
        <IconButton icon={CloseIcon} label="Limpar seleção" appearance="subtle" spacing="compact" onClick={() => onChange('')} />
      </span>
    ) : null;
  const anchorRef = useRef<HTMLDivElement>(null);
  const labels = useMemo(() => Object.fromEntries(options.map((option) => [option.value, option.label])), [options]);

  if (searchable) {
    return (
      <Combobox.Root
        items={options}
        value={selected}
        onValueChange={(next: SelectOption | null) => onChange(next?.value ?? '')}
        itemToStringLabel={(option: SelectOption) => option.label}
        isItemEqualToValue={(a: SelectOption, b: SelectOption) => a.value === b.value}
        disabled={field.isDisabled}
        required={field.isRequired}
        {...(name ? { name } : {})}
      >
        <div ref={anchorRef} className={`${classes} ui-select--searchable`} data-testid={testId}>
          <Combobox.Input
            id={field.id}
            className="ui-select__input"
            placeholder={placeholder}
            aria-label={ariaLabel}
            aria-describedby={field.describedBy}
            aria-invalid={field.isInvalid || undefined}
            {...(onBlur ? { onBlur } : {})}
          />
          {clear}
          <Combobox.Trigger className="ui-select__chevron-button" aria-label="Abrir opções">
            <ChevronDownIcon label="" />
          </Combobox.Trigger>
        </div>
        <Combobox.Portal>
          <Combobox.Positioner className="ui-select__positioner" anchor={anchorRef} side="bottom" align="start" sideOffset={4} collisionPadding={8}>
            <Combobox.Popup className="ui-select__popup">
              <Combobox.Empty className="ui-select__empty">{noOptionsMessage}</Combobox.Empty>
              <Combobox.List className="ui-select__list">
                {(option: SelectOption) => (
                  <Combobox.Item key={option.value} value={option} disabled={option.isDisabled} className="ui-select__item">
                    <OptionContent option={option} />
                    <Combobox.ItemIndicator className="ui-select__indicator">
                      <CheckIcon label="" />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    );
  }

  return (
    <BaseSelect.Root
      items={labels}
      value={selected ? selected.value : null}
      onValueChange={(next: string | null) => onChange(next ?? '')}
      disabled={field.isDisabled}
      required={field.isRequired}
      {...(name ? { name } : {})}
    >
      <div className={classes} data-testid={testId}>
        <BaseSelect.Trigger
          id={field.id}
          className="ui-select__trigger"
          aria-label={ariaLabel}
          aria-describedby={field.describedBy}
          aria-invalid={field.isInvalid || undefined}
          {...(onBlur ? { onBlur } : {})}
        >
          <BaseSelect.Value className="ui-select__value" placeholder={<span className="ui-select__placeholder">{placeholder}</span>} />
          <BaseSelect.Icon className="ui-select__chevron">
            <ChevronDownIcon label="" />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
        {clear}
      </div>
      <BaseSelect.Portal>
        <BaseSelect.Positioner className="ui-select__positioner" side="bottom" align="start" sideOffset={4} collisionPadding={8} alignItemWithTrigger={false}>
          <BaseSelect.Popup className="ui-select__popup">
            <BaseSelect.List className="ui-select__list">
              {options.map((option) => (
                <BaseSelect.Item key={option.value} value={option.value} disabled={option.isDisabled} className="ui-select__item" label={option.label}>
                  <BaseSelect.ItemText className="ui-select__item-text">
                    <OptionContent option={option} />
                  </BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator className="ui-select__indicator">
                    <CheckIcon label="" />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}

function OptionContent({ option }: { option: SelectOption }) {
  return (
    <span className="ui-select__option">
      <span className="ui-select__option-label">{option.label}</span>
      {option.description && <span className="ui-select__option-description">{option.description}</span>}
    </span>
  );
}
