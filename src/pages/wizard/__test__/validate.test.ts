import { wizardSchema, type WizardValues } from 'pages/wizard/validate';

const valid: WizardValues = {
  name: 'Asha',
  email: 'asha@example.com',
  phone: '+91 98765 43210',
  country: 'IN',
  city: 'Kochi',
  postalCode: '682001',
  plan: 'pro',
  skills: [{ name: 'React' }]
};

const errorFor = (values: WizardValues, path: keyof WizardValues) => {
  try {
    wizardSchema.validateSyncAt(path, values);
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
};

describe('wizardSchema', () => {
  it('accepts a complete registration', () => {
    expect(wizardSchema.isValidSync(valid)).toBe(true);
  });

  it.each(['68200', '6820011', 'ABC123'])('rejects Indian postal code %s', (postalCode) => {
    expect(errorFor({ ...valid, postalCode }, 'postalCode')).toBe('Indian postal codes are exactly 6 digits');
  });

  it('accepts any postal code for other countries', () => {
    expect(errorFor({ ...valid, country: 'GB', postalCode: 'SW1A 1AA' }, 'postalCode')).toBeNull();
  });

  it('requires at least one skill', () => {
    expect(errorFor({ ...valid, skills: [] }, 'skills')).toBe('Add at least one skill');
  });
});
