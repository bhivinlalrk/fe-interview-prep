import { Button, ButtonGroup, Text } from '@chakra-ui/react';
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
  <footer className="flex flex-wrap items-center justify-between gap-3">
    <Text textStyle="sm" color="fg.muted" aria-live="polite">
      {`${activeCount} ${activeCount === 1 ? 'item' : 'items'} left`}
    </Text>
    <ButtonGroup size="xs" attached variant="outline" role="group" aria-label="Filter todos">
      {FILTERS.map(({ value, label }) => (
        <Button
          key={value}
          aria-pressed={filter === value}
          variant={filter === value ? 'solid' : 'outline'}
          colorPalette={filter === value ? 'blue' : 'gray'}
          onClick={() => onFilterChange(value)}
        >
          {label}
        </Button>
      ))}
    </ButtonGroup>
    <Button size="xs" variant="ghost" onClick={onClearCompleted} disabled={completedCount === 0}>
      Clear completed
    </Button>
  </footer>
);

export default TodoFooter;
