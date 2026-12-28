// @vitest-environment node
import { ESLint } from 'eslint';

// Formatting is Prettier's own check, and loading it here would only slow these tests down.
const eslint = new ESLint({ overrideConfig: { rules: { 'prettier/prettier': 'off' } } });

const getRuleIds = async (code: string, filePath: string) => {
  const [result] = await eslint.lintText(`${code}\n`, { filePath });

  return result?.messages.map(({ ruleId }) => ruleId);
};

// One row per project rule: code that broke it, and the form that replaced it.
// ESLint loads its plugins on first use, which can take longer than Vitest's 5 seconds on a busy machine.
describe('lint rules', { timeout: 30_000 }, () => {
  it.each([
    [
      'vitest/valid-title',
      'src/components/Button/index.test.tsx',
      "it('calls onClick when clicked', () => expect(1).toBe(1));",
      "describe('given it is clicked', () => {\n  it('calls onClick', () => expect(1).toBe(1));\n});",
    ],
    [
      'import-x/consistent-type-specifier-style',
      'src/components/Button/index.tsx',
      "import { getButtonClassName, type ButtonVariant } from './className';\n\nexport const variant: ButtonVariant = 'primary';\nexport const name = getButtonClassName(variant);",
      "import { getButtonClassName } from './className';\nimport type { ButtonVariant } from './className';\n\nexport const variant: ButtonVariant = 'primary';\nexport const name = getButtonClassName(variant);",
    ],
    [
      'no-restricted-syntax',
      'src/screens/Tones/FinalSounds.tsx',
      'export const Card = ({ className }: { className: string }) => <li className={`px-3 ${className}`} />;',
      "import { classNames } from '../../helpers/classNames';\n\nexport const Card = ({ className }: { className: string }) => <li className={classNames('px-3', className)} />;",
    ],
    [
      '@typescript-eslint/explicit-module-boundary-types',
      'src/helpers/language.ts',
      'export const getFont = (lang: string) => lang;',
      'export const getFont = (lang: string): string => lang;',
    ],
    [
      'no-restricted-syntax',
      'src/screens/Tones/FinalExamples.tsx',
      "export const getName = (mark: Mark, lang: string) => (lang === 'en' ? mark.pronunciationEn : mark.pronunciation);",
      'export const getName = (mark: Mark, lang: Language) => getPronunciation(mark, lang);',
    ],
    [
      '@typescript-eslint/array-type',
      'src/helpers/classNames.ts',
      'export const first = (names: Array<string | null>): string | null | undefined => names[0];',
      'export const first = (names: (string | null)[]): string | null | undefined => names[0];',
    ],
    [
      'no-restricted-syntax',
      'src/screens/Tones/FinalSounds.tsx',
      "const cardClassName = 'border-2';\n\nexport const Card = () => <li className={cardClassName} />;",
      "const CARD_CLASS_NAME = 'border-2';\n\nexport const Card = () => <li className={CARD_CLASS_NAME} />;",
    ],
    [
      'no-restricted-syntax',
      'src/screens/Home/index.tsx',
      'export const Classes = () => <ul className="grid" />;',
      'export const Classes = () => <ul className="grid" role="list" />;',
    ],
    [
      'no-restricted-syntax',
      'src/screens/Tones/FinalExamples.tsx',
      'export const Name = () => <span lang={contentText.lang}>{getPronunciation(mark, lang)}</span>;',
      'export const Name = () => <span lang={contentText.pronunciationLang}>{getPronunciation(mark, lang)}</span>;',
    ],
    [
      'no-restricted-syntax',
      'src/components/Button/index.test.tsx',
      "it('is primary', () => expect(button).toHaveClass('bg-brand'));",
      "it('is primary', () => expect(button).toHaveAttribute('data-variant', 'primary'));",
    ],
    [
      'vitest/prefer-called-times',
      'src/components/CollapsibleSection/index.test.tsx',
      "it('calls onToggle', () => expect(onToggle).toHaveBeenCalledOnce());",
      "it('calls onToggle', () => expect(onToggle).toHaveBeenCalledTimes(1));",
    ],
    [
      'no-restricted-syntax',
      'src/helpers/thaiInk.ts',
      'export const MARKS = /[่-๋]/;',
      'export const MARKS = /[\\u0E48-\\u0E4B]/;',
    ],
    [
      'no-restricted-syntax',
      'src/components/VowelCard/index.tsx',
      'export const Sound = () => <span lang="en">{vowel.sound}</span>;',
      'export const Sound = () => <span lang="th-Latn">{vowel.sound}</span>;',
    ],
    [
      'no-restricted-syntax',
      'src/components/AnswerOptions/index.tsx',
      'export const Name = () => {\n  const content = getContentText(lang);\n\n  return <span lang={content.lang} />;\n};',
      'export const Name = () => {\n  const contentText = getContentText(lang);\n\n  return <span lang={contentText.lang} />;\n};',
    ],
    [
      'local/component-folder',
      'src/screens/Tones/FinalSounds.tsx',
      'const Tag = () => <b />;\nconst Tags = () => (\n  <p>\n    <Tag />\n    <Tag />\n  </p>\n);\n\nexport default Tags;',
      "import MostlyUsedTag from '../../components/MostlyUsedTag';\n\nconst Tags = () => (\n  <p>\n    <MostlyUsedTag />\n    <MostlyUsedTag />\n  </p>\n);\n\nexport default Tags;",
    ],
  ])('%s reports the old form and accepts the new one', async (ruleId, filePath, bad, good) => {
    expect(await getRuleIds(bad, filePath)).toEqual([ruleId]);
    expect(await getRuleIds(good, filePath)).toEqual([]);
  });
});
