import {
  memo, useState, type FormEvent, type KeyboardEvent
} from 'react';
import type { Todo } from 'pages/todo/types';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onEdit: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

const TodoItem = ({
  todo, onToggle, onEdit, onDelete
}: TodoItemProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);

  const startEditing = () => {
    setDraft(todo.title);
    setIsEditing(true);
  };

  const save = (e?: FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    // A blank edit keeps the original title instead of deleting the todo.
    if (draft.trim()) onEdit(todo.id, draft);
    setIsEditing(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') setIsEditing(false);
  };

  if (isEditing) {
    return (
      <li className="todo-item">
        <form className="todo-item__edit" onSubmit={save}>
          <label htmlFor={`edit-${todo.id}`} className="visually-hidden">Edit todo</label>
          <input
            id={`edit-${todo.id}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => save()}
            // eslint-disable-next-line jsx-a11y/no-autofocus -- focus moves to the field the user asked to edit
            autoFocus
          />
        </form>
      </li>
    );
  }

  return (
    <li className={`todo-item${todo.completed ? ' todo-item--done' : ''}`}>
      <label className="todo-item__label">
        <input type="checkbox" checked={todo.completed} onChange={() => onToggle(todo.id)} />
        <span>{todo.title}</span>
      </label>
      <button type="button" onClick={startEditing} aria-label={`Edit ${todo.title}`}>Edit</button>
      <button type="button" onClick={() => onDelete(todo.id)} aria-label={`Delete ${todo.title}`}>Delete</button>
    </li>
  );
};

export default memo(TodoItem);
