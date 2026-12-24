export type ConsonantClassId = 'middle' | 'high' | 'low';

// Names live in the translation files (src/i18n), keyed by id: classes.<id>.name and classes.<id>.shortName.
export interface ConsonantClass {
  id: ConsonantClassId;
  group: number;
  tone: ToneId; // the tone the class takes on a live syllable with no tone mark
  exampleConsonant: string;
  exampleSound: string; // English initial sound of exampleConsonant, e.g. "kh"
  toneRules: ToneRule[]; // the source's chapter 5 rules for the group, in its order
}

// One of the source's tone rules, e.g. "Gp 1 + Short Vowel - Low Tone"; some end in Burmese ("Tone Mark အသံ").
export interface ToneRule {
  rule: string; // English, as the source writes it
  burmese?: string; // the Burmese words after it, as the source writes them
}

export interface Word {
  id: string;
  thai: string;
  pronunciation: string; // Burmese, from the owner
  meaning: string; // Burmese, from the owner
  meaningEn: string;
  pronunciationEn: string; // romanized letter name, e.g. "gor gai"
  image?: string;
  audio?: string;
}

export interface Consonant {
  id: string;
  character: string;
  class: ConsonantClassId;
  words: Word[];
}

// A word from the source's vocabulary chapter, shown on the meanings screen. Homographs get the English meaning in their
// id, e.g. "กา-kettle" and "กา-crow".
export interface MeaningWord {
  id: string; // the Thai word, e.g. "หู"
  thai: string;
  syllables: string[]; // the word's syllables, e.g. ["ภู", "เขา"], ["ส", "นุก"]; their tones follow from the spelling
  meaning: string; // Burmese, from the source
  meaningEn: string;
  pronunciationEn: string; // romanized, one part per syllable, e.g. "phuu-khao"
  pronunciation?: string; // Burmese, in the book's style; a word without one shows its meaning alone in Burmese
  image: string;
  audio: string; // the Thai word said aloud
}

// The meanings words of one source chapter, shown under its own heading on the meanings screen.
export interface MeaningChapter {
  chapter: number; // the source's chapter number, e.g. 3
  sections: MeaningSection[]; // one untitled section, or one per heading of the source
}

// A chapter's words under one of the source's headings, e.g. chapter 5's words for one consonant group.
export interface MeaningSection {
  title?: string; // the source's English heading, e.g. "Gp 2 + Vowels + Tone Mark"; the section's dropdown heading
  words: MeaningWord[];
}

export interface VocabularyItem extends Word {
  consonant: string;
  consonantClass: ConsonantClassId;
}

export type AnswerMode = 'select' | 'class' | 'type' | 'speak';

export interface PracticeQuestion {
  id: string;
  answer: VocabularyItem;
  options: VocabularyItem[];
  mode: AnswerMode;
}

export type SyllableType = 'live' | 'dead';

export type ToneId = 'mid' | 'low' | 'falling' | 'high' | 'rising';

// Names live in the translation files: tones.<id>.name and tones.<id>.shortName.
export interface Tone {
  id: ToneId;
  thaiName: string;
  example: string; // a syllable said in this tone, from the kha set: คา ข่า ข้า ค้า ขา
  // Start and end pitch, 1 (lowest) to 5 (highest), with the turning point between them for a tone that changes
  // direction: the rising tone dips before it rises, [2, 1, 4].
  pitch: [number, number] | [number, number, number];
  audio: string; // the example said in Thai, e.g. "/audio/tones/mid.m4a"
}

export interface ToneMark {
  mark: string; // the combining mark alone, e.g. "่"
  thaiName: string; // "ไม้เอก"
  pronunciation: string; // Burmese pronunciation of the Thai name, written in the source's style
  pronunciationEn: string; // romanized Thai name, e.g. "mai-ek"
  example: string; // the mark on the source's syllable กา, e.g. "ก่า"
  audio: string; // the example said in Thai, e.g. "/audio/tone-marks/gaa-low.m4a"
}

// Chapter 6 of the source: the eight final sounds (สะกด), the letters that share them, and the tone a final gives.
export interface FinalSound {
  letter: string; // the final consonant, e.g. "ง"
  type: SyllableType; // live (สะกดเป็น) or dead (สะกดตาย)
  sound: string; // the final sound in Latin letters, e.g. "ng"
  pronunciation: string; // Burmese: the letter's name with အသတ်, e.g. "ငေါအသတ်"
}

