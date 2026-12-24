import type { ConsonantClassId, SyllableType, ToneId } from '../types/learning';

// A dead syllable here has a short vowel; a long one, which only a dead final makes dead, differs for low class (below).
const UNMARKED_TONES: Record<SyllableType, Record<ConsonantClassId, ToneId>> = {
  live: { middle: 'mid', high: 'rising', low: 'mid' },
  dead: { middle: 'low', high: 'low', low: 'high' },
};

// High and low class consonants only take ่ and ้.
const MARKED_TONES: Record<string, Partial<Record<ConsonantClassId, ToneId>>> = {
  '่': { middle: 'low', high: 'low', low: 'falling' },
  '้': { middle: 'falling', high: 'falling', low: 'high' },
  '๊': { middle: 'high' },
  '๋': { middle: 'rising' },
};

// Vowel length matters only for a low class dead syllable: short รัก is high, long ชอบ falling.
export const getUnmarkedTone = (
  consonantClass: ConsonantClassId,
  syllableType: SyllableType,
  vowelLength: 'short' | 'long' = 'short'
): ToneId =>
  consonantClass === 'low' && syllableType === 'dead' && vowelLength === 'long'
    ? 'falling'
    : UNMARKED_TONES[syllableType][consonantClass];

export const getMarkedTone = (consonantClass: ConsonantClassId, mark: string): ToneId | undefined =>
  MARKED_TONES[mark]?.[consonantClass];
