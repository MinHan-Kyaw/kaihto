import { useTranslation } from '../../i18n';

interface FinalNameProps {
  sound: string;
  pronunciation: string;
}

// The Burmese page names the final as the source does, ငေါအသတ်; both pages give its sound.
const FinalName = ({ sound, pronunciation }: FinalNameProps) => {
  const { lang } = useTranslation();

  return (
    <>
      {lang === 'my' && (
        <>
          <span className="font-burmese text-sm font-bold" lang="my">
            {pronunciation}
          </span>{' '}
        </>
      )}
      <span className="font-bold text-ink-muted" lang="th-Latn">
        {sound}
      </span>
    </>
  );
};

export default FinalName;
