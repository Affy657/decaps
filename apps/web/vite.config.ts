import { fileURLToPath } from 'node:url'
import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

const API_ORIGIN = process.env.VITE_DEV_API_ORIGIN ?? 'http://localhost:5080'

const PHONE_MODE = 'phone'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    mode === PHONE_MODE && basicSsl(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: "Décaps'",
        short_name: "Décaps'",
        lang: 'fr',
        display: 'standalone',
        start_url: '/',
        background_color: '#fff4db',
        theme_color: '#ffb52e',
        icons: [],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  css: {
    modules: { localsConvention: 'camelCaseOnly' },
  },
  server: {
    host: mode === PHONE_MODE,
    port: 5183,
    strictPort: true,
    proxy: {
      '/api': { target: API_ORIGIN, changeOrigin: true },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/shared/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/shared/test/**',
        'src/shared/api/generated/**',
        'src/main.tsx',
      ],
    },
  },
}))
