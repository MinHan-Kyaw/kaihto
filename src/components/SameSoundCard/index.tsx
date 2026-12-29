import { useTranslation } from '../../i18n';
import type { FinalSound, SameSoundGroup } from '../../types/learning';
import FinalName from '../FinalName';

interface SameSoundCardProps {
  group: SameSoundGroup;
  finalSound: FinalSound; // the group's final, for its name and sound
}

const SameSoundCard = ({ group: { final, thaiName, letters }, finalSound }: SameSoundCardProps) => {
  const { t } = useTranslation();

  return (
    <li className="flex flex-col gap-2 rounded-2xl border-2 border-line px-3 py-3 shadow-edge">
      <span className="flex items-center gap-3">
        <span
          className="grid size-14 shrink-0 place-items-center rounded-full bg-brand pt-1.5 font-thai text-[2.25rem] leading-none text-on-fill"
          lang="th"
          aria-hidden="true"
        >
          {final}
        </span>
        <span className="flex flex-col">
          <span className="font-thai text-lg font-medium" lang="th">
            {thaiName}
          </span>{' '}
          <span className="flex flex-wrap items-baseline gap-x-2">
            <FinalName sound={finalSound.sound} pronunciation={finalSound.pronunciation} />
          </span>
        </span>
      </span>{' '}
      <ul
        className="flex flex-wrap gap-1.5"
        role="list"
        aria-label={t('finalsPage.soundsLike', { name: thaiName, letter: final })}
      >
        {letters.map((letter) => (
          <li
            key={letter}
            className="grid size-11 place-items-center rounded-xl bg-brand-light pt-1 font-thai text-2xl leading-none"
            lang="th"
          >
            {letter}
          </li>
        ))}
      </ul>
    </li>
  );
};

export default SameSoundCard;
