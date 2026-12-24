import type { Consonant, ConsonantClassId, FinalSounds, SyllableType, ToneId, Vowel } from '../types/learning';

import { getMarkedTone, getUnmarkedTone } from './tones';
import { getSyllable, isCombinable } from './vowels';

// The learning data the tone of a syllable follows from.
export interface SyllableRules {
  consonants: readonly Consonant[];
  vowels: readonly Vowel[];
  finalSounds: Pick<FinalSounds, 'finals' | 'sameSound'>;
}

interface Spelling {
  consonantClass: ConsonantClassId;
  vowel: Vowel;
  finalType?: SyllableType; // none in an open syllable
}

const PLACEHOLDER = '-';

// ่ ้ ๊ ๋
const TONE_MARKS = /[\u0E48-\u0E4B]/g;

// Two consonants said together at the start of a syllable, e.g. กล in เกลียด; the first gives the class.
const CLUSTERS = ['กร', 'กล', 'กว', 'ขร', 'ขล', 'ขว', 'คร', 'คล', 'คว', 'ตร', 'ปร', 'ปล', 'ผล', 'พร', 'พล'];

// Low class consonants with no high class partner, which take the class of a consonant that leads them (อักษรนำ).
const LED_CONSONANT = /^[เแโใไ]?[งญณนมยรลวฬ]/;

// How a vowel is written before a final consonant, where that differs from its open form.
const CLOSED_FORMS: Record<string, string> = {
  '-ะ': '-ั',
  'เ-ะ': 'เ-็',
  'แ-ะ': 'แ-็',
  'โ-ะ': '-',
  '-ือ': '-ื',
  '-ัว': '-ว',
  'เ-อ': 'เ-ิ',
};

// Vowels that already end in a final sound or are not written with one.
const OPEN_ONLY = ['เ-าะ', 'เ-อะ', 'เ-ียะ', 'เ-ือะ', '-ัวะ', '-ำ', 'ใ-', 'ไ-', 'เ-า'];

const getClosedForm = (vowel: Vowel, final: string): string | undefined => {
  // Before ย, เ-อ drops its อ (เลย), so เ- is never written with that final.
  if (final === 'ย' && (vowel.id === 'เ-อ' || vowel.id === 'เ-')) {
    return vowel.id === 'เ-อ' ? 'เ-' : undefined;
  }
  return OPEN_ONLY.includes(vowel.id) ? undefined : (CLOSED_FORMS[vowel.id] ?? vowel.id);
};

const getFinalType = (letter: string, { finals, sameSound }: SyllableRules['finalSounds']): SyllableType | undefined => {
  const final = sameSound.find(({ letters }) => letters.includes(letter))?.final ?? letter;

  return finals.find((item) => item.letter === final)?.type;
};

// The consonant class, vowel and final that spell a syllable without tone marks. An open reading comes before one with a
// final (ตัว is ต + -ัว), and a single consonant before a cluster (ขวด is ข + -ัว + ด).
const findSpelling = (syllable: string, { consonants, vowels, finalSounds }: SyllableRules): Spelling | undefined => {
  const getClass = (character: string) => consonants.find((consonant) => consonant.character === character)?.class;
  const initials = [...consonants.map(({ character }) => character), ...CLUSTERS];
  const combinable = vowels.filter(isCombinable);
  const final = syllable.slice(-1);
  const finalType = getFinalType(final, finalSounds);

  const findForm = (text: string, getForm: (vowel: Vowel) => string | undefined, type?: SyllableType): Spelling | undefined => {
    for (const initial of initials) {
      const vowel = combinable.find((item) => getForm(item)?.replace(PLACEHOLDER, initial) === text);
      const consonantClass = getClass(initial.charAt(0));

      if (vowel && consonantClass) {
        return { consonantClass, vowel, finalType: type };
      }
    }
    return undefined;
  };

  return (
    findForm(syllable, (vowel) => vowel.id) ??
    (finalType && findForm(syllable.slice(0, -1), (vowel) => getClosedForm(vowel, final), finalType))
  );
};

const findTone = (syllable: string, rules: SyllableRules, leadingClass?: ConsonantClassId): ToneId | undefined => {
  const marks = syllable.match(TONE_MARKS) ?? [];
  const text = syllable.replace(TONE_MARKS, '');
  // A consonant on its own is said with a short -ะ, like the ส of สนุก.
  const spelling = findSpelling(text.length === 1 ? `${text}ะ` : text, rules);

  if (!spelling || marks.length > 1) {
    return undefined;
  }
  const { vowel, finalType } = spelling;
  const consonantClass = leadingClass && LED_CONSONANT.test(text) ? leadingClass : spelling.consonantClass;

  // A mark decides the tone alone, so เล่น, which drops the ็ of its short vowel under the mark, needs no vowel length.
  return marks[0]
    ? getMarkedTone(consonantClass, marks[0])
    : getUnmarkedTone(consonantClass, finalType ?? getSyllable(vowel), vowel.group === 'short' ? 'short' : 'long');
};

// The tone of one syllable, open or with a final consonant, with at most one tone mark: from its mark, or else its
// consonant's class, its vowel's length and its final, e.g. "เขา" → rising, "เก้า" → falling, "ชอบ" → falling. Undefined
// for any other text or a mark the consonant's class doesn't take.
export const findSyllableTone = (syllable: string, rules: SyllableRules): ToneId | undefined => findTone(syllable, rules);

// The tone of each syllable of a word. A high or middle class consonant said on its own gives its class to a following
// ง ญ น ม ย ร ล ว, so the นุก of สนุก (ส|นุก) is low, not high.
export const findWordTones = (syllables: readonly string[], rules: SyllableRules): (ToneId | undefined)[] =>
  syllables.map((syllable, index) => {
    const leading = rules.consonants.find(({ character }) => character === syllables[index - 1])?.class;

    return findTone(syllable, rules, leading === 'low' ? undefined : leading);
  });
