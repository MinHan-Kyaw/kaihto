import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import CardPartsMenu from '../../components/CardPartsMenu';
import ClassTabs from '../../components/ClassTabs';
import CollapsibleSection from '../../components/CollapsibleSection';
import WordCard from '../../components/WordCard';
import { consonants, finalSounds, meaningChapters, meanings, toneById, vowels } from '../../data';
import { assetUrl } from '../../helpers/assetUrl';
import { getPronunciation } from '../../helpers/language';
import { findWordTones } from '../../helpers/syllables';
import { useTranslation } from '../../i18n';
import { playAudio, stopAudio } from '../../services/audio';
import type { MeaningWord } from '../../types/learning';

type MeaningsTabId = 'pictures' | 'text';

const TAB_PATHS: Record<MeaningsTabId, string> = { pictures: '/meanings', text: '/meanings/text' };

// Labels are translation keys.
const TABS: { id: MeaningsTabId; label: string }[] = [
  { id: 'pictures', label: 'meanings.pictures' },
  { id: 'text', label: 'meanings.text' },
];

const TAB_COUNTS: Record<MeaningsTabId, number> = { pictures: meanings.length, text: meanings.length };

const CARD_PARTS = [
  { id: 'thai', label: 'cards.thai' },
  { id: 'tone', label: 'cards.tone' },
  { id: 'meaning', label: 'cards.meaning' },
  { id: 'pronunciation', label: 'cards.pronunciation' },
] as const;

type CardPart = (typeof CARD_PARTS)[number]['id'];

// Each syllable's tone, from its consonant's class, its vowel's length and its final, or its tone mark.
const getWordTones = ({ syllables }: MeaningWord) =>
  findWordTones(syllables, { consonants, vowels, finalSounds }).flatMap((tone, index) => {
    const syllable = syllables[index];

    return tone && syllable ? [{ syllable, tone: toneById[tone] }] : [];
  });

const WORD_TONES = new Map(meanings.map((word) => [word.id, getWordTones(word)]));

