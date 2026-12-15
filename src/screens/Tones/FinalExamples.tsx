import { finalExamples, vowels } from '../../data';
import { getContentText } from '../../helpers/language';
import { combineVowel, getVowelLabel } from '../../helpers/vowels';
import { useTranslation } from '../../i18n';
import type { FinalExample, FinalExampleVowel, Vowel } from '../../types/learning';

// Every example puts the vowel on ก, as the owner's table does ("กะ + น = กัน").
const EXAMPLE_CONSONANT = 'ก';

const THAI_RUN = /([฀-๿]+)/;

const vowelById = Object.fromEntries(vowels.map((vowel) => [vowel.id, vowel])) as Record<string, Vowel>;

// The owner's note mixes Burmese or English with Thai; each Thai run gets lang="th" and the Thai font.
const MixedText = ({ text }: { text: string }) => {
  let offset = 0;

  return text.split(THAI_RUN).map((part) => {
    const key = `${offset}-${part}`;
    offset += part.length;

    return THAI_RUN.test(part) ? (
      <span key={key} className="font-thai font-medium" lang="th">
        {part}
      </span>
    ) : (
      part
    );
  });
};

const ExampleRow = ({ start, final, result, sound, starred, unused }: FinalExample & { start: string }) => {
  const { t } = useTranslation();

  return (
    <li className="col-span-4 grid grid-cols-subgrid items-baseline py-0.5" data-unused={unused || undefined}>
      <span className="font-thai text-lg" lang="th">
        {start} + {final}
      </span>{' '}
      <span className="text-ink-muted">=</span>{' '}
      <span className="whitespace-nowrap">
        <span className={`font-thai text-xl font-medium ${unused ? 'text-ink-muted' : 'text-brand'}`} lang="th">
          {result}
        </span>
        {starred && <span className="font-bold text-ink-muted">*</span>}
      </span>{' '}
      <span className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-bold text-ink-muted" lang="en">
          {sound}
        </span>
        {unused && (
          <>
            {' '}
            <span className="rounded-full border-2 border-line px-2 text-sm font-bold text-ink-muted">
              {t('finalExamplesPage.unused')}
            </span>
          </>
        )}
      </span>
    </li>
  );
};

const VowelCard = ({ vowel: vowelId, examples, note, noteEn }: FinalExampleVowel) => {
  const { lang } = useTranslation();
  const contentText = getContentText(lang);
  const vowel = vowelById[vowelId] as Vowel;
  const start = combineVowel(EXAMPLE_CONSONANT, vowel);
  const titleId = `final-examples-${vowel.sound}`;
  const noteText = lang === 'en' ? noteEn : note;

  return (
    <li className="rounded-2xl border-2 border-line px-3 py-3 shadow-edge">
      {/* The owner names each vowel as the Vowels page does: Burmese with its sound, or the sound alone in English. */}
      <h3 id={titleId} className="flex flex-wrap items-baseline gap-x-2 text-lg font-extrabold">
        <span className="font-thai text-2xl font-medium text-brand" lang="th">
          {getVowelLabel(vowel)}
        </span>{' '}
        {lang === 'my' ? (
          <span>
            <span className="font-burmese" lang="my">
              {vowel.pronunciation}
            </span>{' '}
            <span lang="en">({vowel.sound})</span>
          </span>
        ) : (
          <span lang="en">{vowel.sound}</span>
        )}
      </h3>
      <ul className="mt-2 grid grid-cols-[auto_auto_auto_1fr] gap-x-2" role="list" aria-labelledby={titleId}>
        {examples.map((example) => (
          <ExampleRow key={example.final} start={start} {...example} />
        ))}
      </ul>
      {noteText && (
        <p className={`mt-2 text-sm font-bold text-ink-muted ${contentText.font}`} lang={contentText.lang}>
          <MixedText text={noteText} />
        </p>
      )}
    </li>
  );
};

const FinalExamples = () => {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="final-examples-title">
      <h2 id="final-examples-title" className="text-[1.375rem] font-extrabold">
        {t('finalExamplesPage.title')}
      </h2>
      <p className="mt-1 text-ink-muted">{t('finalExamplesPage.intro')}</p>
      {/* Short and long vowels side by side, as the owner's table pairs them; one column on phones. */}
      <ul className="mt-4 grid gap-2 md:grid-cols-2" role="list" aria-labelledby="final-examples-title">
        {finalExamples.vowels.map((item) => (
          <VowelCard key={item.vowel} {...item} />
        ))}
      </ul>
    </section>
  );
};

export default FinalExamples;
