import { Fragment, useId } from 'react';

import { useTranslation } from '../../i18n';
import type { AnswerMode } from '../../types/learning';
import DotsMenu from '../DotsMenu';
import QuestionCountStepper from '../QuestionCountStepper';
import type { QuestionCount } from '../QuestionCountStepper';

export interface QuestionTypeOption {
  mode: AnswerMode;
  label: string;
  checked: boolean;
  unavailable?: boolean;
}

interface PracticeSettingsProps {
  questionCount: QuestionCount;
  onQuestionCountChange: (count: number) => void;
  questionTypes?: QuestionTypeOption[];
  onQuestionTypeChange: (mode: AnswerMode, checked: boolean) => void;
}

const QuestionTypeCheckboxes = ({
  options,
  onChange,
}: {
  options: QuestionTypeOption[];
  onChange: (mode: AnswerMode, checked: boolean) => void;
}) => {
  const { t } = useTranslation();
  const idPrefix = useId();

  return (
    <fieldset className="mt-1 border-t-2 border-line pt-1">
      <legend className="sr-only">{t('practice.settings.types')}</legend>
      {options.map(({ mode, label, checked, unavailable = false }) => (
        <Fragment key={mode}>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-bold text-ink has-disabled:cursor-not-allowed has-disabled:opacity-50">
            <input
              type="checkbox"
              className="size-4 cursor-[inherit] accent-brand"
              checked={checked && !unavailable}
              disabled={unavailable}
              aria-describedby={unavailable ? `${idPrefix}-${mode}-unavailable` : undefined}
              onChange={(event) => onChange(mode, event.target.checked)}
            />
            {label}
          </label>
          {unavailable && (
            <span id={`${idPrefix}-${mode}-unavailable`} className="sr-only">
              {t('practice.settings.unavailable')}
            </span>
          )}
        </Fragment>
      ))}
    </fieldset>
  );
};

const PracticeSettings = ({
  questionCount,
  onQuestionCountChange,
  questionTypes,
  onQuestionTypeChange,
}: PracticeSettingsProps) => {
  const { t } = useTranslation();

  return (
    <DotsMenu label={t('practice.settings.label')}>
      <QuestionCountStepper {...questionCount} onChange={onQuestionCountChange} />
      {questionTypes && <QuestionTypeCheckboxes options={questionTypes} onChange={onQuestionTypeChange} />}
    </DotsMenu>
  );
};

export default PracticeSettings;
