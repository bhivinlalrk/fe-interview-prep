import { useState, type KeyboardEvent } from 'react';
import { Controller, useFieldArray, useFormContext } from 'react-hook-form';
import {
  Button, Field, Fieldset, Input, RadioGroup, Tag, Text
} from '@chakra-ui/react';
import { PLANS } from 'pages/wizard/constants';
import type { WizardValues } from 'pages/wizard/validate';

const PreferencesStep = () => {
  const {
    control, trigger, formState: { errors, isSubmitted }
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
    <Fieldset.Root>
      <Fieldset.Legend textStyle="lg" fontWeight="semibold">Preferences</Fieldset.Legend>
      <Fieldset.Content>
        <Fieldset.Root invalid={Boolean(planError)}>
          <Fieldset.Legend>Plan</Fieldset.Legend>
          {/* Chakra's RadioGroup is controlled, so it is connected through Controller instead of register. */}
          <Controller
            control={control}
            name="plan"
            render={({ field }) => (
              <RadioGroup.Root
                name={field.name}
                value={field.value}
                onValueChange={(details) => field.onChange(details.value ?? '')}
                colorPalette="blue"
              >
                <div className="flex flex-col gap-2">
                  {PLANS.map((p) => (
                    <RadioGroup.Item key={p.value} value={p.value} onBlur={field.onBlur}>
                      <RadioGroup.ItemHiddenInput />
                      <RadioGroup.ItemIndicator />
                      <RadioGroup.ItemText>
                        <strong>{p.label}</strong>
                        <span className="text-gray-500">{` · ${p.description}`}</span>
                      </RadioGroup.ItemText>
                    </RadioGroup.Item>
                  ))}
                </div>
              </RadioGroup.Root>
            )}
          />
          <Fieldset.ErrorText role="alert">{planError}</Fieldset.ErrorText>
        </Fieldset.Root>

        <Field.Root invalid={Boolean(skillsError)}>
          <Field.Label>Skills</Field.Label>
          <div className="flex w-full gap-2">
            <Input
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. TypeScript"
            />
            <Button variant="outline" onClick={addSkill}>Add skill</Button>
          </div>
          {skillMessage && <Text role="status" textStyle="sm" color="fg.muted">{skillMessage}</Text>}
          <ul className="flex flex-wrap gap-2" aria-label="Selected skills">
            {fields.map((f, index) => (
              <li key={f.id}>
                <Tag.Root size="lg" colorPalette="blue" variant="subtle">
                  <Tag.Label>{f.name}</Tag.Label>
                  <Tag.EndElement>
                    <Tag.CloseTrigger onClick={() => removeSkill(index)} aria-label={`Remove ${f.name}`} />
                  </Tag.EndElement>
                </Tag.Root>
              </li>
            ))}
          </ul>
          <Field.ErrorText role="alert">{skillsError}</Field.ErrorText>
        </Field.Root>
      </Fieldset.Content>
    </Fieldset.Root>
  );
};

export default PreferencesStep;
