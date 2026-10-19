import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'
import reactHooks from 'eslint-plugin-react-hooks'
import prettier from 'eslint-config-prettier/flat'
import tseslint from 'typescript-eslint'

const eslintConfig = [
  ...nextCoreWebVitals,
  ...tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  prettier,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
      'react/no-unescaped-entities': 'off',
      'jsx-a11y/anchor-is-valid': 'off',
    },
  },
  {
    ignores: ['.next/', 'node_modules/', 'out/', 'build/', 'dist/', '*.config.*'],
  },
]

export default eslintConfig
