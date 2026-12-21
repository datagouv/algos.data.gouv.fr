import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    vue(),
  ],
  publicDir: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  resolve: {
    dedupe: ['vue'],
  },
  build: {
    lib: {
      entry: fileURLToPath(new URL('rule-form.ts', import.meta.url)),
      formats: ['es'],
      fileName: () => 'rule-form.js',
      cssFileName: 'rule-form',
    },
  },
})
