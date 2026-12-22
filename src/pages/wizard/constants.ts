export const STORAGE_KEYS = {
  draft: 'q3.wizard.draft',
  step: 'q3.wizard.step'
} as const;

export const COUNTRIES = [
  { code: 'IN', name: 'India' },
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'DE', name: 'Germany' },
  { code: 'AE', name: 'United Arab Emirates' }
] as const;

export const PLANS = [
  { value: 'free', label: 'Free', description: 'For trying things out' },
  { value: 'pro', label: 'Pro', description: 'For individuals' },
  { value: 'team', label: 'Team', description: 'For small teams' }
] as const;

export type CountryCode = typeof COUNTRIES[number]['code'];
export type Plan = typeof PLANS[number]['value'];

export const STEPS = ['Personal', 'Address', 'Preferences', 'Review'] as const;
export const REVIEW_STEP = STEPS.length - 1;

export const SUBMIT_DELAY_MS = 600;
