import { Popover } from '@base-ui/react/popover';
import { useMemo, useState, type FormEvent, type ReactNode } from 'react';

import { Button } from '../button/Button';
import { Checkbox, CheckboxGroup } from '../checkbox/Checkbox';
import { DatePicker } from '../date-picker/DatePicker';
import { isoToBr } from '../date-picker/date';
import { Field } from '../field/Field';
import { createIcon } from '../icons/Icon';
import { RadioGroup } from '../radio/Radio';
import { Textfield } from '../textfield/Textfield';
import './filters.css';

const ChevronDownIcon = createIcon('ChevronDown', 'ChevronDownIcon');
const SearchIcon = createIcon('Search', 'SearchIcon');

/** From this many options the list of a filter gets a search box, as `Select`. */
const SEARCH_FROM = 9;

export type FilterOption = {
  value: string;
  label: string;
  /** Second line under the label. */
  description?: string;
};

/** A period, "AAAA-MM-DD" each end; empty for an open end. */
export type FilterPeriod = { from: string; to: string };

type CommonProps = {
  /** What the filter filters ("Status"); the button's text while nothing is chosen. */
  label: string;
  isDisabled?: boolean;
  testId?: string;
};

export type FilterButtonProps = CommonProps &
  (
    | {
        /** Several options, as checkboxes; applied as they are checked. */
        type: 'multi';
        options: FilterOption[];
        value: string[];
        onChange: (value: string[]) => void;
        /** Type to filter the options. On by default from 9 options up. */
        isSearchable?: boolean;
      }
    | {
        /** One option; applied when chosen. */
        type: 'single';
        options: FilterOption[];
        /** The chosen option, or empty for none. */
        value: string;
        onChange: (value: string) => void;
      }
    | {
        /** A period: start and end dates, applied with "Aplicar". */
        type: 'period';
        value: FilterPeriod;
        onChange: (value: FilterPeriod) => void;
        minDate?: string;
        maxDate?: string;
      }
    | {
        /**
         * Fields of the page's own (a range of numbers, a text): `children` inside the popover, applied
         * by `onApply` ("Aplicar" or Enter). `summary` is what the button shows once applied.
         */
        type: 'custom';
        isApplied: boolean;
        summary?: string;
        onApply: () => void;
        /** Empties the filter ("Limpar"). */
        onClear: () => void;
        /** Runs when the popover opens, to load the applied values into the fields. */
        onOpen?: () => void;
        children: ReactNode;
      }
  );

function periodText({ from, to }: FilterPeriod): string {
  if (from && to) return from === to ? isoToBr(from) : `${isoToBr(from)} a ${isoToBr(to)}`;
  if (from) return `desde ${isoToBr(from)}`;
  if (to) return `até ${isoToBr(to)}`;
  return '';
}

/** The button's text: the label alone, "Status: Aberto" for one value, "Status (2)" for more. */
function buttonText(props: FilterButtonProps): { text: string; isApplied: boolean } {
  const { label } = props;
  switch (props.type) {
    case 'multi': {
      if (props.value.length === 0) return { text: label, isApplied: false };
      if (props.value.length > 1) return { text: `${label} (${props.value.length})`, isApplied: true };
      const one = props.options.find((option) => option.value === props.value[0]);
      return { text: `${label}: ${one?.label ?? props.value[0]}`, isApplied: true };
    }
    case 'single': {
      if (!props.value) return { text: label, isApplied: false };
      const one = props.options.find((option) => option.value === props.value);
      return { text: `${label}: ${one?.label ?? props.value}`, isApplied: true };
    }
    case 'period': {
      const text = periodText(props.value);
      return text ? { text: `${label}: ${text}`, isApplied: true } : { text: label, isApplied: false };
    }
    case 'custom':
      return { text: props.isApplied && props.summary ? `${label}: ${props.summary}` : label, isApplied: props.isApplied };
  }
}

function MultiContent({ label, options, value, onChange, isSearchable }: { label: string; options: FilterOption[]; value: string[]; onChange: (value: string[]) => void; isSearchable?: boolean | undefined }) {
  const [search, setSearch] = useState('');
  const searchable = isSearchable ?? options.length >= SEARCH_FROM;
  const shown = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR');
    return term ? options.filter((option) => option.label.toLocaleLowerCase('pt-BR').includes(term)) : options;
  }, [options, search]);
  return (
    <>
      {searchable && (
        <div className="ui-filter-popover__search">
          <Textfield
            isCompact
            autoFocus
            value={search}
            placeholder={`Pesquisar ${label.toLocaleLowerCase('pt-BR')}`}
            aria-label={`Pesquisar opções de ${label}`}
            autoComplete="off"
            onChange={(event) => setSearch(event.target.value)}
            elemAfterInput={
              <span className="ui-search-field__icon">
                <SearchIcon label="" />
              </span>
            }
          />
        </div>
      )}
      <div className="ui-filter-popover__list">
        <CheckboxGroup label={label}>
          {shown.map((option) => (
            <Checkbox
              key={option.value}
              label={option.label}
              {...(option.description ? { description: option.description } : {})}
              isChecked={value.includes(option.value)}
              onChange={(on) => onChange(on ? [...value, option.value] : value.filter((v) => v !== option.value))}
            />
          ))}
        </CheckboxGroup>
        {shown.length === 0 && <p className="ui-filter-popover__empty">Nenhuma opção encontrada</p>}
      </div>
    </>
  );
}

