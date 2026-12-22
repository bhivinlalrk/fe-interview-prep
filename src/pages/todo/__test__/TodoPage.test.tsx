import { render, screen, within } from 'test/utils';
import userEvent from '@testing-library/user-event';
import TodoPage from 'pages/todo/components/TodoPage';

const addTodo = async (user: ReturnType<typeof userEvent.setup>, title: string) => {
  await user.type(screen.getByLabelText('New todo'), `${title}{Enter}`);
};

const listItems = () => within(screen.getByRole('list', { name: 'Todo list' })).queryAllByRole('listitem');

describe('TodoPage', () => {
  it('keeps todos and the filter after a refresh (remount)', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<TodoPage />);

    await addTodo(user, 'Buy milk');
    await addTodo(user, 'Walk dog');
    await addTodo(user, '   '); // ignored
    expect(listItems()).toHaveLength(2);

    await user.click(screen.getByRole('checkbox', { name: 'Buy milk' }));
    expect(screen.getByText('1 item left')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Active' }));
    expect(listItems().map((li) => li.textContent)).toEqual([expect.stringContaining('Walk dog')]);

    unmount(); // simulate a page refresh: state is rebuilt from localStorage
    render(<TodoPage />);

    expect(screen.getByRole('button', { name: 'Active' })).toHaveAttribute('aria-pressed', 'true');
    expect(listItems()).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByRole('checkbox', { name: 'Buy milk' })).toBeChecked();
  });

  it('shows a validation error instead of adding a blank todo', async () => {
    const user = userEvent.setup();
    render(<TodoPage />);
    await addTodo(user, '   ');
    expect(await screen.findByText('Enter a title')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Todo list' })).not.toBeInTheDocument();

    await addTodo(user, 'Real task');
    expect(screen.queryByText('Enter a title')).not.toBeInTheDocument();
    expect(screen.getByLabelText('New todo')).toHaveValue('');
  });

  it('edits a todo and clears completed ones', async () => {
    const user = userEvent.setup();
    render(<TodoPage />);
    await addTodo(user, 'Draft');

    await user.click(screen.getByRole('button', { name: 'Edit Draft' }));
    const field = screen.getByLabelText('Edit todo');
    await user.clear(field);
    await user.type(field, 'Final{Enter}');
    expect(screen.getByRole('checkbox', { name: 'Final' })).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Final' }));
    await user.click(screen.getByRole('button', { name: 'Clear completed' }));
    expect(screen.queryByRole('list', { name: 'Todo list' })).not.toBeInTheDocument();
  });
});
