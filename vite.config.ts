import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const sourceRoot = fileURLToPath(new URL('./src', import.meta.url))

export default defineConfig({
  plugins: [vue()],
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    lib: {
      entry: {
        index: resolve(sourceRoot, 'index.ts'),
        'liquid/index': resolve(sourceRoot, 'liquid/index.ts'),
        'quasar/index': resolve(sourceRoot, 'quasar/index.ts'),
        'catalog/index': resolve(sourceRoot, 'catalog/index.ts'),
        'experimental/index': resolve(sourceRoot, 'experimental/index.ts'),
        'styles-entry': resolve(sourceRoot, 'styles-entry.ts'),
      },
      formats: ['es'],
      cssFileName: 'styles',
    },
    rollupOptions: {
      external: (id) => (
        id === 'vue' ||
        id.startsWith('vue/') ||
        id === 'quasar' ||
        id.startsWith('quasar/')
      ),
      output: {
        preserveModules: true,
        preserveModulesRoot: sourceRoot,
        entryFileNames: '[name].js',
        assetFileNames: '[name][extname]',
      },
    },
  },
})
