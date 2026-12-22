import { useFormContext } from 'react-hook-form';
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
    <fieldset className="wizard__step">
      <legend>Address</legend>
      <div className="field">
        <label htmlFor="country">Country</label>
        <select
          id="country"
          aria-invalid={countryError ? true : undefined}
          aria-describedby={countryError ? 'country-error' : undefined}
          {...register('country', { onChange: revalidatePostalCode })}
        >
          <option value="">Select a country</option>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
        {countryError && <p id="country-error" className="error" role="alert">{countryError}</p>}
      </div>
      <TextField name="city" label="City" autoComplete="address-level2" />
      <TextField
        name="postalCode"
        label="Postal code"
        autoComplete="postal-code"
        hint={country === 'IN' ? '6 digits, e.g. 682001' : undefined}
      />
    </fieldset>
  );
};

export default AddressStep;
