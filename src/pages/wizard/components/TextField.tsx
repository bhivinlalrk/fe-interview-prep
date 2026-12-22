import type { HTMLInputTypeAttribute, ReactNode } from 'react';
import { useFormContext, type RegisterOptions } from 'react-hook-form';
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

/** Labelled input wired to react-hook-form, with an accessible error message. */
const TextField = ({
  name, label, type = 'text', autoComplete, hint, options
}: TextFieldProps) => {
  const { register, formState: { errors } } = useFormContext<WizardValues>();
  const error = errors[name]?.message;
  const errorId = `${name}-error`;

  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        type={type}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...register(name, options)}
      />
      {hint && !error && <p className="field__hint">{hint}</p>}
      {error && <p id={errorId} className="error" role="alert">{error}</p>}
    </div>
  );
};

export default TextField;
