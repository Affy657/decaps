import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  isNewer,
  isReleaseOf,
  nextVersion,
  releaseChangelog,
  releaseNews,
  releaseNotes,
} from './release-rules.mjs'

const HEADER = '# Changelog\n\n'

function changelogWith(unreleased, history = '') {
  return `${HEADER}## [Unreleased]\n\n${unreleased}${history}`
}

describe('nextVersion', () => {
  it('raises the minor number for a novelty', () => {
    assert.equal(nextVersion('0.1.3', changelogWith('### Added\n\n- A novelty.\n')), '0.2.0')
  })

  it('raises the patch number for a fix', () => {
    assert.equal(nextVersion('0.1.3', changelogWith('### Fixed\n\n- A bug.\n')), '0.1.4')
  })

  it('raises the minor number when a novelty comes with a fix', () => {
    const changelog = changelogWith('### Fixed\n\n- A bug.\n\n### Added\n\n- A novelty.\n')
    assert.equal(nextVersion('1.4.2', changelog), '1.5.0')
  })

  it('refuses to release nothing', () => {
    assert.throws(() => nextVersion('0.1.0', changelogWith('')), /nothing to release/i)
  })

  it('refuses a heading without an entry', () => {
    assert.throws(() => nextVersion('0.1.0', changelogWith('### Added\n')), /nothing to release/i)
  })

  it('refuses an unknown heading', () => {
    const changelog = changelogWith('### New\n\n- A novelty.\n')
    assert.throws(() => nextVersion('0.1.0', changelog), /New/)
  })

  it('ignores the versions already released', () => {
    const history = '\n## [0.1.0] - 2026-12-24\n\n### Added\n\n- Before.\n'
    const changelog = changelogWith('### Fixed\n\n- A bug.\n', history)
    assert.equal(nextVersion('0.1.0', changelog), '0.1.1')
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
  it('dates the pending entries and opens an empty section', () => {
    const changelog = changelogWith('### Added\n\n- A novelty.\n')
    assert.equal(
      releaseChangelog(changelog, '0.1.0', '2026-12-24'),
      `${HEADER}## [Unreleased]\n\n## [0.1.0] - 2026-12-24\n\n### Added\n\n- A novelty.\n`,
    )
  })

  it('refuses a version already in the changelog', () => {
    const changelog = changelogWith('### Added\n\n- A.\n', '\n## [0.1.0] - 2026-12-24\n\n- B.\n')
    assert.throws(() => releaseChangelog(changelog, '0.1.0', '2026-12-25'), /0\.1\.0/)
  })
})

describe('releaseNotes', () => {
  const history =
    '\n## [0.2.0] - 2026-12-25\n\n### Added\n\n- Two.\n\n## [0.1.0] - 2026-12-24\n\n### Added\n\n- One.\n'

  it('returns the entries of one version', () => {
    assert.equal(releaseNotes(changelogWith('', history), '0.2.0'), '### Added\n\n- Two.')
  })

  it('returns the entries of the oldest version', () => {
    assert.equal(releaseNotes(changelogWith('', history), '0.1.0'), '### Added\n\n- One.')
  })

  it('refuses a version that is not in the changelog', () => {
    assert.throws(() => releaseNotes(changelogWith('', history), '0.3.0'), /0\.3\.0/)
  })
})

describe('releaseNews', () => {
  const nothing = { added: [], changed: [], fixed: [] }
  const podium = { fr: 'Un podium.', en: 'A podium.' }
  const changelog = changelogWith('### Fixed\n\n- A bug.\n')
  const release = { version: '0.1.1', date: '2026-12-25' }
  const first = { version: '0.1.0', date: '2026-12-24', ...nothing, added: [podium] }

  it('puts the pending news first, under their version, and empties the pending ones', () => {
    const news = { pending: { ...nothing, fixed: [podium] }, versions: [first] }
    assert.deepEqual(releaseNews(news, changelog, release), {
      pending: nothing,
      versions: [{ ...release, ...nothing, fixed: [podium] }, first],
    })
  })

  it('refuses to hide from the members what the changelog tells', () => {
    const news = { pending: nothing, versions: [first] }
    assert.throws(() => releaseNews(news, changelog, release), /news\.json/)
  })

  it('stays silent about a version that changes nothing for the members', () => {
    const news = { pending: nothing, versions: [first] }
    assert.deepEqual(releaseNews(news, changelogWith(''), release), news)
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
