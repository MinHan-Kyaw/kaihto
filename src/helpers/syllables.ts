import type { Consonant, FinalSounds, ToneId, Vowel } from '../types/learning';

import { getMarkedTone, getUnmarkedTone } from './tones';
import { getSyllable, isCombinable } from './vowels';

interface SyllableRules {
  consonants: readonly Consonant[];
  vowels: readonly Vowel[];
  finalSounds: FinalSounds;
}

// ่ ้ ๊ ๋
const TONE_MARKS = /[\u0E48-\u0E4B]/g;
const CLUSTERS = ['กร', 'กล', 'กว', 'ขร', 'ขล', 'ขว', 'คร', 'คล', 'คว', 'ตร', 'ปร', 'ปล', 'ผล', 'พร', 'พล'];
const LED_CONSONANT = /^[เแโใไ]?[งญณนมยรลวฬ]/;

// Vowels written differently before a final consonant.
const CLOSED_FORMS: Record<string, string> = {
  '-ะ': '-ั',
  'เ-ะ': 'เ-็',
  'แ-ะ': 'แ-็',
  'โ-ะ': '-',
  '-ือ': '-ื',
  '-ัว': '-ว',
  'เ-อ': 'เ-ิ',
};

const findSpelling = (text: string, forms: Record<string, string>, { consonants, vowels }: SyllableRules) =>
  vowels
    .filter(isCombinable)
    .flatMap((vowel) => {
      const [before = '', after = ''] = (forms[vowel.id] ?? vowel.id).split('-');
      const initial =
        text.startsWith(before) && text.endsWith(after) ? text.slice(before.length, text.length - after.length) : '';
      const consonant = consonants.find(({ character }) =>
        CLUSTERS.includes(initial) ? initial.startsWith(character) : initial === character
      );

      return consonant ? [{ initial, consonant, vowel }] : [];
    })
    // ขวด is ข + -ัว + ด, not the cluster ขว + ด.
    .sort((a, b) => a.initial.length - b.initial.length)
    .at(0);

const getFinalType = (letter: string, { finalSounds: { finals, sameSound } }: SyllableRules) => {
  const sound = sameSound.find(({ letters }) => letters.includes(letter))?.final ?? letter;

  return finals.find((final) => final.letter === sound)?.type;
};

// Each syllable's tone from its spelling, or undefined if it can't be read as one syllable.
export const findWordTones = (syllables: readonly string[], rules: SyllableRules): (ToneId | undefined)[] =>
  syllables.map((syllable, index) => {
    const marks = syllable.match(TONE_MARKS) ?? [];
    const bare = syllable.replace(TONE_MARKS, '');
    const text = bare.length === 1 ? `${bare}ะ` : bare; // the ส of สนุก is said "sa"
    const open = findSpelling(text, {}, rules);
    const finalType = open ? undefined : getFinalType(text.slice(-1), rules);
    const spelling = open ?? (finalType && findSpelling(text.slice(0, -1), CLOSED_FORMS, rules));

    if (!spelling || marks.length > 1) {
      return undefined;
    }
    const { consonant, vowel } = spelling;
    // In สนุก, the high class ส makes the low class น high too (อักษรนำ).
    const leader = rules.consonants.find(({ character }) => character === syllables[index - 1])?.class;
    const consonantClass = leader && leader !== 'low' && LED_CONSONANT.test(bare) ? leader : consonant.class;

    return marks[0]
      ? getMarkedTone(consonantClass, marks[0])
      : getUnmarkedTone(consonantClass, finalType ?? getSyllable(vowel), vowel.group === 'short' ? 'short' : 'long');
  });
