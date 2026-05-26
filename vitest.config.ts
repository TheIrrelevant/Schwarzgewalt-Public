/**
 * @file Vitest test runner configuration
 * @module config/vitest
 * @category config
 */

import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts', 'Library/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/core/**', 'src/engine/**', 'src/components/**', 'Library/skills/**'],
      exclude: ['src/**/*.test.ts', 'src/**/*.d.ts', 'Library/**/*.test.ts'],
    },
  },
  resolve: {
    alias: {
      '@': '/src',
      '@schwarzgewalt/library': '/Library',
    },
  },
})
