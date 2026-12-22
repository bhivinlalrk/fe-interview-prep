import {
  memo, useState, type FormEvent, type KeyboardEvent
} from 'react';
import { Button, Checkbox, Input } from '@chakra-ui/react';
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
      <li className="px-3 py-2">
        <form onSubmit={save}>
          <label htmlFor={`edit-${todo.id}`} className="sr-only">Edit todo</label>
          <Input
            id={`edit-${todo.id}`}
            size="sm"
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
    <li className="flex items-center gap-2 px-3 py-2">
      <Checkbox.Root
        flex="1"
        colorPalette="blue"
        checked={todo.completed}
        onCheckedChange={() => onToggle(todo.id)}
      >
        <Checkbox.HiddenInput />
        <Checkbox.Control />
        <Checkbox.Label className={todo.completed ? 'text-gray-400 line-through' : undefined}>
          {todo.title}
        </Checkbox.Label>
      </Checkbox.Root>
      <Button size="xs" variant="ghost" onClick={startEditing} aria-label={`Edit ${todo.title}`}>Edit</Button>
      <Button size="xs" variant="ghost" colorPalette="red" onClick={() => onDelete(todo.id)} aria-label={`Delete ${todo.title}`}>
        Delete
      </Button>
    </li>
  );
};

export default memo(TodoItem);
