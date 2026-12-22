import { isRecord } from 'common/types';
import { RESULT_LIMIT, SEARCH_URL } from 'pages/search/constants';
import type { Product } from 'pages/search/types';

const isProduct = (v: unknown): v is Product => (
  isRecord(v)
  && typeof v.id === 'number'
  && typeof v.title === 'string'
  && typeof v.category === 'string'
  && typeof v.price === 'number'
  && typeof v.thumbnail === 'string'
);

export const searchProducts = async (query: string, signal: AbortSignal): Promise<Product[]> => {
  const params = new URLSearchParams({
    q: query,
    limit: String(RESULT_LIMIT),
    select: 'title,category,price,thumbnail'
  });
  const res = await fetch(`${SEARCH_URL}?${params.toString()}`, { signal });
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  const body: unknown = await res.json();
  if (!isRecord(body) || !Array.isArray(body.products)) throw new Error('Unexpected response from server');
  return body.products.filter(isProduct);
};
