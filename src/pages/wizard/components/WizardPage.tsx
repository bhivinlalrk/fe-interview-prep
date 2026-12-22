import { useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { usePersistentState } from 'common/hooks/usePersistentState';
import { submitRegistration, type RegistrationResult } from 'pages/wizard/api';
import { REVIEW_STEP, STORAGE_KEYS } from 'pages/wizard/constants';
import {
  clearDraft, isWizardStep, loadDraft, saveDraft
} from 'pages/wizard/draft';
import {
  EMPTY_VALUES, STEP_FIELDS, wizardSchema, type WizardValues
} from 'pages/wizard/validate';
import AddressStep from 'pages/wizard/components/AddressStep';
import PersonalStep from 'pages/wizard/components/PersonalStep';
import PreferencesStep from 'pages/wizard/components/PreferencesStep';
import ReviewStep from 'pages/wizard/components/ReviewStep';
import StepIndicator from 'pages/wizard/components/StepIndicator';
import 'pages/wizard/wizard.css';

const STEP_COMPONENTS = [PersonalStep, AddressStep, PreferencesStep];

const WizardPage = () => {
  // Read the saved draft once, on mount.
  const [initialValues] = useState(loadDraft);
  // One form for all steps: unmounted steps keep their values, so Back loses nothing.
  const methods = useForm<WizardValues>({
    resolver: yupResolver(wizardSchema),
    defaultValues: initialValues,
    mode: 'onTouched'
  });
  const {
    trigger, watch, getValues, handleSubmit, reset, formState: { isSubmitting }
  } = methods;
  const [step, setStep] = usePersistentState(STORAGE_KEYS.step, 0, isWizardStep);
  const [result, setResult] = useState<RegistrationResult | null>(null);

  // Save the draft on every change without re-rendering the page on each keystroke.
  useEffect(() => {
    const subscription = watch(() => saveDraft(getValues()));
    return () => subscription.unsubscribe();
  }, [watch, getValues]);

  const goNext = async () => {
    const fields = STEP_FIELDS[step];
    if (!fields) return;
    const valid = await trigger(fields, { shouldFocus: true });
    if (valid) setStep(step + 1);
  };

  const onSubmit = async (values: WizardValues) => {
    const response = await submitRegistration(values);
    setResult(response);
    reset(EMPTY_VALUES);
    setStep(0);
    clearDraft();
  };

  if (result) {
    return (
      <section className="wizard">
        <div className="wizard__success" role="status">
          <h1>Registration complete</h1>
          <p>{`Thanks! A confirmation was sent to ${result.email}.`}</p>
          <button type="button" onClick={() => setResult(null)}>Register someone else</button>
        </div>
      </section>
    );
  }

  const CurrentStep = STEP_COMPONENTS[step];

  return (
    <section className="wizard">
      <h1>Registration</h1>
      <StepIndicator current={step} />
      <FormProvider {...methods}>
        <form
          noValidate
          onSubmit={(e) => {
            if (step === REVIEW_STEP) {
              handleSubmit(onSubmit)(e);
            } else {
              e.preventDefault(); // Enter on a field means "Next"
              goNext();
            }
          }}
        >
          {CurrentStep ? <CurrentStep /> : <ReviewStep onEdit={setStep} />}
          <div className="wizard__actions">
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} disabled={isSubmitting}>Back</button>
            )}
            {step < REVIEW_STEP
              ? <button type="submit">Next</button>
              : <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Submitting…' : 'Submit'}</button>}
          </div>
        </form>
      </FormProvider>
    </section>
  );
};

export default WizardPage;
