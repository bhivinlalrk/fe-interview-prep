import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Field, Input } from '@chakra-ui/react';
import { todoTitleSchema, type TodoTitleValues } from 'pages/todo/validate';

interface TodoFormProps {
  onAdd: (title: string) => void;
}

const TodoForm = ({ onAdd }: TodoFormProps) => {
  const {
    register, handleSubmit, reset, formState: { errors }
  } = useForm<TodoTitleValues>({
    resolver: yupResolver(todoTitleSchema),
    defaultValues: { title: '' }
  });

  // Only runs when the schema passes, so blank titles never reach onAdd.
  const onSubmit = ({ title }: TodoTitleValues) => {
    onAdd(title);
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Field.Root invalid={Boolean(errors.title)}>
        <Field.Label className="sr-only">New todo</Field.Label>
        <div className="flex w-full gap-2">
          <Input bg="white" placeholder="What needs to be done?" autoComplete="off" {...register('title')} />
          <Button type="submit" colorPalette="blue">Add</Button>
        </div>
        <Field.ErrorText role="alert">{errors.title?.message}</Field.ErrorText>
      </Field.Root>
    </form>
  );
};

export default TodoForm;
