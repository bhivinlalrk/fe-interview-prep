import type { HTMLInputTypeAttribute, ReactNode } from 'react';
import { useFormContext, type RegisterOptions } from 'react-hook-form';
import { Field, Input } from '@chakra-ui/react';
import type { WizardValues } from 'pages/wizard/validate';

type StringField = 'name' | 'email' | 'phone' | 'city' | 'postalCode';

interface TextFieldProps {
  name: StringField;
  label: string;
  type?: HTMLInputTypeAttribute;
  autoComplete?: string;
  hint?: ReactNode;
  options?: RegisterOptions<WizardValues, StringField>;
}

/**
 * Labelled input wired to react-hook-form. Chakra's Field links the label,
 * error text, `aria-invalid` and `aria-describedby` to the input.
 */
const TextField = ({
  name, label, type = 'text', autoComplete, hint, options
}: TextFieldProps) => {
  const { register, formState: { errors } } = useFormContext<WizardValues>();
  const error = errors[name]?.message;

  return (
    <Field.Root invalid={Boolean(error)}>
      <Field.Label>{label}</Field.Label>
      <Input type={type} autoComplete={autoComplete} {...register(name, options)} />
      {hint && !error && <Field.HelperText>{hint}</Field.HelperText>}
      <Field.ErrorText role="alert">{error}</Field.ErrorText>
    </Field.Root>
  );
};

export default TextField;
