import type { InferType } from 'yup';
import type { productSchema } from 'pages/search/schemas';

export type Product = InferType<typeof productSchema>;

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: string }
  | { status: 'error'; query: string; message: string }
  | { status: 'success'; query: string; results: Product[] };
