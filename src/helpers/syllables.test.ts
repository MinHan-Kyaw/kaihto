import { consonants, finalExamples, finalSounds, vowels } from '../data';

import { findSyllableTone, findWordTones } from './syllables';

const rules = { consonants, vowels, finalSounds };
const toneOf = (syllable: string) => findSyllableTone(syllable, rules);

describe('findSyllableTone', () => {
  it('gives an unmarked open syllable the tone of its class and vowel length', () => {
    expect(toneOf('เขา')).toBe('rising');
    expect(toneOf('มะ')).toBe('high');
    expect(toneOf('ตัว')).toBe('mid');
  });

  it('gives a marked syllable the tone of its class and mark', () => {
    expect(toneOf('ไก่')).toBe('low');
    expect(toneOf('เก้า')).toBe('falling');
    expect(toneOf('โต๊ะ')).toBe('high');
    expect(toneOf('ตั๋ว')).toBe('rising');
    expect(toneOf('ม้า')).toBe('high');
    expect(toneOf('เบื่อ')).toBe('low');
  });

  describe('given a live final', () => {
    it('is mid for middle and low class and rising for high class, whatever the vowel length', () => {
      expect(['กิน', 'เป็น', 'นอน', 'เรียน'].map(toneOf)).toEqual(['mid', 'mid', 'mid', 'mid']);
      expect(['หิว', 'เห็น', 'ขาย', 'เขียน'].map(toneOf)).toEqual(['rising', 'rising', 'rising', 'rising']);
    });

    it('follows the tone mark if there is one', () => {
      expect(['อ่าน', 'สั่ง', 'เล่น', 'ยิ้ม'].map(toneOf)).toEqual(['low', 'low', 'falling', 'high']);
    });
  });

  describe('given a dead final', () => {
    it('is low for middle and high class', () => {
      expect(['ปิด', 'เปิด', 'ผัก', 'ขวด'].map(toneOf)).toEqual(['low', 'low', 'low', 'low']);
    });

    it('is high for low class with a short vowel and falling with a long one', () => {
      expect(['รัก', 'คิด', 'นก'].map(toneOf)).toEqual(['high', 'high', 'high']);
      expect(['ชอบ', 'มาก', 'เลือก'].map(toneOf)).toEqual(['falling', 'falling', 'falling']);
    });
  });

  describe('given a letter that sounds like one of the eight finals', () => {
    it('follows that final', () => {
      expect(toneOf('หาร')).toBe('rising');
      expect(toneOf('รส')).toBe('high');
    });
  });

  describe('given a vowel that changes form or drops out before a final', () => {
    it("finds the vowel in every one of the owner's examples that is used", () => {
      finalExamples.vowels
        .flatMap(({ examples }) => examples)
        .forEach(({ result }) => expect(toneOf(result), result).toBe('mid'));
      expect(toneOf('เลย')).toBe('mid');
      expect(toneOf('ช่วย')).toBe('falling');
    });
  });

  describe('given a consonant cluster', () => {
    it('takes the class of the first consonant', () => {
      expect(toneOf('เกลียด')).toBe('low');
      expect(toneOf('ปลา')).toBe('mid');
    });
  });

  describe('given text that is not one syllable with at most one tone mark', () => {
    it('finds no tone', () => {
      expect(toneOf('ภูเขา')).toBeUndefined();
      expect(toneOf('ก่้า')).toBeUndefined();
      expect(toneOf('กาห')).toBeUndefined();
      expect(toneOf('ไกน')).toBeUndefined();
      expect(toneOf('')).toBeUndefined();
    });
  });

  describe('given a mark the consonant class does not take', () => {
    it('finds no tone', () => {
      expect(toneOf('ค๊า')).toBeUndefined();
    });
  });
});

describe('findWordTones', () => {
  it('gives each syllable its own tone', () => {
    expect(findWordTones(['คิด', 'ถึง'], rules)).toEqual(['high', 'rising']);
    expect(findWordTones(['ร้อง', 'ไห้'], rules)).toEqual(['high', 'falling']);
  });

  describe('given a high or middle class consonant said on its own', () => {
    it('gives its class to a following ง ญ น ม ย ร ล ว', () => {
      expect(findWordTones(['ส', 'นุก'], rules)).toEqual(['low', 'low']);
      expect(findWordTones(['ต', 'ลาด'], rules)).toEqual(['low', 'low']);
      expect(findWordTones(['ข', 'นม'], rules)).toEqual(['low', 'rising']);
    });

    it('leaves other consonants their own class', () => {
      expect(findWordTones(['ส', 'บาย'], rules)).toEqual(['low', 'mid']);
    });
  });

  describe('given a low class consonant said on its own', () => {
    it('leaves the next syllable its own class', () => {
      expect(findWordTones(['ช', 'นะ'], rules)).toEqual(['high', 'high']);
    });
  });
});
