import { consonants, finalSounds, vowels } from '../data';

import { findWordTones } from './syllables';

describe('findWordTones', () => {
  it.each([
    ['เขา มะ ตัว', 'rising high mid'],
    ['ไก่ เก้า โต๊ะ ตั๋ว ม้า', 'low falling high rising high'],
    ['กิน หิว เล่น ช่วย', 'mid rising falling falling'],
    ['ปิด ขวด รัก ชอบ', 'low low high falling'],
    ['เกลียด', 'low'],
    ['ส นุก', 'low low'],
    ['ช นะ', 'high high'],
  ])('reads %s as %s', (syllables, tones) => {
    expect(findWordTones(syllables.split(' '), { consonants, vowels, finalSounds }).join(' ')).toBe(tones);
  });

  describe('given text that is not one syllable or a mark its class does not take', () => {
    it('finds no tone', () => {
      expect(findWordTones(['ภูเขา', 'ก่้า', 'ค๊า'], { consonants, vowels, finalSounds })).toEqual([undefined, undefined, undefined]);
    });
  });
});
