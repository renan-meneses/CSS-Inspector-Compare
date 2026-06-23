import React, { useState, useCallback, useEffect } from 'react';

interface SearchFieldProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  debounceMs?: number;
}

export function SearchField({
  placeholder = 'Search...',
  onSearch,
  debounceMs = 300,
}: SearchFieldProps) {
  const [value, setValue] = useState('');

  const debouncedSearch = useCallback(
    debounce((q: unknown) => onSearch(q as string), debounceMs),
    [onSearch, debounceMs],
  );

  useEffect(() => {
    debouncedSearch(value);
  }, [value, debouncedSearch]);

  return (
    <div className="search-field">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="search-input"
        aria-label={placeholder}
      />
      {value && (
        <button
          className="search-clear"
          onClick={() => setValue('')}
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
}

function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  ms: number,
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
