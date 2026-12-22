import { useState, type FormEvent } from 'react';
import { Button, Input } from '@chakra-ui/react';

interface TodoFormProps {
  onAdd: (title: string) => void;
}

const TodoForm = ({ onAdd }: TodoFormProps) => {
  const [title, setTitle] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title);
    setTitle('');
  };

  return (
    <form className="flex gap-2" onSubmit={handleSubmit}>
      <label htmlFor="new-todo" className="sr-only">New todo</label>
      <Input
        id="new-todo"
        bg="white"
        placeholder="What needs to be done?"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <Button type="submit" colorPalette="blue">Add</Button>
    </form>
  );
};

export default TodoForm;
