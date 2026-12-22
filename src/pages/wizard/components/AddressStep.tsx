import { useFormContext } from 'react-hook-form';
import { Field, Fieldset, NativeSelect } from '@chakra-ui/react';
import { COUNTRIES } from 'pages/wizard/constants';
import TextField from 'pages/wizard/components/TextField';
import type { WizardValues } from 'pages/wizard/validate';

const AddressStep = () => {
  const {
    register, watch, trigger, getFieldState, formState: { errors }
  } = useFormContext<WizardValues>();
  const country = watch('country');
  const countryError = errors.country?.message;

  // The postal code rule depends on the country, so re-check it when the country changes.
  const revalidatePostalCode = () => {
    if (getFieldState('postalCode').isTouched) trigger('postalCode');
  };

  return (
    <Fieldset.Root>
      <Fieldset.Legend textStyle="lg" fontWeight="semibold">Address</Fieldset.Legend>
      <Fieldset.Content>
        <Field.Root invalid={Boolean(countryError)}>
          <Field.Label>Country</Field.Label>
          <NativeSelect.Root>
            <NativeSelect.Field {...register('country', { onChange: revalidatePostalCode })}>
              <option value="">Select a country</option>
              {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
          <Field.ErrorText role="alert">{countryError}</Field.ErrorText>
        </Field.Root>
        <TextField name="city" label="City" autoComplete="address-level2" />
        <TextField
          name="postalCode"
          label="Postal code"
          autoComplete="postal-code"
          hint={country === 'IN' ? '6 digits, e.g. 682001' : undefined}
        />
      </Fieldset.Content>
    </Fieldset.Root>
  );
};

export default AddressStep;
