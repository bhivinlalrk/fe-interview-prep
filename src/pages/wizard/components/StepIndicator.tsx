import { STEPS } from 'pages/wizard/constants';

interface StepIndicatorProps {
  current: number;
}

const StepIndicator = ({ current }: StepIndicatorProps) => (
  <nav aria-label="Registration progress" className="steps">
    <p className="steps__label">{`Step ${current + 1} of ${STEPS.length}`}</p>
    <div
      className="steps__bar"
      role="progressbar"
      aria-label="Registration progress"
      aria-valuemin={1}
      aria-valuemax={STEPS.length}
      aria-valuenow={current + 1}
    >
      <div className="steps__fill" style={{ width: `${((current + 1) / STEPS.length) * 100}%` }} />
    </div>
    <ol className="steps__list">
      {STEPS.map((label, i) => {
        let state = 'upcoming';
        if (i < current) state = 'done';
        else if (i === current) state = 'current';
        return (
          <li key={label} className={`steps__item steps__item--${state}`} aria-current={i === current ? 'step' : undefined}>
            {label}
          </li>
        );
      })}
    </ol>
  </nav>
);

export default StepIndicator;
