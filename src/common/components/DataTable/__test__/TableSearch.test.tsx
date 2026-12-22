import userEvent from '@testing-library/user-event';
import { act, render, screen } from 'test/utils';
import TableSearch from 'common/components/DataTable/TableSearch';

describe('TableSearch', () => {
  beforeEach(() => { vi.useFakeTimers({ shouldAdvanceTime: true }); });
  afterEach(() => { vi.useRealTimers(); });

  it('commits one value after typing stops, and follows external changes (back/forward)', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { rerender } = render(<TableSearch value="" onChange={onChange} />);
    const input = screen.getByLabelText('Search all columns');

    await user.type(input, 'emily');
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('emily');

    // The URL went back to an older search: the box shows it and nothing is re-committed.
    rerender(<TableSearch value="em" onChange={onChange} />);
    expect(input).toHaveValue('em');
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
