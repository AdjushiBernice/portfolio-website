import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function imagesPlugin(): Plugin {
  let outDir = ''
  let imagesRoot = ''
  const mime: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
    '.svg': 'image/svg+xml',
    '.gif': 'image/gif',
  }

  return {
    name: 'portfolio-images',
    configResolved(config) {
      imagesRoot = path.resolve(config.root, 'images')
      outDir = path.resolve(config.root, config.build.outDir)
    },
    configureServer(server) {
      server.middlewares.use('/images', (req, res, next) => {
        try {
          const raw = decodeURIComponent((req.url ?? '/').split('?')[0]).replace(/^\/+/, '')
          const file = path.resolve(imagesRoot, raw)
          if (file !== imagesRoot && !file.startsWith(imagesRoot + path.sep)) return next()
          if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return next()
          const ext = path.extname(file)
          res.setHeader('Content-Type', mime[ext] ?? mime[ext.toLowerCase()] ?? 'application/octet-stream')
          fs.createReadStream(file).pipe(res)
        } catch {
          next()
        }
      })
    },
    closeBundle() {
      if (!imagesRoot || !fs.existsSync(imagesRoot)) return
      fs.cpSync(imagesRoot, path.join(outDir, 'images'), { recursive: true })
    },
  }
}

export default defineConfig({
  plugins: [react(), imagesPlugin()],
  server: { port: 5173 },
})
