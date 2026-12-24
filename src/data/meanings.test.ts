import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { findWordTones } from '../helpers/syllables';

import { consonantClasses, consonants, finalSounds, meaningChapters, meanings, vowels } from '.';

const THAI_TEXT = /^[\u0E00-\u0E7F]+$/;
const MYANMAR_SCRIPT = /^[\u1000-\u109F/]+$/;
// The source's meanings also use brackets (စီးသည်(ခွ)) and dots for a gap (မ...ဘူး).
const BURMESE_MEANING = /^[\u1000-\u109F/().]+$/;
const INVISIBLE_CHARACTERS = /[\u200B-\u200D\uFEFF]/;
const VISUAL_ORDER_VOWEL_SIGN_E = /(^|[^\u1000-\u109F])\u1031/;
const ENGLISH_MEANING = /^[a-z][a-z ]*$/;

const publicFileExists = (path: string) => existsSync(join(process.cwd(), 'public', path));

describe('meanings', () => {
  it("contains each source chapter's words under the source's headings", () => {
    const counts = meaningChapters.map(({ chapter, sections }) => [
      chapter,
      ...sections.map(({ title, words }) => [title, words.length]),
    ]);

    expect(counts).toEqual([
      [3, [undefined, 60]],
      [5, ['Gp 1 + Vowels + Tone Mark', 20], ['Gp 2 + Vowels + Tone Mark', 20], ['Gp 3 + Vowels + Tone Mark', 20]],
      [7, ['Verbs', 45]],
    ]);
  });

  it("starts every word in a group's section with a consonant of that group", () => {
    meaningChapters
      .flatMap(({ sections }) => sections)
      .forEach(({ title, words }) => {
        const group = Number(title?.match(/^Gp (\d) /)?.[1]);

        if (!group) {
          return;
        }
        words.forEach((word) => {
          const consonant = consonants.find(({ character }) => word.thai.replace(/^[เแโใไ]/, '').startsWith(character));
          const consonantClass = consonantClasses.find(({ id }) => id === consonant?.class);

          expect(consonantClass?.group, word.id).toBe(group);
        });
      });
  });

  it('groups the words by source chapter, each chapter once, in chapter order, with at least one word', () => {
    const chapterNumbers = meaningChapters.map(({ chapter }) => chapter);

    chapterNumbers.forEach((chapter) => expect(Number.isInteger(chapter) && chapter > 0, String(chapter)).toBe(true));
    expect(chapterNumbers).toEqual([...new Set(chapterNumbers)].sort((a, b) => a - b));
    meaningChapters.forEach(({ chapter, sections }) => {
      expect(sections.length, `chapter ${chapter}`).toBeGreaterThan(0);
      sections.forEach(({ title, words }) => expect(words.length, `chapter ${chapter} ${title}`).toBeGreaterThan(0));
    });
  });

  it('uses unique ids: the Thai word, with the English meaning added for words spelt alike', () => {
    expect(new Set(meanings.map((word) => word.id)).size).toBe(meanings.length);
    meanings.forEach((word) => {
      const isHomograph = meanings.filter((other) => other.thai === word.thai).length > 1;

      expect(word.id).toBe(isHomograph ? `${word.thai}-${word.meaningEn}` : word.thai);
    });
  });

  it('writes every word in Thai script, with sara am as one character', () => {
    meanings.forEach((word) => {
      expect(word.thai, word.id).toMatch(THAI_TEXT);
      expect(word.thai, word.id).not.toContain('\u0E4D\u0E32');
    });
  });

  it('splits every word into syllables that each spell one tone: one initial, one vowel, at most one mark and one final', () => {
    meanings.forEach((word) => {
      expect(word.syllables.join(''), word.id).toBe(word.thai);
      expect(findWordTones(word.syllables, { consonants, vowels, finalSounds }), word.id).not.toContain(undefined);
    });
  });

  it('gives every word a Burmese meaning in Unicode logical order', () => {
    meanings.forEach((word) => {
      expect(word.meaning, word.id).toMatch(BURMESE_MEANING);
      expect(word.meaning, word.id).not.toMatch(INVISIBLE_CHARACTERS);
      expect(word.meaning, word.id).not.toMatch(VISUAL_ORDER_VOWEL_SIGN_E);
      expect(word.meaning, word.id).not.toContain('\u1040');
      expect(word.meaning, word.id).not.toContain('\u1025\u103A'); // ဥ typed for ဉ
    });
  });

  it('gives every word an English meaning', () => {
    meanings.forEach((word) => expect(word.meaningEn, word.id).toMatch(ENGLISH_MEANING));
  });

  it('gives every word a romanized pronunciation with one part per syllable', () => {
    meanings.forEach((word) => {
      expect(word.pronunciationEn, word.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(word.pronunciationEn.split('-'), word.id).toHaveLength(word.syllables.length);
    });
  });

  it('gives every word a Burmese pronunciation in Burmese script, in Unicode logical order', () => {
    meanings.forEach((word) => {
      expect(word.pronunciation, word.id).toMatch(MYANMAR_SCRIPT);
      expect(word.pronunciation, word.id).not.toMatch(INVISIBLE_CHARACTERS);
      expect(word.pronunciation, word.id).not.toMatch(VISUAL_ORDER_VOWEL_SIGN_E);
      expect(word.pronunciation, word.id).not.toContain('\u1040');
    });
  });

  it('references an SVG image that exists for every word, a different one per word', () => {
    expect(new Set(meanings.map((word) => word.image)).size).toBe(meanings.length);
    meanings.forEach((word) => {
      expect(word.image, word.id).toMatch(/^\/images\/(meanings|words)\/[a-z-]+\.svg$/);
      expect(publicFileExists(word.image), word.image).toBe(true);
    });
  });

  it('keeps SVG images free of scripts, event handlers and external references', () => {
    meanings.forEach((word) => {
      const svg = readFileSync(join(process.cwd(), 'public', word.image), 'utf-8');

      expect(svg, word.image).toMatch(/^<svg[^>]*viewBox="0 0 32 32"/);
      expect(svg, word.image).not.toMatch(/<script|<foreignObject|<text|\son[a-z]+=|href="(?!#)/i);
    });
  });

  it('references audio that exists for every word, shared only by words spelt alike', () => {
    meanings.forEach((word) => {
      expect(word.audio, word.id).toMatch(/^\/audio\/meanings\/[a-z-]+\.m4a$/);
      expect(publicFileExists(word.audio), word.audio).toBe(true);
      meanings.filter((other) => other.audio === word.audio).forEach((other) => expect(other.thai, other.id).toBe(word.thai));
    });
  });
});
