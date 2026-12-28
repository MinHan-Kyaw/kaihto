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
        expect(result).toMatch(/^[\u0E00-\u0E7F]*ก[\u0E00-\u0E7F]*$/);
        expect(result.normalize('NFC')).toBe(result);
        expect(sound).toMatch(/^k[a-z]+$/);
      })
    );
  });

  it('names each mark the owner points to, a mark that is in its result', () => {
    const pointed = finalExamples.vowels.flatMap(({ examples }) => examples.filter(({ mark }) => mark));

    expect(pointed.map(({ result, mark }) => [result, mark])).toEqual([
      ['กัน', 'ั'],
      ['เก็น', '็'],
      ['แก็น', '็'],
    ]);
    pointed.forEach(({ result, mark }) => {
      expect(finalExamples.marks.map(({ mark: character }) => character)).toContain(mark);
      expect(result.indexOf(mark as string), result).toBeGreaterThan(0);
    });
    expect(finalExamples.marks.map(({ thaiName, pronunciation }) => [thaiName, pronunciation])).toEqual([
      ['ไม้หันอากาศ', 'မိုက်ဟန်အားကတ်'],
      ['ไม้ไต่คู้', 'မိုက်တိုင်ခူး'],
    ]);
  });

  it('tags the vowels that change form (ပုံပြောင်း) and those that drop out (ပုံပျက်), as Thai grammar does', () => {
    const tagged = (form: string) => finalExamples.vowels.filter((vowel) => vowel.form === form).map(({ vowel }) => vowel);

    expect(tagged('change')).toEqual(['-ะ', 'เ-ะ', 'แ-ะ', 'เ-อ']);
    expect(tagged('loss')).toEqual(['โ-ะ', '-ัว']);
    // เ-อ changes form (เกิน) but drops its อ before ย (เกย).
    const lossRows = finalExamples.vowels.flatMap(({ examples }) => examples.filter(({ form }) => form === 'loss'));
    expect(lossRows.map(({ result }) => result)).toEqual(['เกย']);
  });

  it('stars only กัว, which does not exist', () => {
    const starredRows = finalExamples.vowels.flatMap(({ examples }) => examples.filter(({ starred }) => starred));

    expect(starredRows.map(({ result, unused }) => [result, unused])).toEqual([['กัว', true]]);
  });

  it('gives the note in English too', () => {
    finalExamples.vowels.filter(({ note }) => note).forEach(({ vowel, noteEn }) => expect(noteEn, vowel).toBeTruthy());
  });
});
