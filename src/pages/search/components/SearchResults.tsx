import {
  Alert, Badge, Button, Card, HStack, Image, Spinner, Text
} from '@chakra-ui/react';
import Highlight from 'pages/search/components/Highlight';
import type { SearchState } from 'pages/search/types';

interface SearchResultsProps {
  state: SearchState;
  onRetry: () => void;
}

const SearchResults = ({ state, onRetry }: SearchResultsProps) => {
  switch (state.status) {
    case 'idle':
      return <Text color="fg.muted">Start typing to search products.</Text>;
    case 'loading':
      return (
        <HStack role="status" color="fg.muted">
          <Spinner size="sm" />
          <Text>Searching…</Text>
        </HStack>
      );
    case 'error':
      return (
        <Alert.Root status="error" role="alert">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Description>{state.message}</Alert.Description>
          </Alert.Content>
          <Button size="xs" variant="outline" onClick={onRetry}>Retry</Button>
        </Alert.Root>
      );
    case 'success':
      if (state.results.length === 0) {
        return <Text role="status" color="fg.muted">{`No results for '${state.query}'`}</Text>;
      }
      return (
        <Card.Root>
          <ul className="divide-y divide-gray-200" aria-label="Search results">
            {state.results.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-3 py-2">
                <Image src={p.thumbnail} alt="" boxSize="12" rounded="md" bg="gray.100" objectFit="cover" loading="lazy" />
                <div className="min-w-0 flex-1">
                  <Text fontWeight="medium" truncate><Highlight text={p.title} query={state.query} /></Text>
                  <Badge variant="subtle" size="sm"><Highlight text={p.category} query={state.query} /></Badge>
                </div>
                <Text fontWeight="semibold">{`$${p.price}`}</Text>
              </li>
            ))}
          </ul>
        </Card.Root>
      );
    default:
      return null;
  }
};

export default SearchResults;
