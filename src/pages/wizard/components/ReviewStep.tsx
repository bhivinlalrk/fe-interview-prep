import { useFormContext } from 'react-hook-form';
import { COUNTRIES, PLANS } from 'pages/wizard/constants';
import type { WizardValues } from 'pages/wizard/validate';

interface ReviewStepProps {
  onEdit: (step: number) => void;
}

interface ReviewSection {
  title: string;
  step: number;
  rows: [label: string, value: string][];
}

const ReviewStep = ({ onEdit }: ReviewStepProps) => {
  const { getValues } = useFormContext<WizardValues>();
  const v = getValues();

  const sections: ReviewSection[] = [
    {
      title: 'Personal info',
      step: 0,
      rows: [['Name', v.name], ['Email', v.email], ['Phone', v.phone]]
    },
    {
      title: 'Address',
      step: 1,
      rows: [
        ['Country', COUNTRIES.find((c) => c.code === v.country)?.name ?? v.country],
        ['City', v.city],
        ['Postal code', v.postalCode]
      ]
    },
    {
      title: 'Preferences',
      step: 2,
      rows: [
        ['Plan', PLANS.find((p) => p.value === v.plan)?.label ?? v.plan],
        ['Skills', v.skills.map((s) => s.name).join(', ')]
      ]
    }
  ];

  return (
    <div className="wizard__step review">
      <h2>Review</h2>
      {sections.map((section) => (
        <section key={section.title} className="review__section" aria-label={section.title}>
          <header>
            <h3>{section.title}</h3>
            <button type="button" onClick={() => onEdit(section.step)} aria-label={`Edit ${section.title}`}>Edit</button>
          </header>
          <dl>
            {section.rows.map(([label, value]) => (
              <div key={label} className="review__row">
                <dt>{label}</dt>
                <dd>{value || '—'}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
};

export default ReviewStep;
