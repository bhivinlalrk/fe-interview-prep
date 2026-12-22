import { useEffect, useRef, useState } from 'react';
import { Input } from '@chakra-ui/react';
import { useDebouncedValue } from 'common/hooks/useDebouncedValue';

interface TableSearchProps {
  value: string;
  onChange: (value: string) => void;
  delayMs?: number;
}

/**
 * Typing is local and instant; the debounced value is committed upward,
 * so a word becomes one history entry instead of one per keystroke.
 */
const TableSearch = ({ value, onChange, delayMs = 300 }: TableSearchProps) => {
  const [input, setInput] = useState(value);
  const debounced = useDebouncedValue(input, delayMs);
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };

  // Commit only when the debounced text changes, never because the URL changed.
  useEffect(() => {
    if (debounced !== latest.current.value) latest.current.onChange(debounced);
  }, [debounced]);

  // Back/forward or a shared link changed the search: show it in the box.
  useEffect(() => {
    setInput(value);
  }, [value]);

  return (
    <div className="min-w-52 flex-1">
      <label htmlFor="dt-search-input" className="sr-only">Search all columns</label>
      <Input
        id="dt-search-input"
        type="search"
        size="sm"
        placeholder="Search…"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
    </div>
  );
};

export default TableSearch;
