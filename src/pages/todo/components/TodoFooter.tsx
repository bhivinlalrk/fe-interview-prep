import { FILTERS } from 'pages/todo/constants';
import type { TodoFilter } from 'pages/todo/types';

interface TodoFooterProps {
  activeCount: number;
  completedCount: number;
  filter: TodoFilter;
  onFilterChange: (filter: TodoFilter) => void;
  onClearCompleted: () => void;
}

const TodoFooter = ({
  activeCount, completedCount, filter, onFilterChange, onClearCompleted
}: TodoFooterProps) => (
  <footer className="todo-footer">
    <span aria-live="polite">
      {activeCount}
      {' '}
      {activeCount === 1 ? 'item' : 'items'}
      {' left'}
    </span>
    <div role="group" aria-label="Filter todos" className="todo-footer__filters">
      {FILTERS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={filter === value}
          onClick={() => onFilterChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
    <button type="button" onClick={onClearCompleted} disabled={completedCount === 0}>
      Clear completed
    </button>
  </footer>
);

export default TodoFooter;
