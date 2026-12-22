import { useState } from 'react';
import { Heading, Input } from '@chakra-ui/react';
import { useProductSearch } from 'pages/search/useProductSearch';
import SearchResults from 'pages/search/components/SearchResults';

const SearchPage = () => {
  const [input, setInput] = useState('');
  const { state, retry } = useProductSearch(input);

  return (
    <section className="mx-auto max-w-2xl space-y-4">
      <Heading as="h1" size="2xl">Live Search</Heading>
      <label htmlFor="product-search" className="sr-only">Search products</label>
      <Input
        id="product-search"
        type="search"
        size="lg"
        bg="white"
        placeholder="Search products, e.g. phone"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        autoComplete="off"
      />
      <SearchResults state={state} onRetry={retry} />
    </section>
  );
};

export default SearchPage;
