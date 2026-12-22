import { useState, type KeyboardEvent } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { PLANS } from 'pages/wizard/constants';
import type { WizardValues } from 'pages/wizard/validate';

const PreferencesStep = () => {
  const {
    register, control, trigger, formState: { errors, isSubmitted }
  } = useFormContext<WizardValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'skills' });
  const [skill, setSkill] = useState('');
  const [skillMessage, setSkillMessage] = useState<string | null>(null);

  const planError = errors.plan?.message;
  const skillsError = errors.skills?.message ?? errors.skills?.root?.message;

  const addSkill = () => {
    const name = skill.trim();
    if (!name) return;
    if (fields.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
      setSkillMessage(`'${name}' is already added`);
      return;
    }
    append({ name });
    setSkill('');
    setSkillMessage(null);
    if (skillsError) trigger('skills');
  };

  const removeSkill = (index: number) => {
    remove(index);
    if (skillsError || isSubmitted) trigger('skills');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Enter adds a skill instead of submitting the step
      addSkill();
    }
  };

  return (
    <fieldset className="wizard__step">
      <legend>Preferences</legend>

      <fieldset
        className="field plans"
        aria-invalid={planError ? true : undefined}
        aria-describedby={planError ? 'plan-error' : undefined}
      >
        <legend>Plan</legend>
        {PLANS.map((p) => (
          <label key={p.value} className="plans__option">
            <input type="radio" value={p.value} {...register('plan')} />
            <span>
              <strong>{p.label}</strong>
              {` · ${p.description}`}
            </span>
          </label>
        ))}
        {planError && <p id="plan-error" className="error" role="alert">{planError}</p>}
      </fieldset>

      <div className="field">
        <label htmlFor="skill-input">Skills</label>
        <div className="skills__add">
          <input
            id="skill-input"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. TypeScript"
            aria-describedby={skillsError ? 'skills-error' : undefined}
          />
          <button type="button" onClick={addSkill}>Add skill</button>
        </div>
        {skillMessage && <p className="field__hint" role="status">{skillMessage}</p>}
        <ul className="skills" aria-label="Selected skills">
          {fields.map((f, index) => (
            <li key={f.id} className="skills__chip">
              {f.name}
              <button type="button" onClick={() => removeSkill(index)} aria-label={`Remove ${f.name}`}>×</button>
            </li>
          ))}
        </ul>
        {skillsError && <p id="skills-error" className="error" role="alert">{skillsError}</p>}
      </div>
    </fieldset>
  );
};

export default PreferencesStep;
