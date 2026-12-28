import type { Language } from '../i18n';
import type { Word } from '../types/learning';

export const getMeaning = (word: Pick<Word, 'meaning' | 'meaningEn'>, lang: Language): string =>
  lang === 'en' ? word.meaningEn : word.meaning;

// A Meanings word may not have its Burmese pronunciation yet.
export const getPronunciation = (
  word: { pronunciation?: string; pronunciationEn: string },
  lang: Language
): string | undefined => (lang === 'en' ? word.pronunciationEn : word.pronunciation);

// Learning content in the reader's language: Burmese takes the Myanmar font, English the page font. A pronunciation is
// Burmese script or romanized Thai.
export const getContentText = (lang: Language): { lang: Language; pronunciationLang: 'my' | 'th-Latn'; font: string } =>
  lang === 'en'
    ? { lang: 'en', pronunciationLang: 'th-Latn', font: '' }
    : { lang: 'my', pronunciationLang: 'my', font: 'font-burmese' };