function PeriodContent({ value, onApply, minDate, maxDate }: { value: FilterPeriod; onApply: (value: FilterPeriod) => void; minDate?: string | undefined; maxDate?: string | undefined }) {
  const [from, setFrom] = useState(value.from);
  const [to, setTo] = useState(value.to);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onApply({ from, to });
  };
  return (
    <form className="ui-filter-popover__form" onSubmit={submit}>
      <div className="ui-filter-popover__period">
        <Field label="De" width="small">
          <DatePicker isCompact value={from} onChange={setFrom} minDate={minDate} maxDate={to || maxDate} />
        </Field>
        <Field label="Até" width="small">
          <DatePicker isCompact value={to} onChange={setTo} minDate={from || minDate} maxDate={maxDate} />
        </Field>
      </div>
      <PopoverFooter onClear={value.from || value.to ? () => onApply({ from: '', to: '' }) : undefined} />
    </form>
  );
}

function PopoverFooter({ onClear }: { onClear?: (() => void) | undefined }) {
  return (
    <div className="ui-filter-popover__footer">
      {onClear && (
        <Button appearance="subtle" onClick={onClear}>
          Limpar
        </Button>
      )}
      <Button appearance="primary" type="submit">
        Aplicar
      </Button>
    </div>
  );
}

/**
 * One filter of a `FilterBar`, in the Jira pattern: a compact button with its label and a chevron
 * that opens the choice in a popover. Once a value is chosen the button shows it ("Status: Aberto",
 * "Status (2)") in the selected look.
 */
export function FilterButton(props: FilterButtonProps) {
  const { label, isDisabled = false, testId } = props;
  const [isOpen, setOpen] = useState(false);
  const { text, isApplied } = buttonText(props);

  const openChange = (next: boolean) => {
    setOpen(next);
    if (next && props.type === 'custom') props.onOpen?.();
  };

  let content: ReactNode;
  switch (props.type) {
    case 'multi':
      content = (
        <>
          <MultiContent label={label} options={props.options} value={props.value} onChange={props.onChange} isSearchable={props.isSearchable} />
          {props.value.length > 0 && (
            <div className="ui-filter-popover__footer">
              <Button appearance="subtle" onClick={() => props.onChange([])}>
                Limpar
              </Button>
            </div>
          )}
        </>
      );
      break;
    case 'single':
      content = (
        <div className="ui-filter-popover__list">
          <RadioGroup
            label={label}
            options={props.options.map((option) => ({ value: option.value, label: option.label, ...(option.description ? { description: option.description } : {}) }))}
            value={props.value}
            onChange={(next) => {
              props.onChange(next);
              setOpen(false);
            }}
          />
          {props.value && (
            <div className="ui-filter-popover__footer">
              <Button
                appearance="subtle"
                onClick={() => {
                  props.onChange('');
                  setOpen(false);
                }}
              >
                Limpar
              </Button>
            </div>
          )}
        </div>
      );
      break;
    case 'period':
      content = (
        <PeriodContent
          value={props.value}
          minDate={props.minDate}
          maxDate={props.maxDate}
          onApply={(next) => {
            props.onChange(next);
            setOpen(false);
          }}
        />
      );
      break;
    case 'custom':
      content = (
        <form
          className="ui-filter-popover__form"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            props.onApply();
            setOpen(false);
          }}
        >
          <div className="ui-filter-popover__fields">{props.children}</div>
          <PopoverFooter
            onClear={
              props.isApplied
                ? () => {
                    props.onClear();
                    setOpen(false);
                  }
                : undefined
            }
          />
        </form>
      );
      break;
  }

  return (
    <Popover.Root open={isOpen} onOpenChange={openChange}>
      <Popover.Trigger
        disabled={isDisabled}
        render={
          <Button
            className="ui-filter-button"
            iconAfter={ChevronDownIcon}
            isSelected={isApplied}
            isDisabled={isDisabled}
            aria-pressed={undefined}
            {...(testId ? { testId } : {})}
          >
            {text}
          </Button>
        }
      />
      <Popover.Portal>
        <Popover.Positioner className="ui-filter-popover__positioner" side="bottom" align="start" sideOffset={4} collisionPadding={8}>
          <Popover.Popup className="ui-filter-popover" aria-label={`Filtro ${label}`}>
            {content}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
