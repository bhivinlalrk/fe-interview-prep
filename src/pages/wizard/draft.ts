import { isRecord } from 'common/types';
import { readStorage, removeStorage, writeStorage } from 'common/storage';
import {
  COUNTRIES, PLANS, REVIEW_STEP, STORAGE_KEYS
} from 'pages/wizard/constants';
import { EMPTY_VALUES, type WizardValues } from 'pages/wizard/validate';

const STRING_FIELDS = ['name', 'email', 'phone', 'city', 'postalCode'] as const;
const COUNTRY_VALUES: readonly unknown[] = ['', ...COUNTRIES.map((c) => c.code)];
const PLAN_VALUES: readonly unknown[] = ['', ...PLANS.map((p) => p.value)];

/** A draft is half-filled by definition, so only the shape is checked, not the rules. */
export const isWizardDraft = (v: unknown): v is WizardValues => (
  isRecord(v)
  && STRING_FIELDS.every((key) => typeof v[key] === 'string')
  && COUNTRY_VALUES.includes(v.country)
  && PLAN_VALUES.includes(v.plan)
  && Array.isArray(v.skills)
  && v.skills.every((s) => isRecord(s) && typeof s.name === 'string')
);

export const isWizardStep = (v: unknown): v is number => (
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= REVIEW_STEP
);

export const loadDraft = (): WizardValues => readStorage(STORAGE_KEYS.draft, isWizardDraft) ?? EMPTY_VALUES;

export const saveDraft = (values: WizardValues): void => writeStorage(STORAGE_KEYS.draft, values);

export const clearDraft = (): void => {
  removeStorage(STORAGE_KEYS.draft);
  removeStorage(STORAGE_KEYS.step);
};
