import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    languageOptions: {
      parserOptions: {
        // Root-level config files (this one) and the app's tsup config sit outside any
        // package's tsconfig `include`, so the type-aware rules need a fallback project for
        // them. Anything a tsconfig already covers must NOT be listed here: the service
        // rejects a file claimed twice.
        projectService: {
          allowDefaultProject: [
            '*.mjs',
            'packages/*/tsup.config.ts',
            'packages/*/vitest.config.ts',
          ],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  { ignores: ['**/dist/**', '**/node_modules/**'] },
);
