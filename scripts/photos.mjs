import { spawnSync } from 'node:child_process'
import { preparePhotos } from './photo-rules.mjs'

const computer = {
  read(command) {
    const { status, stdout } = spawnSync(command, {
      shell: true,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    })
    return status === 0 ? stdout.trim() : null
  },
  run(command, settings) {
    const env = { ...process.env, ...settings }
    return spawnSync(command, { shell: true, stdio: 'inherit', env }).status === 0
  },
}

try {
  preparePhotos(process.argv[2], computer)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
