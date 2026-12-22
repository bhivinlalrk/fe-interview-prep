import * as yup from 'yup';

export const todoSchema = yup.object({
  id: yup.string().required(),
  title: yup.string().required(),
  completed: yup.boolean().required()
});

export const todoListSchema = yup.array(todoSchema.required()).required();

export const todoFilterSchema = yup.string().oneOf(['all', 'active', 'completed'] as const).required();
