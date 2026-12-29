import { classNames } from '../../helpers/classNames';
import { useTranslation } from '../../i18n';
import type { VowelForm } from '../../types/learning';

interface FormTagProps {
  form: VowelForm;
}

const FORM_TAG_CLASS_NAMES: Record<VowelForm, string> = {
  change: 'bg-brand-light',
  loss: 'border-2 border-brand-border',
};

// The owner's ပုံပြောင်း / ပုံပျက် tag: the vowel's form changes, or drops out wholly or partly, before a final.
const FormTag = ({ form }: FormTagProps) => {
  const { t } = useTranslation();

  return (
    <span
      className={classNames('rounded-full px-2.5 py-0.5 text-sm font-bold text-brand', FORM_TAG_CLASS_NAMES[form])}
      data-form={form}
    >
      {t(`finalExamplesPage.form.${form}`)}
    </span>
  );
};

export default FormTag;
