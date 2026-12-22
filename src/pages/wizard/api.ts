import { SUBMIT_DELAY_MS } from 'pages/wizard/constants';
import type { WizardValues } from 'pages/wizard/validate';

export interface RegistrationResult {
  id: string;
  email: string;
}

/** Simulated POST /register. */
export const submitRegistration = (values: WizardValues): Promise<RegistrationResult> => (
  new Promise((resolve) => {
    window.setTimeout(() => resolve({ id: crypto.randomUUID(), email: values.email }), SUBMIT_DELAY_MS);
  })
);
