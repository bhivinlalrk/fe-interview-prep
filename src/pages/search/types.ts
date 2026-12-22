export interface Product {
  id: number;
  title: string;
  category: string;
  price: number;
  thumbnail: string;
}

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: string }
  | { status: 'error'; query: string; message: string }
  | { status: 'success'; query: string; results: Product[] };
