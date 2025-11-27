import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import react from 'eslint-plugin-react'

export default [
  {
    ignores: ['dist', 'build', 'coverage', 'node_modules']
  },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: {
        ...globals.browser,
        ...globals.es2020,
        ...globals.node,
      },
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      // Base recommended rules
      ...js.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,

      // React specific rules
      'react/react-in-jsx-scope': 'off', // Not needed in React 17+
      'react/prop-types': 'off', // If you're not using PropTypes
      'react/jsx-uses-react': 'off',
      'react/jsx-uses-vars': 'error',

      // Variable and code quality rules
      'no-unused-vars': ['error', {
        varsIgnorePattern: '^_',
        argsIgnorePattern: '^_'
      }],
      'no-unused-private-class-members': 'error',
      'no-unreachable': 'error',
      'no-undef': 'error',
      'no-var': 'error',
      'no-console': 'warn',
      'prefer-const': 'error',
      'no-extra-semi': 'error',
      'eqeqeq': ['error', 'always'],
      'no-multi-spaces': 'error',
      'no-debugger': 'warn',

      // Spacing & formatting rules
      'object-curly-spacing': ['error', 'always'],
      'array-bracket-spacing': ['error', 'never'],
      'comma-spacing': ['error', { before: false, after: true }],
      'key-spacing': ['error', { beforeColon: false, afterColon: true, mode: 'strict' }],
      'space-in-parens': ['error', 'never'],
      'space-before-blocks': ['error', 'always'],
      'space-infix-ops': 'error',
      'space-before-function-paren': ['error', { anonymous: 'always', named: 'never', asyncArrow: 'always' }],
      'keyword-spacing': ['error', { before: true, after: true }],
      'no-trailing-spaces': ['error', { skipBlankLines: false, ignoreComments: false }],
      'block-spacing': ['error', 'always'],
      'arrow-spacing': ['error', { before: true, after: true }],
      'semi-spacing': ['error', { before: false, after: true }],

      // JSX spacing rules
      'jsx-quotes': ['error', 'prefer-double'],
      'react/jsx-curly-spacing': ['error', { when: 'never', children: true }],
      'react/jsx-tag-spacing': ['error', { closingSlash: 'never', beforeSelfClosing: 'always', afterOpening: 'never', beforeClosing: 'never' }],
      'react/jsx-indent': ['error', 2],
      'react/jsx-indent-props': ['error', 2],

      // React Hooks rules
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',

      // React Refresh
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true }
      ],
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
  },
]