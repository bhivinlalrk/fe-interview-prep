import { Card, Heading, Text } from '@chakra-ui/react';
import { useTodos } from 'pages/todo/useTodos';
import TodoFooter from 'pages/todo/components/TodoFooter';
import TodoForm from 'pages/todo/components/TodoForm';
import TodoItem from 'pages/todo/components/TodoItem';

const TodoPage = () => {
  const {
    todos, visibleTodos, activeCount, completedCount, filter, setFilter,
    add, edit, toggle, remove, clearCompleted
  } = useTodos();

  return (
    <section className="mx-auto max-w-xl space-y-4">
      <Heading as="h1" size="2xl">Todos</Heading>
      <TodoForm onAdd={add} />
      {todos.length > 0 && (
        <>
          <Card.Root>
            <ul className="divide-y divide-gray-200" aria-label="Todo list">
              {visibleTodos.map((todo) => (
                <TodoItem key={todo.id} todo={todo} onToggle={toggle} onEdit={edit} onDelete={remove} />
              ))}
            </ul>
            {visibleTodos.length === 0 && <Text px="3" py="4" color="fg.muted">Nothing here.</Text>}
          </Card.Root>
          <TodoFooter
            activeCount={activeCount}
            completedCount={completedCount}
            filter={filter}
            onFilterChange={setFilter}
            onClearCompleted={clearCompleted}
          />
        </>
      )}
    </section>
  );
};

export default TodoPage;
