import * as yup from 'yup';
import { guardFor } from 'common/schema';
import { readStorage, removeStorage, writeStorage } from 'common/storage';
import {
  COUNTRIES, PLANS, REVIEW_STEP, STORAGE_KEYS
} from 'pages/wizard/constants';
import { EMPTY_VALUES, type WizardValues } from 'pages/wizard/validate';

const countryValues = ['', ...COUNTRIES.map((c) => c.code)] as const;
const planValues = ['', ...PLANS.map((p) => p.value)] as const;

/**
 * A draft is half-filled by definition, so only the shape is checked here
 * (empty strings allowed); the real rules live in `wizardSchema`.
 */
const draftSchema = yup.object({
  name: yup.string().defined(),
  email: yup.string().defined(),
  phone: yup.string().defined(),
  country: yup.string().oneOf(countryValues).defined(),
  city: yup.string().defined(),
  postalCode: yup.string().defined(),
  plan: yup.string().oneOf(planValues).defined(),
  skills: yup.array(yup.object({ name: yup.string().defined() }).required()).defined()
});

export const isWizardDraft = guardFor(draftSchema);
export const isWizardStep = guardFor(yup.number().integer().min(0).max(REVIEW_STEP)
  .required());

// Returning the draft as WizardValues makes TypeScript check that both shapes stay in sync.
export const loadDraft = (): WizardValues => readStorage(STORAGE_KEYS.draft, isWizardDraft) ?? EMPTY_VALUES;

export const saveDraft = (values: WizardValues): void => writeStorage(STORAGE_KEYS.draft, values);

export const clearDraft = (): void => {
  removeStorage(STORAGE_KEYS.draft);
  removeStorage(STORAGE_KEYS.step);
};
