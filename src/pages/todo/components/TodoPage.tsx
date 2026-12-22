import { useTodos } from 'pages/todo/useTodos';
import TodoFooter from 'pages/todo/components/TodoFooter';
import TodoForm from 'pages/todo/components/TodoForm';
import TodoItem from 'pages/todo/components/TodoItem';
import 'pages/todo/todo.css';

const TodoPage = () => {
  const {
    todos, visibleTodos, activeCount, completedCount, filter, setFilter,
    add, edit, toggle, remove, clearCompleted
  } = useTodos();

  return (
    <section className="todo">
      <h1>Todos</h1>
      <TodoForm onAdd={add} />
      {todos.length > 0 && (
        <>
          <ul className="todo-list" aria-label="Todo list">
            {visibleTodos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} onToggle={toggle} onEdit={edit} onDelete={remove} />
            ))}
          </ul>
          {visibleTodos.length === 0 && <p className="todo-empty">Nothing here.</p>}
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
