/**
 * @file Vite build configuration with Figma bridge plugins
 * @module config/vite
 * @category config
 */

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileWriterPlugin } from './vite-plugin-file-writer'
import { figmaBridgePlugin } from './vite-plugin-figma-bridge'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    fileWriterPlugin(),
    figmaBridgePlugin(),
  ],
  resolve: {
    alias: {
      '@schwarzgewalt/library': '/Library',
    },
  },
  server: {
    port: 3003,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor'
          }
          if (id.includes('/engine/DesignSystem/Step4/')) {
            return 'engine-components'
          }
          if (id.includes('/engine/DesignSystem/Step3/')) {
            return 'engine-schematics'
          }
          if (id.includes('/engine/DesignSystem/Step2/') || id.includes('/engine/DesignSystem/Step1/')) {
            return 'engine-tokens'
          }
          if (id.includes('/engine/Style/')) {
            return 'engine-style'
          }
        },
      },
    },
  },
})