// Letters that, as a final, sound like one of the eight, e.g. ญ ณ ร ล ฬ sound like น (แม่กน).
export interface SameSoundGroup {
  final: string; // one of the eight finals, e.g. "น"
  thaiName: string; // the source's name for the group, e.g. "แม่กน"
  letters: string[];
  mostlyUsed?: boolean; // the owner marks the extra live finals as mostly used
}

// One of the source's rules, e.g. "Gp 1/3 + short/long vowel + live final = Mid Tone"; its wording is UI text.
export interface FinalToneRule {
  groups: number[]; // consonant groups, e.g. [1, 3]
  vowel: 'any' | 'short' | 'long';
  final: SyllableType;
  tone: ToneId;
  burmese?: string; // the owner's hint at the Burmese spelling of the tone, e.g. "း မပါအသံ"; Burmese page only
}

export interface FinalToneSection {
  id: string;
  rules: FinalToneRule[];
  toneMarkNote?: boolean; // also states that a tone mark's own rule applies
}

export interface FinalSounds {
  types: Record<SyllableType, { thaiName: string; mostlyUsed?: boolean }>; // the owner marks the eight finals as mostly used
  finals: FinalSound[];
  sameSound: SameSoundGroup[];
  // The owner's example: กิ ending in น or ร sounds the same, "kin".
  sameSoundExample: { start: string; finals: string[]; sound: string };
  notFinals: string[]; // consonants never used as a final in modern Thai
  toneSections: FinalToneSection[];
}

// A vowel's form before a final: it changes (ပုံပြောင်း, แปลงรูป) or drops out wholly or partly (ပုံပျက်, ลดรูป).
export type VowelForm = 'change' | 'loss';

// The owner's examples of a vowel on ก with each live final ("กะ + น = กัน kan"): how the vowel's form changes or drops out.
export interface FinalExample {
  final: string; // one of the live finals, e.g. "น"
  result: string; // the syllable with its final, e.g. "กัน"
  sound: string; // the owner's romanization, e.g. "kan"
  starred?: boolean; // the owner marks it with an asterisk
  form?: VowelForm; // the vowel's form only here, e.g. เกอ + ย = เกย drops อ (ပုံပျက်)
  unused?: boolean; // the owner notes that it does not exist (မရှိ)
  mark?: string; // a mark in the result that the owner points to and names, e.g. "ั"
}

// A mark the owner names with an arrow, e.g. ั in กัน.
export interface FinalExampleMark {
  mark: string;
  thaiName: string; // e.g. "ไม้หันอากาศ"
  pronunciation: string; // the owner's Burmese name, e.g. "မိုက်ဟန်အားကတ်"
  pronunciationEn: string; // romanized, e.g. "mai-han-aa-gaat"
}

export interface FinalExampleVowel {
  vowel: string; // a vowel id from vowels.json, e.g. "-ะ"
  form?: VowelForm; // how its form differs before a final: ပုံပြောင်း (เกะ → เก็น) or ပုံပျက် (โกะ → กน)
  examples: FinalExample[];
  note?: string; // the owner's note, Burmese with Thai, as given
  noteEn?: string; // the note in English
}

export interface FinalExamples {
  marks: FinalExampleMark[];
  vowels: FinalExampleVowel[];
}

export type VowelGroupId = 'short' | 'long' | 'extra' | 'standalone';

// Names live in the translation files: vowelGroups.<id>.name and vowelGroups.<id>.shortName.
export interface VowelGroup {
  id: VowelGroupId;
  tones?: ToneId[]; // tone each consonant class takes, in class order, as the source states it; none where the source has none
}

export interface Vowel {
  id: string; // written with a dash for the consonant, e.g. "เ-ือะ"; standalone vowels have none
  group: VowelGroupId;
  sound: string; // English approximation, e.g. "eua"
  pronunciation: string; // Burmese pronunciation from the source, e.g. "အူရ"
  audio?: string; // Thai recitation of the vowel on อ, e.g. "อะ"
}

interface VowelQuestionBase {
  id: string; // the syllable
  consonant: Consonant;
  vowel: Vowel;
  syllable: string;
  tone: ToneId;
}

// sound: pick how the written vowel sounds; tone: pick the tone of the written syllable.
export type VowelQuestion = (VowelQuestionBase & { kind: 'sound'; options: Vowel[] }) | (VowelQuestionBase & { kind: 'tone' });

// The Thai names of live and dead syllables; their English and Burmese names and explanations are in src/i18n.
export interface Guide {
  syllables: Record<SyllableType, { thaiName: string }>;
  toneMarks: {
    unmarked: { example: string; audio: string }; // the syllable every mark is shown on, กา, with no mark
  };
}