// A titled section's id, e.g. chapter 5's "Gp 2 + Vowels + Tone Mark" → "meanings-chapter-5-gp-2-vowels-tone-mark".
const getSectionId = (chapter: number, title: string) =>
  `meanings-chapter-${chapter}-${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;

// Each chapter's first titled section starts open, e.g. chapter 5's group 1.
const FIRST_SECTION_IDS = meaningChapters.flatMap(({ chapter, sections }) => {
  const title = sections.find((section) => section.title)?.title;

  return title ? [getSectionId(chapter, title)] : [];
});

// Adds the key if it is missing, removes it if it is there.
const toggle = <T,>(current: ReadonlySet<T>, key: T): ReadonlySet<T> => {
  const next = new Set(current);

  if (!next.delete(key)) {
    next.add(key);
  }
  return next;
};

const handlePlayAudio = (word: MeaningWord) => {
  void playAudio(assetUrl(word.audio));
};

interface MeaningsProps {
  showText?: boolean;
}

const Meanings = ({ showText = false }: MeaningsProps) => {
  const { lang, t } = useTranslation();
  const navigate = useNavigate();
  const selectedTabId: MeaningsTabId = showText ? 'text' : 'pictures';
  // The option appears only when some word has a pronunciation in the page's language.
  const hasPronunciation = meanings.some((word) => getPronunciation(word, lang));
  const [shownParts, setShownParts] = useState<Record<CardPart, boolean>>({
    thai: true,
    tone: true,
    meaning: true,
    pronunciation: true,
  });

  // Only the first chapter starts open; the others are a tap away. Shared by both tabs, reset on refresh.
  const [openChapters, setOpenChapters] = useState<ReadonlySet<number>>(
    () => new Set(meaningChapters.slice(0, 1).map(({ chapter }) => chapter))
  );

  // Inside a chapter, its first group starts open and the others closed, kept like the chapters.
  const [openSections, setOpenSections] = useState<ReadonlySet<string>>(() => new Set(FIRST_SECTION_IDS));

  useEffect(() => () => stopAudio(), []);

  const handleToggleChapter = (chapter: number) => {
    setOpenChapters((current) => toggle(current, chapter));
  };

  const handleToggleSection = (sectionId: string) => {
    setOpenSections((current) => toggle(current, sectionId));
  };

  const handleShownPartChange = (part: CardPart, checked: boolean) => {
    setShownParts((current) => ({ ...current, [part]: checked }));
  };

  // The words as picture cards, or as compact text cards on the Text tab.
  const renderWords = (words: MeaningWord[]) =>
    showText ? (
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2" role="list">
        {words.map((word) => (
          <li key={word.id}>
            <WordCard
              word={word}
              size="compact"
              showPicture={false}
              showThai={shownParts.thai}
              showMeaning={shownParts.meaning}
              showPronunciation={shownParts.pronunciation}
              tones={shownParts.tone ? WORD_TONES.get(word.id) : undefined}
            />
          </li>
        ))}
      </ul>
    ) : (
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,8.5rem),1fr))] gap-3 xs:gap-4 md:grid-cols-5" role="list">
        {words.map((word) => (
          <li key={word.id}>
            <WordCard word={word} onPlayAudio={handlePlayAudio} />
          </li>
        ))}
      </ul>
    );

  const handleSelectTab = (tabId: MeaningsTabId) => {
    if (tabId === selectedTabId) {
      return;
    }
    void navigate(TAB_PATHS[tabId], { replace: true });
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <h1 className="sr-only">{t('meanings.title')}</h1>

      <div className="sticky top-header z-5 -mx-4 -mt-2 flex items-center gap-1 bg-surface px-4 py-2">
        <div className="min-w-0 flex-1">
          <ClassTabs
            items={TABS.map(({ id, label }) => ({ id, label: t(label) }))}
            counts={TAB_COUNTS}
            selectedId={selectedTabId}
            label={t('meanings.tabs')}
            countLabel={t('meanings.count')}
            onSelect={handleSelectTab}
          />
        </div>
        {showText && (
          <CardPartsMenu
            options={CARD_PARTS.filter(({ id }) => id !== 'pronunciation' || hasPronunciation).map(({ id, label }) => ({
              id,
              label: t(label),
              checked: shownParts[id],
            }))}
            onChange={handleShownPartChange}
          />
        )}
      </div>

      <div className="mt-4 space-y-4">
        {meaningChapters.map(({ chapter, sections }) => (
          <CollapsibleSection
            key={chapter}
            id={`meanings-chapter-${chapter}`}
            title={t('meanings.chapter', { number: chapter })}
            count={sections.reduce((count, { words }) => count + words.length, 0)}
            countLabel={t('meanings.count')}
            open={openChapters.has(chapter)}
            onToggle={() => handleToggleChapter(chapter)}
          >
            {sections.map(({ title, words }) => {
              if (!title) {
                return <div key={chapter}>{renderWords(words)}</div>;
              }
              const sectionId = getSectionId(chapter, title);

              // One page of the source, e.g. chapter 5's words for one consonant group, with its own dropdown, indented
              // under the chapter by a line from its arrow.
              return (
                <div key={sectionId} className="ml-2.5 border-l-2 border-line pb-1 pl-3">
                  <CollapsibleSection
                    id={sectionId}
                    title={title}
                    titleLang="en"
                    level={3}
                    count={words.length}
                    countLabel={t('meanings.count')}
                    open={openSections.has(sectionId)}
                    onToggle={() => handleToggleSection(sectionId)}
                  >
                    {renderWords(words)}
                  </CollapsibleSection>
                </div>
              );
            })}
          </CollapsibleSection>
        ))}
      </div>
    </>
  );
};

export default Meanings;
