import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  globalIgnores([
    '.agents/**',
    '.claude/**',
    '.cursor/**',
    '.devin/**',
    'node_modules/**',
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'prisma/**',
    '*.js',
  ]),
  ...nextVitals,
  ...nextTs,
]);

export default eslintConfig;
