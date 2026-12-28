import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  checkNothingWaits,
  findReleaseCommit,
  isNewer,
  isReleaseOf,
  nextVersion,
  readChange,
  releaseChangelog,
  releaseNews,
  releaseNotes,
} from './release-rules.mjs'

const HEADER = '# Changelog\n\n'
const HISTORY = '## [0.1.0] - 2026-12-24\n\n### Added\n\n- Before.\n'
const RELEASE = { version: '0.1.1', date: '2026-12-25' }

const podium = { fr: 'Un podium.', en: 'A podium.' }
const bug = { fr: 'Une panne en moins.', en: 'One bug less.' }

const added = { kind: 'added', changelog: 'A podium.', news: podium }
const fixed = { kind: 'fixed', changelog: 'A bug.', news: bug }
const silentFix = { kind: 'fixed', changelog: 'A bug of the admin pages.' }

const read = (change, name = 'a-podium.json') => readChange(name, JSON.stringify(change))

describe('readChange', () => {
  it('returns a change with its news, and one that no member notices', () => {
    assert.deepEqual(read(added), added)
    assert.deepEqual(read(silentFix), silentFix)
  })

  it('names the file that is wrong', () => {
    assert.throws(() => readChange('a-podium.json', '{'), /a-podium\.json/)
    assert.throws(() => read({ ...added, kind: 'new' }), /a-podium\.json.*added, changed/)
  })

  it('refuses a name that is not in lowercase words', () => {
    assert.throws(() => read(added, 'A podium.json'), /A podium\.json/)
    assert.throws(() => read(added, 'podium.md'), /podium\.md/)
  })

  it('refuses a missing text, an empty one or one on several lines', () => {
    assert.throws(() => read({ kind: 'added', news: podium }), /changelog/)
    assert.throws(() => read({ ...added, changelog: ' ' }), /changelog/)
    assert.throws(() => read({ ...added, changelog: 'One.\n- Two.' }), /changelog/)
    assert.throws(() => read({ ...added, news: { fr: 'Un podium.' } }), /news\.en/)
    assert.throws(() => read({ ...added, news: 'A podium.' }), /news\.fr/)
  })

  it('refuses the punctuation that the project does not use', () => {
    assert.throws(() => read({ ...added, changelog: 'A podium \u2014 at last.' }), /changelog/)
    assert.throws(() => read({ ...added, news: { ...podium, en: 'A \u2192 B' } }), /news\.en/)
  })

  it('refuses a field that nothing reads', () => {
    assert.throws(() => read({ ...added, title: 'Podium' }), /title/)
    assert.throws(() => read({ ...added, news: { ...podium, de: 'Ein Podium.' } }), /de/)
  })

  it('refuses news for a removal, which the app has no place for', () => {
    assert.throws(() => read({ ...added, kind: 'removed' }), /changed/)
  })
})

describe('nextVersion', () => {
  it('raises the minor number for a novelty', () => {
    assert.equal(nextVersion('0.1.3', [added]), '0.2.0')
  })

  it('raises the patch number for a fix', () => {
    assert.equal(nextVersion('0.1.3', [fixed]), '0.1.4')
  })

  it('raises the minor number when a novelty comes with a fix', () => {
    assert.equal(nextVersion('1.4.2', [fixed, added]), '1.5.0')
  })

  it('refuses to release nothing', () => {
    assert.throws(() => nextVersion('0.1.0', []), /nothing to release/i)
  })
})

describe('isNewer', () => {
  it('compares each part as a number', () => {
    assert.equal(isNewer('0.10.0', '0.9.4'), true)
    assert.equal(isNewer('1.0.0', '0.9.4'), true)
    assert.equal(isNewer('0.9.4', '0.9.4'), false)
    assert.equal(isNewer('0.8.9', '0.9.4'), false)
  })

  it('refuses a malformed version', () => {
    assert.throws(() => isNewer('v1.0', '0.9.4'), /v1\.0/)
  })
})

