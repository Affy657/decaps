import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { preparePhotos } from './photo-rules.mjs'

const NOT_SIGNED_IN = 'gcloud auth application-default print-access-token'

/** @param {{ failing?: string[], project?: string }} [state] */
function computerWhere({ failing = [], project = 'decaps-test' } = {}) {
  const played = []
  const answers = {
    'gcloud config get project': project,
    'gcloud secrets versions access latest --secret=ConnectionStrings__Decaps --project=decaps-test':
      'Host=database',
    'gcloud secrets versions access latest --secret=Auth__EmailHashKey --project=decaps-test':
      'key',
  }
  return {
    played,
    read: (command) => (failing.includes(command) ? null : (answers[command] ?? 'fine')),
    run: (command, settings) => {
      played.push({ command, settings })
      return !failing.includes(command)
    },
  }
}

const FETCH =
  'dotnet run --no-launch-profile --project apps/api/src/Decaps.Seed -- fetch data/lot-2026-12-29'
const CUT = 'uv run --locked --directory tools/cut-out python -m cut_out ../../data/lot-2026-12-29'

describe('preparePhotos', () => {
  it('downloads the queue with the settings of production, then cuts the beers out', () => {
    const computer = computerWhere()

    preparePhotos('data/lot-2026-12-29', computer)

    assert.deepEqual(computer.played, [
      {
        command: FETCH,
        settings: {
          ConnectionStrings__Decaps: 'Host=database',
          Auth__EmailHashKey: 'key',
          Photos__Bucket: 'decaps-test-member-photos',
        },
      },
      { command: CUT, settings: {} },
    ])
  })

  it('says how to sign in before it downloads anything', () => {
    const computer = computerWhere({ failing: [NOT_SIGNED_IN] })

    assert.throws(
      () => preparePhotos('data/lot-2026-12-29', computer),
      /gcloud auth application-default login/,
    )
    assert.deepEqual(computer.played, [])
  })

  it('names the setting that it cannot read, without the others', () => {
    const secret =
      'gcloud secrets versions access latest --secret=Auth__EmailHashKey --project=decaps-test'
    const computer = computerWhere({ failing: [secret] })

    assert.throws(() => preparePhotos('data/lot-2026-12-29', computer), {
      message: 'Google does not give Auth__EmailHashKey. Sign in again: gcloud auth login',
    })
    assert.deepEqual(computer.played, [])
  })

  it('stops when gcloud has no project', () => {
    const computer = computerWhere({ project: '' })

    assert.throws(() => preparePhotos('data/lot-2026-12-29', computer), /gcloud config set project/)
  })

  it('does not cut an old queue when the download fails', () => {
    const computer = computerWhere({ failing: [FETCH] })

    assert.throws(() => preparePhotos('data/lot-2026-12-29', computer), /the queue/)
    assert.equal(computer.played.length, 1)
  })

  it('says when the cutout fails', () => {
    const computer = computerWhere({ failing: [CUT] })

    assert.throws(() => preparePhotos('data/lot-2026-12-29', computer), /the cutout/)
  })

  for (const folder of [undefined, 'lot', 'data/../lot', 'data/lot & rm', 'apps/web'])
    it(`refuses ${folder} as a batch, which must stay in the folder that Git ignores`, () => {
      assert.throws(() => preparePhotos(folder, computerWhere()), /data\/<batch>/)
    })
})
