import { useFormContext } from 'react-hook-form';
import {
  Button, DataList, Heading, Stack
} from '@chakra-ui/react';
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
    <Stack gap="5">
      <Heading as="h2" size="lg">Review</Heading>
      {sections.map((section) => (
        <section key={section.title} aria-label={section.title} className="border-b border-gray-200 pb-4 last:border-0">
          <div className="mb-2 flex items-center justify-between">
            <Heading as="h3" size="sm">{section.title}</Heading>
            <Button size="xs" variant="ghost" colorPalette="blue" onClick={() => onEdit(section.step)} aria-label={`Edit ${section.title}`}>
              Edit
            </Button>
          </div>
          <DataList.Root orientation="horizontal" size="sm">
            {section.rows.map(([label, value]) => (
              <DataList.Item key={label}>
                <DataList.ItemLabel>{label}</DataList.ItemLabel>
                <DataList.ItemValue>{value || '—'}</DataList.ItemValue>
              </DataList.Item>
            ))}
          </DataList.Root>
        </section>
      ))}
    </Stack>
  );
};

export default ReviewStep;