describe('releaseChangelog', () => {
  it('writes the changes above the last version, by kind', () => {
    const other = { kind: 'fixed', changelog: 'Another bug.' }
    assert.equal(
      releaseChangelog(HEADER + HISTORY, [fixed, added, other], RELEASE),
      `${HEADER}## [0.1.1] - 2026-12-25\n\n### Added\n\n- A podium.\n\n### Fixed\n\n- A bug.\n- Another bug.\n\n${HISTORY}`,
    )
  })

  it('writes the first version', () => {
    assert.equal(
      releaseChangelog(HEADER, [added], RELEASE),
      `${HEADER}## [0.1.1] - 2026-12-25\n\n### Added\n\n- A podium.\n`,
    )
  })

  it('refuses a version already in the changelog', () => {
    const again = { ...RELEASE, version: '0.1.0' }
    assert.throws(() => releaseChangelog(HEADER + HISTORY, [added], again), /0\.1\.0/)
  })
})

describe('releaseNotes', () => {
  const changelog = `${HEADER}## [0.2.0] - 2026-12-25\n\n### Added\n\n- Two.\n\n${HISTORY}`

  it('returns the entries of one version', () => {
    assert.equal(releaseNotes(changelog, '0.2.0'), '### Added\n\n- Two.')
  })

  it('returns the entries of the oldest version', () => {
    assert.equal(releaseNotes(changelog, '0.1.0'), '### Added\n\n- Before.')
  })

  it('refuses a version that is not in the changelog', () => {
    assert.throws(() => releaseNotes(changelog, '0.3.0'), /0\.3\.0/)
  })
})

describe('releaseNews', () => {
  const nothing = { added: [], changed: [], fixed: [] }
  const first = { version: '0.1.0', date: '2026-12-24', ...nothing, added: [podium] }
  const news = { versions: [first] }

  it('puts the news of the changes first, under their version', () => {
    assert.deepEqual(releaseNews(news, [silentFix, fixed, added], RELEASE), {
      versions: [{ ...RELEASE, ...nothing, added: [podium], fixed: [bug] }, first],
    })
  })

  it('refuses a version whose changes tell the members nothing', () => {
    assert.throws(() => releaseNews(news, [silentFix], RELEASE), /news/)
  })
})

describe('checkNothingWaits', () => {
  it('accepts a version that took every change', () => {
    assert.doesNotThrow(() => checkNothingWaits([]))
  })

  it('names the changes that would go online without a word', () => {
    const waiting = ['changes/a-podium.json', 'changes/a-bug.json']
    assert.throws(() => checkNothingWaits(waiting), /a-podium\.json, changes\/a-bug\.json/)
  })
})

describe('isReleaseOf', () => {
  it('finds the commit of the version', () => {
    assert.equal(isReleaseOf('chore(release): 0.3.0', '0.3.0'), true)
  })

  it('finds it with the number that a squash merge adds', () => {
    assert.equal(isReleaseOf('chore(release): 0.3.0 (#66)', '0.3.0'), true)
  })

  it('refuses another version and another subject', () => {
    assert.equal(isReleaseOf('chore(release): 0.3.0', '0.3.1'), false)
    assert.equal(isReleaseOf('chore(release): 0.3.01', '0.3.0'), false)
    assert.equal(isReleaseOf('fix(api): mend chore(release): 0.3.0 (#66)', '0.3.0'), false)
    assert.equal(isReleaseOf('chore(release): 0.3.0 (#66) and more', '0.3.0'), false)
  })
})

describe('findReleaseCommit', () => {
  const history = [
    'aaa feat(web): merged while the version was tested (#210)',
    'bbb chore(release): 0.3.0',
    'ccc feat(web): in the version (#209)',
    'ddd chore(release): 0.2.0 (#208)',
  ].join('\n')

  it('finds the version behind what was merged after it', () => {
    assert.equal(findReleaseCommit(history, '0.3.0'), 'bbb')
  })

  it('refuses a version that nobody prepared', () => {
    assert.throws(() => findReleaseCommit(history, '0.4.0'), /0\.4\.0 is not on master/)
  })
})
