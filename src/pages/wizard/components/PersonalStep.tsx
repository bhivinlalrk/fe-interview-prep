import { Fieldset } from '@chakra-ui/react';
import TextField from 'pages/wizard/components/TextField';

const PersonalStep = () => (
  <Fieldset.Root>
    <Fieldset.Legend textStyle="lg" fontWeight="semibold">Personal info</Fieldset.Legend>
    <Fieldset.Content>
      <TextField name="name" label="Full name" autoComplete="name" />
      <TextField name="email" label="Email" type="email" autoComplete="email" />
      <TextField name="phone" label="Phone" type="tel" autoComplete="tel" />
    </Fieldset.Content>
  </Fieldset.Root>
);

export default PersonalStep;
