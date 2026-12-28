import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { readChange } from './release-rules.mjs'

const FOLDER = 'changes'
const GUIDE = 'README.md'

export function readWaitingChanges() {
  return readdirSync(FOLDER)
    .filter((name) => name !== GUIDE)
    .toSorted((first, second) => first.localeCompare(second, 'en'))
    .map((name) => {
      const path = join(FOLDER, name)
      return { path, change: readChange(name, readFileSync(path, 'utf8')) }
    })
}
