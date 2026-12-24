import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

export function readWebFiles(folder) {
  if (!existsSync(join(folder, 'index.html'))) throw new Error(`${folder} has no index.html.`)

  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const path = join(entry.parentPath, entry.name)
      const content = gzipSync(readFileSync(path), { level: 9 })
      return {
        address: `/${relative(folder, path).split(sep).join('/')}`,
        content,
        fingerprint: createHash('sha256').update(content).digest('hex'),
      }
    })
}
