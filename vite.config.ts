import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { isAbsolute, resolve } from 'node:path'
import manifest from './asset-hashes.json'

export default defineConfig(({ mode, isPreview }) => ({
  appType: isPreview ? 'mpa' : 'spa',
  publicDir: 'public',
  build: { sourcemap: false, copyPublicDir: false },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'preview-document-routes',
      configurePreviewServer(server) {
        server.middlewares.use((req, _res, next) => {
          const path = req.url?.split('?')[0] ?? ''
          const section = path.split('/')[1]
          const document = req.method === 'GET' || req.method === 'HEAD'
          if (document && req.headers.accept?.includes('text/html') &&
              !path.includes('.') && !['assets', 'audio', 'art', 'fonts'].includes(section)) {
            req.url = '/index.html'
          }
          next()
        })
      },
    },
    {
      name: 'verified-resources',
      apply: 'build',
      generateBundle() {
        const emit = (root: string, files: Record<string, string>) => {
          for (const [fileName, hash] of Object.entries(files)) {
            const source = readFileSync(resolve(root, fileName))
            if (createHash('sha256').update(source).digest('hex') !== hash)
              this.error('Resource mismatch: ' + fileName)
            this.emitFile({ type: 'asset', fileName, source })
          }
        }
        emit('public', manifest.interface)
        if (mode === 'listening') {
          const folder = process.env.NEONVOID_MEDIA_DIR
          if (!folder || !isAbsolute(folder))
            throw new Error('Set NEONVOID_MEDIA_DIR to the authorized absolute test media root')
          emit(folder, manifest.listening)
        }
      },
    },
  ],
}))
