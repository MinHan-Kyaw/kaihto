import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { consonantClasses, consonants, finalSounds } from '.';

const { finals, sameSound, notFinals, toneSections } = finalSounds;
const words = toneSections.flatMap((section) => section.words);

const THAI_TEXT = /^[\u0E00-\u0E7F]+$/;
// The source's meanings use / between alternatives, brackets (ဟက်သည်(ချွဲ)) and dots for a gap (...မှ/က).
const BURMESE_MEANING = /^[\u1000-\u109F/().]+$/;
const INVISIBLE_CHARACTERS = /[\u200B-\u200D\uFEFF]/;
// ဥ (U+1025) with an asat is written ဉ် (U+1009).
const U_WITH_ASAT = /\u1025\u103A/;
const LEADING_VOWEL = /^[เแโใไ]/;

const publicFileExists = (path: string) => existsSync(join(process.cwd(), 'public', path));

const groupOf = (thai: string) => {
  const consonant = consonants.find(({ character }) => thai.replace(LEADING_VOWEL, '').startsWith(character));

  return consonantClasses.find(({ id }) => id === consonant?.class)?.group;
};

describe('final sounds', () => {
  it('has the five live and three dead finals of the source', () => {
    expect(finals.filter(({ type }) => type === 'live').map(({ letter }) => letter)).toEqual(['ง', 'น', 'ม', 'ย', 'ว']);
    expect(finals.filter(({ type }) => type === 'dead').map(({ letter }) => letter)).toEqual(['ก', 'ด', 'บ']);
  });

  it("names each final in Burmese by its letter's name with အသတ်, as the consonant chart spells the name", () => {
    finals.forEach(({ letter, pronunciation }) => {
      const letterName = consonants.find(({ character }) => character === letter)?.words[0]?.pronunciation ?? '';

      expect(pronunciation, letter).toMatch(/အသတ်$/);
      expect(letterName.startsWith(pronunciation.replace(/အသတ်$/, '')), letter).toBe(true);
    });
  });

  it('places every consonant once: as a final, sounding like one, or never a final', () => {
    const placed = [...finals.map(({ letter }) => letter), ...sameSound.flatMap(({ letters }) => letters), ...notFinals];

    expect([...placed].sort()).toEqual(consonants.map(({ character }) => character).sort());
    sameSound.forEach(({ final }) => expect(finals.map(({ letter }) => letter)).toContain(final));
  });

  it('marks only the extra live finals as mostly used', () => {
    expect(sameSound.filter(({ mostlyUsed }) => mostlyUsed).map(({ final }) => final)).toEqual(['น']);
  });

  it("has the source's 46 words, each with unique id, Thai, Burmese and English meaning and audio", () => {
    expect(words).toHaveLength(46);
    expect(new Set(words.map(({ id }) => id)).size).toBe(words.length);
    words.forEach((word) => {
      expect(word.id, word.id).toBe(word.thai);
      expect(word.thai, word.id).toMatch(THAI_TEXT);
      expect(word.thai, word.id).not.toMatch(/\u0E4D\u0E32|เเ/);
      expect(word.meaning, word.id).toMatch(BURMESE_MEANING);
      expect(word.meaning, word.id).not.toMatch(INVISIBLE_CHARACTERS);
      expect(word.meaning, word.id).not.toMatch(U_WITH_ASAT);
      expect(word.meaningEn.trim(), word.id).not.toBe('');
      expect(publicFileExists(word.audio), word.audio).toBe(true);
    });
  });

  it("starts every dead-final word with a consonant of its rule's group", () => {
    toneSections
      .filter(({ rules }) => rules.every(({ final }) => final === 'dead'))
      .forEach(({ rules, words: sectionWords }) => {
        const groups = rules.flatMap((rule) => rule.groups);

        sectionWords.forEach(({ thai }) => expect(groups, thai).toContain(groupOf(thai)));
      });
  });
});
