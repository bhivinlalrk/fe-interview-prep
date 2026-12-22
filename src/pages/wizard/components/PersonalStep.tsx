import TextField from 'pages/wizard/components/TextField';

const PersonalStep = () => (
  <fieldset className="wizard__step">
    <legend>Personal info</legend>
    <TextField name="name" label="Full name" autoComplete="name" />
    <TextField name="email" label="Email" type="email" autoComplete="email" />
    <TextField name="phone" label="Phone" type="tel" autoComplete="tel" />
  </fieldset>
);

export default PersonalStep;
