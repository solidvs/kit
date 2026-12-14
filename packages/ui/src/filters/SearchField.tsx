import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

import { createIcon } from '../icons/Icon';
import { Textfield } from '../textfield/Textfield';
import './filters.css';

const SearchIcon = createIcon('Search', 'SearchIcon');

export type SearchFieldProps = {
  /** The search applied to the list; the field follows it (empty after "Redefinir"). */
  value: string;
  /** Runs the search with the trimmed text. */
  onSearch: (text: string) => void;
  /** Says what is searched ("Pesquisar notas"); also the field's accessible name. */
  placeholder: string;
  'aria-label'?: string;
  /**
   * `type` (default): searches a moment after the person stops typing, and at once on Enter.
   * `enter`: only on Enter, for a search that costs the server a heavy query.
   */
  searchOn?: 'type' | 'enter';
  /** Milliseconds of quiet before a `type` search runs. */
  delay?: number;
  /** 176, 256 (default) or 352 px, as the field widths. */
  width?: 'small' | 'medium' | 'large';
  maxLength?: number;
  testId?: string;
};

/**
 * The search of a list, first control of a `FilterBar` after the view switch: compact, the
 * placeholder says what it searches, the magnifier inside the field at the end. Escape clears it.
 */
export function SearchField({ value, onSearch, placeholder, 'aria-label': ariaLabel, searchOn = 'type', delay = 400, width = 'medium', maxLength = 100, testId }: SearchFieldProps) {
  const [text, setText] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const searched = useRef(value);

  // The applied search can change outside the field ("Redefinir", a link): the field follows it.
  useEffect(() => {
    searched.current = value;
    setText(value);
  }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const run = (next: string) => {
    clearTimeout(timer.current);
    const trimmed = next.trim();
    if (trimmed === searched.current) return;
    searched.current = trimmed;
    onSearch(trimmed);
  };

  const change = (next: string) => {
    setText(next);
    if (searchOn !== 'type') return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => run(next), delay);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      // Inside a form, Enter searches instead of sending the form.
      event.preventDefault();
      run(text);
    } else if (event.key === 'Escape' && text !== '') {
      event.preventDefault();
      setText('');
      run('');
    }
  };

  return (
    <div className={`ui-search-field ui-search-field--${width}`} role="search">
      <Textfield
        isCompact
        value={text}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        maxLength={maxLength}
        enterKeyHint="search"
        autoComplete="off"
        onChange={(event) => change(event.target.value)}
        onKeyDown={onKeyDown}
        elemAfterInput={
          <span className="ui-search-field__icon">
            <SearchIcon label="" />
          </span>
        }
        {...(testId ? { testId } : {})}
      />
    </div>
  );
}
