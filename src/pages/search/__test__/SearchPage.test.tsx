import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchPage from 'pages/search/components/SearchPage';
import Highlight from 'pages/search/components/Highlight';
import type { Product } from 'pages/search/types';

const product = (id: number, title: string): Product => ({
  id, title, category: 'misc', price: 10, thumbnail: ''
});

const jsonResponse = (products: Product[]) => new Response(JSON.stringify({ products }), { status: 200 });

/** A fetch whose responses the test resolves by hand, in any order. */
const createControlledFetch = () => {
  const pending: { url: string; resolve: (r: Response) => void }[] = [];
  const fetchMock = vi.fn((input: RequestInfo | URL) => new Promise<Response>((resolve) => {
    pending.push({ url: String(input), resolve });
  }));
  return { fetchMock, pending };
};

describe('SearchPage', () => {
  beforeEach(() => { vi.useFakeTimers({ shouldAdvanceTime: true }); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('sends a single request when typing "react" quickly', async () => {
    const fetchMock = vi.fn(async () => jsonResponse([product(1, 'React Mug')]));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<SearchPage />);

    await user.type(screen.getByLabelText('Search products'), 'react');
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0])).toContain('q=react');
    expect(await screen.findByText('React')).toHaveProperty('tagName', 'MARK');
  });

  it('ignores a slow response for an outdated query', async () => {
    const { fetchMock, pending } = createControlledFetch();
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<SearchPage />);
    const input = screen.getByLabelText('Search products');

    await user.type(input, 'pho');
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });
    await user.type(input, 'ne');
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });
    expect(pending).toHaveLength(2);

    // The newer request answers first, then the outdated one arrives late.
    await act(async () => { pending[1]?.resolve(jsonResponse([product(2, 'Phone X')])); });
    await act(async () => { pending[0]?.resolve(jsonResponse([product(3, 'Phonograph')])); });

    const results = screen.getByRole('list', { name: 'Search results' });
    expect(results).toHaveTextContent('Phone X');
    expect(results).not.toHaveTextContent('Phonograph');
  });

  it('shows an error with retry, then the empty state', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response('oops', { status: 500 }))
      .mockResolvedValueOnce(jsonResponse([]));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<SearchPage />);

    await user.type(screen.getByLabelText('Search products'), 'xyz');
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });
    expect(await screen.findByRole('alert')).toHaveTextContent('Search failed (500)');

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText("No results for 'xyz'")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('Highlight', () => {
  it('marks case-insensitive matches and treats regex characters literally', () => {
    const { container } = render(<Highlight text="C++ and c++ (books)" query="c++" />);
    expect([...container.querySelectorAll('mark')].map((m) => m.textContent)).toEqual(['C++', 'c++']);
  });
});
