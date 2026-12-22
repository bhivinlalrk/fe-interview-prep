import Highlight from 'pages/search/components/Highlight';
import type { SearchState } from 'pages/search/types';

interface SearchResultsProps {
  state: SearchState;
  onRetry: () => void;
}

const SearchResults = ({ state, onRetry }: SearchResultsProps) => {
  switch (state.status) {
    case 'idle':
      return <p className="search__hint">Start typing to search products.</p>;
    case 'loading':
      return <p role="status">Searching…</p>;
    case 'error':
      return (
        <div role="alert" className="search__error">
          <p>{state.message}</p>
          <button type="button" onClick={onRetry}>Retry</button>
        </div>
      );
    case 'success':
      if (state.results.length === 0) {
        return <p role="status">{`No results for '${state.query}'`}</p>;
      }
      return (
        <ul className="search__results" aria-label="Search results">
          {state.results.map((p) => (
            <li key={p.id} className="search__result">
              <img src={p.thumbnail} alt="" width={48} height={48} loading="lazy" />
              <div>
                <div className="search__title"><Highlight text={p.title} query={state.query} /></div>
                <div className="search__meta">
                  <Highlight text={p.category} query={state.query} />
                  {` · $${p.price}`}
                </div>
              </div>
            </li>
          ))}
        </ul>
      );
    default:
      return null;
  }
};

export default SearchResults;
