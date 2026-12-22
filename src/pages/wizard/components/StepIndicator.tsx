import { Progress, Text } from '@chakra-ui/react';
import { STEPS } from 'pages/wizard/constants';

interface StepIndicatorProps {
  current: number;
}

const stepClass = (i: number, current: number) => {
  if (i < current) return 'text-gray-700';
  if (i === current) return 'font-semibold text-blue-700';
  return 'text-gray-400';
};

const StepIndicator = ({ current }: StepIndicatorProps) => (
  <nav aria-label="Registration progress" className="mb-5 space-y-2">
    <Text textStyle="sm" color="fg.muted">{`Step ${current + 1} of ${STEPS.length}`}</Text>
    <Progress.Root value={current + 1} min={0} max={STEPS.length} size="sm" colorPalette="blue" aria-label="Registration progress">
      <Progress.Track>
        <Progress.Range />
      </Progress.Track>
    </Progress.Root>
    <ol className="flex justify-between text-sm">
      {STEPS.map((label, i) => (
        <li key={label} className={stepClass(i, current)} aria-current={i === current ? 'step' : undefined}>
          {label}
        </li>
      ))}
    </ol>
  </nav>
);

export default StepIndicator;
