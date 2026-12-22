import * as yup from 'yup';

export const TITLE_MAX_LENGTH = 200;

export const todoTitleSchema = yup.object({
  title: yup.string().trim()
    .required('Enter a title')
    .max(TITLE_MAX_LENGTH, `Keep it under ${TITLE_MAX_LENGTH} characters`)
});

export type TodoTitleValues = yup.InferType<typeof todoTitleSchema>;
