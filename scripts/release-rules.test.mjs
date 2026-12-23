import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isNewer, nextVersion, releaseChangelog, releaseNotes } from './release-rules.mjs'

const HEADER = '# Journal des versions\n\n'

function changelogWith(unreleased, history = '') {
  return `${HEADER}## [Non publié]\n\n${unreleased}${history}`
}

describe('nextVersion', () => {
  it('raises the minor number for a novelty', () => {
    assert.equal(nextVersion('0.1.3', changelogWith('### Ajouté\n\n- Une nouveauté.\n')), '0.2.0')
  })

  it('raises the patch number for a fix', () => {
    assert.equal(nextVersion('0.1.3', changelogWith('### Corrigé\n\n- Un bug.\n')), '0.1.4')
  })

  it('raises the minor number when a novelty comes with a fix', () => {
    const changelog = changelogWith('### Corrigé\n\n- Un bug.\n\n### Ajouté\n\n- Une nouveauté.\n')
    assert.equal(nextVersion('1.4.2', changelog), '1.5.0')
  })

  it('refuses to release nothing', () => {
    assert.throws(() => nextVersion('0.1.0', changelogWith('')), /nothing to release/i)
  })

  it('refuses a heading without an entry', () => {
    assert.throws(() => nextVersion('0.1.0', changelogWith('### Ajouté\n')), /nothing to release/i)
  })

  it('refuses an unknown heading', () => {
    const changelog = changelogWith('### Nouveau\n\n- Une nouveauté.\n')
    assert.throws(() => nextVersion('0.1.0', changelog), /Nouveau/)
  })

  it('ignores the versions already released', () => {
    const history = '\n## [0.1.0] - 2026-12-24\n\n### Ajouté\n\n- Avant.\n'
    const changelog = changelogWith('### Corrigé\n\n- Un bug.\n', history)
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
    const changelog = changelogWith('### Ajouté\n\n- Une nouveauté.\n')
    assert.equal(
      releaseChangelog(changelog, '0.1.0', '2026-12-24'),
      `${HEADER}## [Non publié]\n\n## [0.1.0] - 2026-12-24\n\n### Ajouté\n\n- Une nouveauté.\n`,
    )
  })

  it('refuses a version already in the changelog', () => {
    const changelog = changelogWith('### Ajouté\n\n- A.\n', '\n## [0.1.0] - 2026-12-24\n\n- B.\n')
    assert.throws(() => releaseChangelog(changelog, '0.1.0', '2026-12-25'), /0\.1\.0/)
  })
})

describe('releaseNotes', () => {
  const history =
    '\n## [0.2.0] - 2026-12-25\n\n### Ajouté\n\n- Deux.\n\n## [0.1.0] - 2026-12-24\n\n### Ajouté\n\n- Un.\n'

  it('returns the entries of one version', () => {
    assert.equal(releaseNotes(changelogWith('', history), '0.2.0'), '### Ajouté\n\n- Deux.')
  })

  it('returns the entries of the oldest version', () => {
    assert.equal(releaseNotes(changelogWith('', history), '0.1.0'), '### Ajouté\n\n- Un.')
  })

  it('refuses a version that is not in the changelog', () => {
    assert.throws(() => releaseNotes(changelogWith('', history), '0.3.0'), /0\.3\.0/)
  })
})
