import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import type { HtmlTagDescriptor, Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

const API_ORIGIN = process.env.VITE_DEV_API_ORIGIN ?? 'http://localhost:5080'

const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'))

const PHONE_MODE = 'phone'

type HostingRule = { readonly glob: string; readonly headers: Record<string, string> }

function readSiteHeaders(): Record<string, string> | undefined {
  const file = new URL('../../infra/firebase-hosting.json', import.meta.url)
  const rules: HostingRule[] = JSON.parse(readFileSync(file, 'utf8')).headers
  return rules.find(({ glob }) => glob === '**')?.headers
}

const FEATURE_FILE = /[\\/]src[\\/]features[\\/](?<feature>\w+)[\\/]/

const FIRST_LOAD_FILE = /[\\/]src[\\/](?:main|shared[\\/]i18n[\\/](?:fr|en))\.tsx?$/

type ModuleGraph = {
  readonly getModuleInfo: (
    file: string,
  ) => { readonly code: string | null; readonly importers: readonly string[] } | null
}

const ICON_INDEX = /[\\/]lucide-react\.mjs$/
const ICON_FILE = /\/icons\/[^/]+$/
const ICON_EXPORT = /^export \{(?<names>.+)\} from '\.(?<icon>\/icons\/.+)';$/gm

function iconReaders(index: string, graph: ModuleGraph): ReadonlyMap<string, readonly string[]> {
  const { code, importers = [] } = graph.getModuleInfo(index) ?? {}
  const readersOf = new Map<string, string[]>()
  for (const reader of importers) {
    for (const word of new Set(graph.getModuleInfo(reader)?.code?.match(/\w+/g))) {
      readersOf.set(word, [...(readersOf.get(word) ?? []), reader])
    }
  }
  return new Map(
    [...(code ?? '').matchAll(ICON_EXPORT)].map(({ groups: { names = '', icon = '' } = {} }) => [
      icon,
      (names.match(/(?<=default as )\w+/g) ?? []).flatMap((name) => readersOf.get(name) ?? []),
    ]),
  )
}

function groupByFirstLoad(): (file: string, graph: ModuleGraph) => string {
  let icons: ReadonlyMap<string, readonly string[]> | undefined

  const readersOf = (file: string, graph: ModuleGraph): readonly string[] => {
    const importers = graph.getModuleInfo(file)?.importers ?? []
    const index = importers.find((importer) => ICON_INDEX.test(importer))
    if (index === undefined) return importers
    icons ??= iconReaders(index, graph)
    return icons.get(ICON_FILE.exec(file)?.[0] ?? '') ?? importers
  }

  const isInFirstLoad = (file: string, graph: ModuleGraph): boolean => {
    const files = new Set([file])
    for (const reached of files) {
      if (FIRST_LOAD_FILE.test(reached)) return true
      for (const reader of readersOf(reached, graph)) files.add(reader)
    }
    return false
  }

  return (file, graph) => {
    const feature = FEATURE_FILE.exec(file)?.groups?.feature ?? 'shared'
    return isInFirstLoad(file, graph) ? feature : `${feature}Later`
  }
}

const TEXTS_FILE = /[\\/]shared[\\/]i18n[\\/](?<language>\w+)\.ts$/
const TITLE_FONT = /titan-one-latin-400-normal-[^/]+\.woff2$/
const OPENING_SCRIPT = '<script src="/opening.js"'

function announceFirstFiles(): Plugin {
  return {
    name: 'announce-first-files',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle = {} }) {
        const files = Object.values(bundle)
        const texts = files.flatMap((file) => {
          const source = file.type === 'chunk' ? (file.facadeModuleId ?? '') : ''
          const language = TEXTS_FILE.exec(source)?.groups?.language
          return language === undefined ? [] : [`data-${language}="/${file.fileName}"`]
        })
        const fonts = files
          .filter(({ fileName }) => TITLE_FONT.test(fileName))
          .map(({ fileName }): HtmlTagDescriptor => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              crossorigin: true,
              href: `/${fileName}`,
            },
          }))
        return {
          html: html.replace(OPENING_SCRIPT, [OPENING_SCRIPT, ...texts].join(' ')),
          tags: fonts,
        }
      },
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    announceFirstFiles(),
    mode === PHONE_MODE && basicSsl(),
    VitePWA({
      registerType: 'autoUpdate',
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      manifest: {
        name: "Décaps'",
        short_name: "Décaps'",
        lang: 'fr',
        display: 'standalone',
        id: '/',
        start_url: '/app',
        background_color: '#ffcb24',
        theme_color: '#ffffff',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      injectManifest: {
        globPatterns: [
          '**/*.{js,css,html,svg,png,wasm,woff2}',
          '**/la-factice-blonde-{can50,bottle25}-*.webp',
        ],
        globIgnores: [
          'old-phone.html',
          'assets/oldPhone-*',
          'assets/rubik-{arabic,cyrillic,cyrillic-ext,hebrew}-*',
        ],
      },
    }),
  ],
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(version),
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    rolldownOptions: {
      input: {
        index: fileURLToPath(new URL('index.html', import.meta.url)),
        oldPhone: fileURLToPath(new URL('old-phone.html', import.meta.url)),
      },
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'requests',
              test: /[\\/]@tanstack[\\/]/,
              includeDependenciesRecursively: false,
            },
            {
              name: 'qrCode',
              test: /[\\/](?:uqr|QrCode)[\\/]/,
              includeDependenciesRecursively: false,
            },
            {
              name: groupByFirstLoad(),
              test: /[\\/](?:src[\\/](?:features|shared|styles)|lucide-react)[\\/]/,
              minShareCount: 2,
              includeDependenciesRecursively: false,
            },
          ],
        },
      },
    },
  },
  css: {
    modules: { localsConvention: 'camelCaseOnly' },
  },
  server: {
    host: mode === PHONE_MODE,
    port: mode === PHONE_MODE ? 5185 : 5183,
    strictPort: true,
    proxy: {
      '/api': { target: API_ORIGIN, changeOrigin: true },
      '/.well-known': { target: API_ORIGIN, changeOrigin: true },
    },
  },
  preview: {
    port: 5184,
    strictPort: true,
    headers: readSiteHeaders(),
  },
  test: {
    globals: true,
    environment: 'jsdom',
    testTimeout: 30_000,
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
        'src/sw.ts',
      ],
      reporter: ['text', 'lcov'],
      thresholds: {
        statements: 95,
        branches: 90,
        functions: 95,
        lines: 95,
        perFile: { statements: 80, functions: 80, lines: 80 },
      },
    },
  },
}))
