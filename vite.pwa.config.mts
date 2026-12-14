import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

const aqui = (p: string): string => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  root: aqui('./src/pwa'),
  publicDir: aqui('./src/pwa/public'),
  build: { outDir: aqui('./out/pwa'), emptyOutDir: true, target: 'es2022' }
})
