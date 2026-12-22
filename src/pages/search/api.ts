import { guardFor } from 'common/schema';
import { productSchema, searchResponseSchema } from 'pages/search/schemas';
import { RESULT_LIMIT, SEARCH_URL } from 'pages/search/constants';
import type { Product } from 'pages/search/types';

const isProduct = guardFor(productSchema);
const isSearchResponse = guardFor(searchResponseSchema);

export const searchProducts = async (query: string, signal: AbortSignal): Promise<Product[]> => {
  const params = new URLSearchParams({
    q: query,
    limit: String(RESULT_LIMIT),
    select: 'title,category,price,thumbnail'
  });
  const res = await fetch(`${SEARCH_URL}?${params.toString()}`, { signal });
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  const body: unknown = await res.json();
  if (!isSearchResponse(body)) throw new Error('Unexpected response from server');
  return body.products.filter(isProduct);
};
