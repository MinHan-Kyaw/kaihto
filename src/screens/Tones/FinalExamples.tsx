import FormTag from '../../components/FormTag';
import MixedText from '../../components/MixedText';
import ResultWord from '../../components/ResultWord';
import { finalExamples, vowels } from '../../data';
import { classNames } from '../../helpers/classNames';
import { getContentText, getPronunciation } from '../../helpers/language';
import { combineVowel, getVowelLabel } from '../../helpers/vowels';
import { useTranslation } from '../../i18n';
import type { FinalExample, FinalExampleMark, FinalExampleVowel, Vowel } from '../../types/learning';

// Every example puts the vowel on ก, as the owner's table does ("กะ + น = กัน").
const EXAMPLE_CONSONANT = 'ก';

const VOWEL_BY_ID = Object.fromEntries(vowels.map((vowel) => [vowel.id, vowel])) as Record<string, Vowel>;
const MARK_BY_CHARACTER = Object.fromEntries(finalExamples.marks.map((mark) => [mark.mark, mark])) as Record<
  string,
  FinalExampleMark
>;

const ExampleRow = ({
  start,
  final,
  result,
  sound,
  starred,
  unused,
  form,
  mark: markCharacter,
}: FinalExample & { start: string }) => {
  const { lang, t } = useTranslation();
  const contentText = getContentText(lang);
  const mark = markCharacter ? MARK_BY_CHARACTER[markCharacter] : undefined;

  return (
    <li
      className={classNames('col-span-4 grid grid-cols-subgrid items-baseline', mark ? 'pt-8 pb-0.5' : 'py-0.5')}
      data-unused={unused || undefined}
    >
      <span className="font-thai text-lg" lang="th">
        {start} + {final}
      </span>{' '}
      <span className="text-ink-muted">=</span>{' '}
      <span className="whitespace-nowrap">
        <span className={classNames('font-thai text-xl font-medium', unused ? 'text-ink-muted' : 'text-brand')} lang="th">
          <ResultWord result={result} mark={mark} />
        </span>
        {starred && <span className="font-bold text-ink-muted">*</span>}
      </span>{' '}
      <span className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-bold text-ink-muted" lang="th-Latn">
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
        {form && (
          <>
            {' '}
            <FormTag form={form} />
          </>
        )}
        {mark && (
          <>
            {' '}
            <span className="sr-only">
              <span lang="th">{mark.thaiName}</span>{' '}
              <span lang={contentText.pronunciationLang}>{getPronunciation(mark, lang)}</span>
            </span>
          </>
        )}
      </span>
    </li>
  );
};

const VowelCard = ({ vowel: vowelId, examples, note, noteEn, form }: FinalExampleVowel) => {
  const { lang } = useTranslation();
  const contentText = getContentText(lang);
  const vowel = VOWEL_BY_ID[vowelId] as Vowel;
  const start = combineVowel(EXAMPLE_CONSONANT, vowel);
  const titleId = `final-examples-${vowel.sound}`;
  const noteText = lang === 'en' ? noteEn : note;

  return (
    <li className="rounded-2xl border-2 border-line px-3 py-3 shadow-edge">
      {/* The owner names each vowel as the Vowels page does: Burmese with its sound, or the sound alone in English. */}
      <h3 id={titleId} className="flex flex-wrap items-baseline gap-x-2 text-xl font-extrabold">
        <span className="font-thai text-3xl leading-tight font-medium text-brand" lang="th">
          {getVowelLabel(vowel)}
        </span>{' '}
        {lang === 'my' ? (
          <span>
            <span className="font-burmese" lang="my">
              {vowel.pronunciation}
            </span>{' '}
            <span lang="th-Latn">({vowel.sound})</span>
          </span>
        ) : (
          <span lang="th-Latn">{vowel.sound}</span>
        )}
        {form && (
          <>
            {' '}
            <FormTag form={form} />
          </>
        )}
      </h3>
      <ul className="mt-2 grid grid-cols-[auto_auto_auto_1fr] gap-x-2" role="list" aria-labelledby={titleId}>
        {examples.map((example) => (
          <ExampleRow key={example.final} start={start} {...example} />
        ))}
      </ul>
      {noteText && (
        <p className={classNames('mt-2 text-sm font-bold text-ink-muted', contentText.font)} lang={contentText.lang}>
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
      {/* The owner's subtitle sits beside the title, as in their table's heading; it wraps under it on narrow screens. */}
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h2 id="final-examples-title" className="text-[1.375rem] font-extrabold">
          {t('finalExamplesPage.title')}
        </h2>{' '}
        <p className="text-ink-muted">{t('finalExamplesPage.intro')}</p>
      </div>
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
