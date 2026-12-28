import { finalExamples, vowels } from '../../data';
import { classNames } from '../../helpers/classNames';
import { getContentText, getPronunciation } from '../../helpers/language';
import { combineVowel, getVowelLabel } from '../../helpers/vowels';
import { useTranslation } from '../../i18n';
import type { FinalExample, FinalExampleMark, FinalExampleVowel, Vowel, VowelForm } from '../../types/learning';

// Every example puts the vowel on ก, as the owner's table does ("กะ + น = กัน").
const EXAMPLE_CONSONANT = 'ก';

const THAI_RUN = /([\u0E00-\u0E7F]+)/;

const VOWEL_BY_ID = Object.fromEntries(vowels.map((vowel) => [vowel.id, vowel])) as Record<string, Vowel>;
const MARK_BY_CHARACTER = Object.fromEntries(finalExamples.marks.map((mark) => [mark.mark, mark])) as Record<
  string,
  FinalExampleMark
>;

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

const FORM_TAG_CLASS_NAMES: Record<VowelForm, string> = {
  change: 'bg-brand-light',
  loss: 'border-2 border-brand-border',
};

// The owner's ပုံပြောင်း / ပုံပျက် tag: the vowel's form changes, or drops out wholly or partly, before a final.
const FormTag = ({ form }: { form: VowelForm }) => {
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

// An arrow from the mark's name down to the mark, as the owner asked (ั in กัน is မိုက်ဟန်အားကတ်).
const MarkPointer = ({ mark }: { mark: FinalExampleMark }) => {
  const { lang } = useTranslation();
  const contentText = getContentText(lang);

  return (
    <span className="absolute bottom-[80%] left-1/2 flex items-start whitespace-nowrap text-brand" aria-hidden="true">
      <svg className="-ml-1.5 h-6 w-4 shrink-0" viewBox="0 0 16 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M15 3 C 8 3, 6 8, 6 21" strokeLinecap="round" />
        <path d="M2.5 16.5 L 6 22 L 9.5 16.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="-mt-2.5 flex items-center gap-1 text-sm font-bold">
        <span className={contentText.font} lang={contentText.pronunciationLang}>
          {getPronunciation(mark, lang)}
        </span>{' '}
        {/* The mark itself, large, as the owner asked. It sits on a no-break space, which leaves it high above the line,
            so it is moved down to sit between the brackets. */}
        <span className="flex items-center">
          (
          <span
            className="mr-2 ml-0.5 inline-block w-[0.65em] translate-y-[0.55em] text-right font-thai text-xl leading-none"
            lang="th"
          >
            {`\u00A0${mark.mark}`}
          </span>
          )
        </span>
      </span>
    </span>
  );
};

// The result, with the consonant that carries a named mark in its own span so the arrow can point at it.
const ResultWord = ({ result, mark }: { result: string; mark?: FinalExampleMark }) => {
  const index = mark ? result.indexOf(mark.mark) : -1;

  if (!mark || index < 1) {
    return result;
  }

  return (
    <>
      {result.slice(0, index - 1)}
      <span className="relative">
        {result.slice(index - 1, index + 1)}
        <MarkPointer mark={mark} />
      </span>
      {result.slice(index + 1)}
    </>
  );
};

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
