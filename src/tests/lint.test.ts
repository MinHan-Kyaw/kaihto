// @vitest-environment node
import { ESLint } from 'eslint';

const eslint = new ESLint();

const getRuleIds = async (code: string, filePath: string) => {
  const [result] = await eslint.lintText(`${code}\n`, { filePath });

  return result?.messages.map(({ ruleId }) => ruleId);
};

// One row per project rule: code that broke it, and the form that replaced it.
describe('lint rules', () => {
  it.each([
    [
      'vitest/valid-title',
      'src/components/Button/index.test.tsx',
      "it('calls onClick when clicked', () => expect(1).toBe(1));",
      "describe('given it is clicked', () => {\n  it('calls onClick', () => expect(1).toBe(1));\n});",
    ],
  ])('%s reports the old form and accepts the new one', async (ruleId, filePath, bad, good) => {
    expect(await getRuleIds(bad, filePath)).toEqual([ruleId]);
    expect(await getRuleIds(good, filePath)).toEqual([]);
  });
});
