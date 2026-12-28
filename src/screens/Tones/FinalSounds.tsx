import ToneContour from '../../components/ToneContour';
import { finalSounds, toneById } from '../../data';
import { classNames } from '../../helpers/classNames';
import { useTranslation } from '../../i18n';
import type { FinalSound, FinalToneRule, SameSoundGroup, SyllableType } from '../../types/learning';

const { types, finals, sameSound, sameSoundExample, notFinals, toneSections } = finalSounds;

const SYLLABLE_TYPES: SyllableType[] = ['live', 'dead'];

const SECTION_TITLE_CLASS_NAME = 'text-[1.375rem] font-extrabold';
const SUBTITLE_CLASS_NAME = 'flex flex-wrap items-baseline gap-x-2 text-lg font-extrabold';
const CARD_CLASS_NAME = 'rounded-2xl border-2 border-line shadow-edge';

const FINAL_BY_LETTER = Object.fromEntries(finals.map((final) => [final.letter, final])) as Record<string, FinalSound>;

const MostlyUsedTag = () => {
  const { t } = useTranslation();

  return <span className="rounded-full bg-brand px-2.5 py-0.5 text-sm font-bold text-on-fill">{t('finalsPage.mostlyUsed')}</span>;
};

// The Burmese page names the final as the source does, ငေါအသတ်; both pages give its sound.
const FinalName = ({ sound, pronunciation }: Pick<FinalSound, 'sound' | 'pronunciation'>) => {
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

const FinalCard = ({ letter, ...name }: FinalSound) => (
  <li className={classNames('flex flex-col items-center gap-1 px-2 py-3 text-center', CARD_CLASS_NAME)}>
    <span
      className="grid size-16 place-items-center rounded-xl bg-brand-light pt-2 font-thai text-[2.75rem] leading-none text-brand"
      lang="th"
    >
      {letter}
    </span>{' '}
    <FinalName {...name} />
  </li>
);

const SameSoundCard = ({ final, thaiName, letters }: SameSoundGroup) => {
  const { t } = useTranslation();

  return (
    <li className={classNames('flex flex-col gap-2 px-3 py-3', CARD_CLASS_NAME)}>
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
            <FinalName {...(FINAL_BY_LETTER[final] as FinalSound)} />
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

const RuleLine = ({ groups, vowel, final, tone, burmese }: FinalToneRule) => {
  const { lang, t } = useTranslation();

  return (
    <li className="flex flex-wrap items-center gap-x-2 font-bold" data-tone={tone}>
      {t('finalsPage.rule', {
        groups: groups.join('/'),
        vowel: t(`finalsPage.vowel.${vowel}`),
        final: t(`finalsPage.final.${final}`),
        tone: t(`tones.${tone}.name`),
      })}
      {/* The owner's hint at how Burmese writes the tone (း, ့), which only helps Burmese readers. */}
      {burmese && lang === 'my' && (
        <>
          {' '}
          <span className="font-burmese" lang="my">
            ( {burmese} )
          </span>
        </>
      )}
      <ToneContour pitch={toneById[tone].pitch} size="small" />
    </li>
  );
};

const FinalSounds = () => {
  const { t } = useTranslation();
  // The source lists the extra live finals (แม่กน) first, then the dead ones.
  const [extraLive, ...extraDead] = sameSound as [SameSoundGroup, ...SameSoundGroup[]];

  return (
    <>
      <section aria-labelledby="finals-title">
        <h2 id="finals-title" className={SECTION_TITLE_CLASS_NAME}>
          {t('finalsPage.title')}
        </h2>
        <p className="mt-1 text-ink-muted">{t('finalsPage.intro')}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-[5fr_3fr]">
          {SYLLABLE_TYPES.map((type) => (
            <div key={type}>
              <h3 id={`finals-${type}`} className={SUBTITLE_CLASS_NAME}>
                {t(`finalsPage.${type}`)}{' '}
                <span className="font-thai font-medium text-ink-muted" lang="th">
                  {types[type].thaiName}
                </span>
                {types[type].mostlyUsed && (
                  <>
                    {' '}
                    <MostlyUsedTag />
                  </>
                )}
              </h3>
              <ul
                className={classNames('mt-2 grid gap-2', type === 'live' ? 'grid-cols-3 xs:grid-cols-5' : 'grid-cols-3')}
                role="list"
                aria-labelledby={`finals-${type}`}
              >
                {finals
                  .filter((final) => final.type === type)
                  .map((final) => (
                    <FinalCard key={final.letter} {...final} />
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="same-sound-title">
        <h2 id="same-sound-title" className={SECTION_TITLE_CLASS_NAME}>
          {t('finalsPage.sameSound')}
        </h2>
        <p className="mt-1 text-ink-muted">{t('finalsPage.sameSoundIntro')}</p>

        <h3 className={classNames('mt-4', SUBTITLE_CLASS_NAME)}>
          {t('finalsPage.extraLive')} {extraLive.mostlyUsed && <MostlyUsedTag />}
        </h3>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          <ul className="grid" role="list" aria-label={t('finalsPage.extraLive')}>
            <SameSoundCard {...extraLive} />
          </ul>
          {/* The owner's example: กิ ending in น or ร says "kin" either way. */}
          <div className={classNames('flex flex-col justify-center gap-1 px-3 py-3', CARD_CLASS_NAME)}>
            {sameSoundExample.finals.map((final) => (
              <p key={final} className="flex items-center gap-2 text-lg">
                <span className="font-thai font-medium" lang="th">
                  {sameSoundExample.start} + {final}
                </span>
                <span aria-hidden="true">→</span>
                <span className="font-bold" lang="th-Latn">
                  {sameSoundExample.sound}
                </span>
              </p>
            ))}
            <p className="font-bold text-brand">{t('finalsPage.example')}</p>
          </div>
        </div>

        <h3 className={classNames('mt-6', SUBTITLE_CLASS_NAME)}>{t('finalsPage.extraDead')}</h3>
        <ul className="mt-2 grid gap-2 md:grid-cols-3" role="list" aria-label={t('finalsPage.extraDead')}>
          {extraDead.map((group) => (
            <SameSoundCard key={group.final} {...group} />
          ))}
        </ul>

        <h3 className={classNames('mt-6', SUBTITLE_CLASS_NAME)}>{t('finalsPage.notFinals')}</h3>
        <p className="mt-1 text-ink-muted">{t('finalsPage.notFinalsNote')}</p>
        <ul className="mt-2 flex flex-wrap gap-1.5" role="list" aria-label={t('finalsPage.notFinals')}>
          {notFinals.map((letter) => (
            <li
              key={letter}
              className="grid size-11 place-items-center rounded-xl border-2 border-line pt-1 font-thai text-2xl leading-none text-ink-muted"
              lang="th"
            >
              {letter}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="final-rules-title">
        <h2 id="final-rules-title" className={SECTION_TITLE_CLASS_NAME}>
          {t('finalsPage.rules')}
        </h2>
        <p className="mt-1 text-ink-muted">{t('finalsPage.rulesIntro')}</p>
        <div className="mt-4 flex flex-col gap-4">
          {toneSections.map(({ id, rules, toneMarkNote }) => (
            <div key={id} className={classNames('px-3 py-3', CARD_CLASS_NAME)}>
              <ul className="flex flex-col gap-1" role="list" aria-label={t('finalsPage.rules')}>
                {rules.map((rule) => (
                  <RuleLine key={`${rule.groups.join()}-${rule.final}-${rule.vowel}`} {...rule} />
                ))}
              </ul>
              {toneMarkNote && <p className="mt-1 text-sm font-bold text-ink-muted">{t('finalsPage.toneMarkNote')}</p>}
            </div>
          ))}
        </div>
      </section>
    </>
  );
};

export default FinalSounds;
