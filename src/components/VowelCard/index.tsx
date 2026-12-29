import { classNames } from '../../helpers/classNames';
import { getVowelLabel } from '../../helpers/vowels';
import { useTranslation } from '../../i18n';
import type { Vowel } from '../../types/learning';

type CardSize = 'default' | 'large';

interface VowelCardProps {
  vowel: Vowel;
  size?: CardSize;
  showVowel?: boolean;
  showSound?: boolean;
  showPronunciation?: boolean;
}

const SIZE_CLASS_NAMES: Record<CardSize, { card: string; vowel: string; text: string }> = {
  default: { card: 'min-h-18 py-2', vowel: 'text-3xl', text: 'text-sm' },
  large: { card: 'px-1 py-1', vowel: 'text-[2.75rem] leading-normal whitespace-nowrap sm:text-5xl lg:text-6xl', text: 'text-sm' },
};

const VowelCard = ({ vowel, size = 'default', showVowel = true, showSound = true, showPronunciation = true }: VowelCardProps) => {
  const { lang } = useTranslation();
  const sizeClassNames = SIZE_CLASS_NAMES[size];

  return (
    <article
      className={classNames(
        'flex h-full flex-col items-center justify-center rounded-2xl border-2 border-line shadow-edge',
        sizeClassNames.card
      )}
      aria-labelledby={`vowel-${vowel.id}`}
      data-size={size}
    >
      <h3
        id={`vowel-${vowel.id}`}
        className={classNames('font-thai font-medium', sizeClassNames.vowel, !showVowel && 'sr-only')}
        lang="th"
      >
        {getVowelLabel(vowel)}
      </h3>{' '}
      {showSound && (
        <span className={classNames('font-bold text-ink-muted', sizeClassNames.text)} lang="th-Latn">
          {vowel.sound}
        </span>
      )}{' '}
      {/* The pronunciation is Burmese script, so English readers get the English sound only. */}
      {showPronunciation && lang === 'my' && (
        <span className={classNames('font-burmese text-brand', sizeClassNames.text)} lang="my">
          {vowel.pronunciation}
        </span>
      )}
    </article>
  );
};

export default VowelCard;
