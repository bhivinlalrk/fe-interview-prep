import { Fragment, useMemo } from 'react';
import { Mark } from '@chakra-ui/react';

interface HighlightProps {
  text: string;
  query: string;
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Wraps every case-insensitive match of `query` in <mark>. The matching is ours;
 * Chakra's `Mark` only styles the element (its `Highlight` helper is not used).
 */
const Highlight = ({ text, query }: HighlightProps) => {
  const parts = useMemo(() => {
    if (!query) return [text];
    // A capturing group keeps the matches in the split output, at odd indexes.
    return text.split(new RegExp(`(${escapeRegExp(query)})`, 'gi'));
  }, [text, query]);

  return (
    <>
      {parts.map((part, i) => (i % 2 === 1
        // eslint-disable-next-line react/no-array-index-key -- parts come from a fixed string and never reorder
        ? <Mark key={i} bg="yellow.200" px="0.5" rounded="sm">{part}</Mark>
        // eslint-disable-next-line react/no-array-index-key -- parts come from a fixed string and never reorder
        : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
};

export default Highlight;
