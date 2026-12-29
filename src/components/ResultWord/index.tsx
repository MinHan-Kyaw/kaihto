import { getContentText, getPronunciation } from '../../helpers/language';
import { useTranslation } from '../../i18n';
import type { FinalExampleMark } from '../../types/learning';

interface ResultWordProps {
  result: string;
  mark?: FinalExampleMark;
}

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
const ResultWord = ({ result, mark }: ResultWordProps) => {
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

export default ResultWord;
