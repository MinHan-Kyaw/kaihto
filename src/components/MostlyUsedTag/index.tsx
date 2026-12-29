import { useTranslation } from '../../i18n';

const MostlyUsedTag = () => {
  const { t } = useTranslation();

  return <span className="rounded-full bg-brand px-2.5 py-0.5 text-sm font-bold text-on-fill">{t('finalsPage.mostlyUsed')}</span>;
};

export default MostlyUsedTag;
