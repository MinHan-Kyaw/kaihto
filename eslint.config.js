import js from '@eslint/js';
import vitest from '@vitest/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import { importX } from 'eslint-plugin-import-x';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import { reactRefresh } from 'eslint-plugin-react-refresh';
import globals from 'globals';
import { configs as typescriptConfigs } from 'typescript-eslint';

const RESTRICTED_SYNTAX = [
  {
    selector: "JSXAttribute[name.name='className'] TemplateLiteral",
    message: 'Join class names with the classNames helper.',
  },
  {
    selector: 'ConditionalExpression > MemberExpression[property.name=/^(meaning|pronunciation)En$/]',
    message: 'Choose the language with getMeaning or getPronunciation from src/helpers/language.ts.',
  },
  {
    selector: "JSXOpeningElement[name.name='ul']:not(:has(> JSXAttribute[name.name=/^(role|aria-hidden)$/]))",
    message: 'Add role="list", so Safari/VoiceOver announces the list.',
  },
  {
    selector:
      "JSXElement:not(:has(> JSXOpeningElement:has(JSXAttribute[name.name='lang'] MemberExpression[property.name='pronunciationLang']))) > JSXExpressionContainer > CallExpression[callee.name='getPronunciation']",
    message: 'Set lang to the pronunciationLang of getContentText: romanized Thai is th-Latn.',
  },
  {
    selector: "CallExpression[callee.property.name='toHaveClass'] > .arguments:not([value=/^(sr-only|font-burmese)$/])",
    message: 'Assert on a data-* attribute; only sr-only and font-burmese may be asserted as classes.',
  },
  {
    selector: 'Literal[regex.pattern=/\\[[^\\]]*[\\u0E00\\u0E31\\u0E34-\\u0E3A\\u0E47-\\u0E4E\\u0E7F]/]',
    message: 'Write Thai marks in a character class as \\u escapes; on their own they are hard to read.',
  },
  {
    selector:
      "JSXElement:not(:has(> JSXOpeningElement:has(JSXAttribute[name.name='lang'][value.value='th-Latn']))) > JSXExpressionContainer > :matches(MemberExpression[property.name='sound'], Identifier[name='sound'])",
    message: 'Mark a romanized sound with lang="th-Latn".',
  },
  {
    selector: "VariableDeclarator[init.callee.name='getContentText'] > Identifier.id[name!='contentText']",
    message: 'Name the result of getContentText contentText.',
  },
];

// A component written beside another one moves to its own folder once it is used in two places or keeps state.
const componentFolder = {
  create: (context) => ({
    'Program > VariableDeclaration > VariableDeclarator[id.name=/^[A-Z][A-Za-z]*[a-z]/][init.type="ArrowFunctionExpression"]': (
      node
    ) => {
      const references = context.sourceCode.getDeclaredVariables(node)[0].references.map(({ identifier }) => identifier);
      const uses = references.filter(({ type }) => type === 'JSXIdentifier');
      const isDefaultExport = references.some(({ parent }) => parent.type === 'ExportDefaultDeclaration');

      if (!isDefaultExport && (uses.length > 1 || /\buse(State|Reducer|Effect)\b/.test(context.sourceCode.getText(node.init)))) {
        context.report({ node: node.id, message: 'Move this component to its own folder in src/components, with a test.' });
      }
    },
  }),
};

export default defineConfig(
  globalIgnores(['dist', 'coverage', 'node_modules']),
  {
    files: ['**/*.{ts,tsx,js}'],
    extends: [
      js.configs.recommended,
      typescriptConfigs.recommended,
      importX.flatConfigs.recommended,
      importX.flatConfigs.typescript,
      react.configs.flat.recommended,
      react.configs.flat['jsx-runtime'],
      reactHooks.configs.flat['recommended-latest'],
      jsxA11y.flatConfigs.recommended,
      reactRefresh.configs.vite(),
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node },
    },
    settings: {
      react: { version: 'detect' },
    },
    rules: {
      '@typescript-eslint/array-type': 'error',
      '@typescript-eslint/no-shadow': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-use-before-define': 'error',
      camelcase: ['error', { properties: 'always' }],
      curly: 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'max-len': ['error', { code: 130, ignoreUrls: true, ignoreStrings: true, ignoreTemplateLiterals: true }],
      'import-x/consistent-type-specifier-style': ['error', 'prefer-top-level'],
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
          pathGroups: [
            { pattern: 'react{,-dom,-dom/**,-router}', group: 'external', position: 'before' },
            { pattern: '*.css', patternOptions: { matchBase: true }, group: 'index', position: 'after' },
          ],
          pathGroupsExcludedImportTypes: ['react'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      // Safari/VoiceOver drops list semantics from lists styled with `list-style: none` unless role="list" is explicit.
      'jsx-a11y/no-redundant-roles': ['error', { ul: ['list'] }],
      'no-restricted-syntax': ['error', ...RESTRICTED_SYNTAX],
      'react/jsx-boolean-value': ['error', 'never'],
      'react/self-closing-comp': 'error',
      'react/no-array-index-key': 'error',
    },
  },
  {
    files: ['src/{components,constants,helpers,screens}/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...RESTRICTED_SYNTAX,
        {
          selector: [
            "Program > VariableDeclaration[kind='const'] > VariableDeclarator[init.type!='ArrowFunctionExpression'] > Identifier.id[name=/^[a-z]/]",
            "Program > VariableDeclaration[kind='const'] > VariableDeclarator > ObjectPattern > Property[shorthand=false] > Identifier.value[name=/^[a-z]/]",
          ].join(', '),
          message: 'Name constants in SCREAMING_SNAKE_CASE.',
        },
      ],
    },
  },
  {
    files: ['src/{components,screens}/**/*.tsx'],
    ignores: ['**/*.test.tsx'],
    plugins: { local: { rules: { 'component-folder': componentFolder } } },
    rules: {
      'local/component-folder': 'error',
    },
  },
  {
    // Holds the helpers the rule above points to.
    files: ['src/helpers/language.ts'],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },
  {
    // Components are left out: they always return JSX.
    files: ['src/**/*.ts', 'src/tests/**/*.tsx'],
    rules: {
      '@typescript-eslint/explicit-module-boundary-types': 'error',
    },
  },
  {
    files: ['src/**/*.test.{ts,tsx}', 'src/tests/**/*.{ts,tsx}'],
    extends: [vitest.configs.recommended],
    rules: {
      'vitest/prefer-called-times': 'error',
      'vitest/valid-expect': ['error', { maxArgs: 2 }],
      'vitest/valid-title': [
        'error',
        { mustNotMatch: { it: ['\\b(when|if|while|unless)\\b', "Put the condition in a describe('given …') block"] } },
      ],
    },
    languageOptions: {
      globals: { ...vitest.environments.env.globals },
    },
  },
  prettierRecommended
);
