import { useId, useState } from 'react';

import { useTranslation } from '../../i18n';

export interface QuestionCount {
  value: number;
  min: number;
  max: number;
}

interface QuestionCountStepperProps extends QuestionCount {
  onChange: (count: number) => void;
}

const STEPPER_BUTTON_CLASS_NAME =
  'relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-line-strong text-base leading-none font-extrabold text-brand after:absolute after:-inset-1.5 hover:bg-brand-light disabled:cursor-not-allowed disabled:text-ink-muted disabled:opacity-50 disabled:hover:bg-transparent';

const QuestionCountStepper = ({ value, min, max, onChange }: QuestionCountStepperProps) => {
  const { t } = useTranslation();
  const labelId = useId();
  const [draft, setDraft] = useState<string | null>(null);

  const change = (count: number) => {
    setDraft(null);
    const clamped = Math.min(max, Math.max(min, count));
    if (clamped !== value) {
      onChange(clamped);
    }
  };

  const commitDraft = () => {
    if (draft === null) {
      return;
    }
    const count = Number.parseInt(draft, 10);
    setDraft(null);
    if (!Number.isNaN(count)) {
      change(count);
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 px-2">
      <span id={labelId} className="text-sm font-bold text-ink">
        {t('practice.settings.questions')}
      </span>
      <div className="flex min-h-11 items-center gap-2" role="group" aria-labelledby={labelId}>
        <button
          type="button"
          className={STEPPER_BUTTON_CLASS_NAME}
          aria-label={t('practice.settings.fewer')}
          disabled={value <= min}
          onClick={() => change(value - 1)}
        >
          −
        </button>
        <input
          className="h-9 w-11 [appearance:textfield] rounded-xl border-2 border-line-strong text-center text-base font-extrabold text-ink focus:border-selected [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          aria-labelledby={labelId}
          value={draft ?? value}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commitDraft}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              commitDraft();
            }
          }}
        />
        <button
          type="button"
          className={STEPPER_BUTTON_CLASS_NAME}
          aria-label={t('practice.settings.more')}
          disabled={value >= max}
          onClick={() => change(value + 1)}
        >
          +
        </button>
      </div>
    </div>
  );
};

export default QuestionCountStepper;
