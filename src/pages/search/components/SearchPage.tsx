import { useState } from 'react';
import { useProductSearch } from 'pages/search/useProductSearch';
import SearchResults from 'pages/search/components/SearchResults';
import 'pages/search/search.css';

const SearchPage = () => {
  const [input, setInput] = useState('');
  const { state, retry } = useProductSearch(input);

  return (
    <section className="search">
      <h1>Live Search</h1>
      <label htmlFor="product-search" className="visually-hidden">Search products</label>
      <input
        id="product-search"
        type="search"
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
