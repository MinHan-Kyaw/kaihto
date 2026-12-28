// @vitest-environment node
import { globSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { __unstable__loadDesignSystem as loadDesignSystem } from 'tailwindcss';

const designSystem = await loadDesignSystem(readFileSync('src/index.css', 'utf8'), {
  loadStylesheet: (id, base) => {
    const path = createRequire(import.meta.url).resolve(`${id}/index.css`);

    return Promise.resolve({ path, base, content: readFileSync(path, 'utf8') });
  },
});

// Classes that Tailwind has a shorter standard name for, as "found → standard".
const findNonCanonicalClasses = (source: string) =>
  [...source.matchAll(/(['"`])(.*?)\1/g)]
    .flatMap(([, , text = '']) => text.split(/\s+/).filter(Boolean))
    .map((name) => [name, designSystem.canonicalizeCandidates([name])[0]])
    .filter(([name, canonical]) => name !== canonical)
    .map((names) => names.join(' → '));

describe('Tailwind class names', () => {
  it('reports an arbitrary value that has a standard class', () => {
    expect(findNonCanonicalClasses('<div className="flex min-h-[4.75rem]" />')).toEqual(['min-h-[4.75rem] → min-h-19']);
  });

  it('are the standard ones in every source file', () => {
    const files = globSync('src/**/*.{ts,tsx}').filter((file) => !file.includes('.test.'));

    expect(files.flatMap((file) => findNonCanonicalClasses(readFileSync(file, 'utf8')))).toEqual([]);
  });
});
