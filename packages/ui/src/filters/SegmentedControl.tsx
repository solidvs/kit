import { useRef, type ComponentType, type KeyboardEvent } from 'react';

import type { IconProps } from '../icons/Icon';
import './filters.css';

export type SegmentedOption<Value extends string = string> = {
  value: Value;
  label: string;
  /** Shown after the label. */
  icon?: ComponentType<IconProps>;
  isDisabled?: boolean;
};

export type SegmentedControlProps<Value extends string = string> = {
  /** Accessible name of the group ("Visualização"). */
  label: string;
  /** Two to four options. */
  options: SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  testId?: string;
};

/**
 * Buttons side by side with one selected (border and text in the selected color, selected
 * background), in the Jira pattern. For switching the view of the same list or a quick filter of two
 * to four options; screens that are routes are tabs, never a segmented control. Arrow keys move the
 * choice, as in a radio group.
 */
export function SegmentedControl<Value extends string = string>({ label, options, value, onChange, testId }: SegmentedControlProps<Value>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = options.map((option, index) => ({ option, index })).filter(({ option }) => !option.isDisabled);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const focusIndex = selectedIndex >= 0 && !options[selectedIndex]?.isDisabled ? selectedIndex : (enabled[0]?.index ?? 0);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    const position = enabled.findIndex((entry) => entry.index === index);
    let target: number | undefined;
    if (step !== 0) target = enabled[(position + step + enabled.length) % enabled.length]?.index;
    else if (event.key === 'Home') target = enabled[0]?.index;
    else if (event.key === 'End') target = enabled[enabled.length - 1]?.index;
    if (target === undefined) return;
    event.preventDefault();
    const option = options[target];
    if (!option) return;
    refs.current[target]?.focus();
    if (option.value !== value) onChange(option.value);
  };

  return (
    <div className="ui-segmented" role="radiogroup" aria-label={label} data-testid={testId}>
      {options.map((option, index) => {
        const isSelected = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={index === focusIndex ? 0 : -1}
            disabled={option.isDisabled}
            className="ui-segmented__option"
            {...(isSelected ? { 'data-selected': '' } : {})}
            onClick={() => {
              if (!isSelected) onChange(option.value);
            }}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            <span className="ui-segmented__label">{option.label}</span>
            {Icon && (
              <span className="ui-segmented__icon">
                <Icon label="" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
