import { finalExamples, finalSounds, vowels } from '.';

const liveFinals = finalSounds.finals.filter(({ type }) => type === 'live').map(({ letter }) => letter);

describe('final sound examples', () => {
  it("pairs the owner's short and long vowels in their order, ending with เ-อ", () => {
    expect(finalExamples.vowels.map(({ vowel }) => vowel)).toEqual([
      '-ะ',
      '-า',
      '-ิ',
      '-ี',
      '-ึ',
      '-ือ',
      '-ุ',
      '-ู',
      'เ-ะ',
      'เ-',
      'แ-ะ',
      'แ-',
      'โ-ะ',
      'โ-',
      '-อ',
      '-ัว',
      'เ-ีย',
      'เ-ือ',
      'เ-อ',
    ]);
    finalExamples.vowels.forEach(({ vowel }) => expect(vowels.map(({ id }) => id)).toContain(vowel));
  });

  it('uses only live finals, each once per vowel, and gives every result its own spelling', () => {
    finalExamples.vowels.forEach(({ vowel, examples }) => {
      const finals = examples.map(({ final }) => final);
      const results = examples.map(({ result }) => result);

      finals.forEach((final) => expect(liveFinals, vowel).toContain(final));
      expect(new Set(finals).size, vowel).toBe(finals.length);
      expect(new Set(results).size, vowel).toBe(results.length);
    });
  });

  it('writes every result on ก in Thai and every sound in lower-case Latin letters', () => {
    finalExamples.vowels.forEach(({ examples }) =>
      examples.forEach(({ result, sound }) => {
        expect(result).toMatch(/^[฀-๿]*ก[฀-๿]*$/);
        expect(result.normalize('NFC')).toBe(result);
        expect(sound).toMatch(/^k[a-z]+$/);
      })
    );
  });

  it('gives the note in English too', () => {
    finalExamples.vowels.filter(({ note }) => note).forEach(({ vowel, noteEn }) => expect(noteEn, vowel).toBeTruthy());
  });
});
