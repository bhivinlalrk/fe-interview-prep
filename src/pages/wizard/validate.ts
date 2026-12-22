import * as yup from 'yup';
import { COUNTRIES, PLANS } from 'pages/wizard/constants';

// '' is the untouched value of a select. It is allowed by oneOf so the type stays honest,
// and rejected by required().
const countryCodes = ['', ...COUNTRIES.map((c) => c.code)] as const;
const planValues = ['', ...PLANS.map((p) => p.value)] as const;

/** One schema for the whole form, so cross-field rules (country → postal code) just work. */
export const wizardSchema = yup.object({
  // Step 1
  name: yup.string().trim().required('Name is required').min(2, 'Name must be at least 2 characters'),
  email: yup.string().trim().required('Email is required').email('Enter a valid email address'),
  phone: yup.string().trim().required('Phone is required')
    .matches(/^\+?[0-9][0-9\s-]{6,14}$/, 'Enter a valid phone number'),
  // Step 2
  country: yup.string().required('Country is required').oneOf(countryCodes, 'Choose a country from the list'),
  city: yup.string().trim().required('City is required'),
  postalCode: yup.string().trim().required('Postal code is required')
    .when('country', {
      is: 'IN',
      then: (s) => s.matches(/^\d{6}$/, 'Indian postal codes are exactly 6 digits')
    }),
  // Step 3
  plan: yup.string().required('Choose a plan').oneOf(planValues, 'Choose a plan'),
  skills: yup.array(yup.object({ name: yup.string().trim().required() }))
    .required()
    .min(1, 'Add at least one skill')
});

export type WizardValues = yup.InferType<typeof wizardSchema>;

/** Fields each step must pass before the user may continue. */
export const STEP_FIELDS: readonly (readonly (keyof WizardValues)[])[] = [
  ['name', 'email', 'phone'],
  ['country', 'city', 'postalCode'],
  ['plan', 'skills']
];

export const EMPTY_VALUES: WizardValues = {
  name: '',
  email: '',
  phone: '',
  country: '',
  city: '',
  postalCode: '',
  plan: '',
  skills: []
};
