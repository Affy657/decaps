import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { findCoverageGaps, readCoverage } from './coverage-rules.mjs'

const report = (packages) => `<coverage><packages>${packages}</packages></coverage>`

const project = (name, classes) => `<package name="${name}"><classes>${classes}</classes></package>`

const type = (filename, lines) =>
  `<class name="Any" filename="${filename}"><methods /><lines>${lines}</lines></class>`

const line = (number, hits) => `<line number="${number}" hits="${hits}" branch="False" />`

const branch = (number, covered, total) =>
  `<line number="${number}" hits="1" branch="True" condition-coverage="50% (${covered}/${total})" />`

describe('readCoverage', () => {
  it('counts the lines and branches of each project', () => {
    const xml = report(
      project('Decaps.Domain', type('Beer.cs', line(1, 1) + line(2, 0) + branch(3, 1, 2))) +
        project('Decaps.Api', type('Program.cs', line(1, 4))),
    )

    assert.deepEqual(readCoverage(xml), [
      {
        project: 'Decaps.Domain',
        lines: { covered: 2, total: 3 },
        branches: { covered: 1, total: 2 },
        missed: ['Beer.cs:2', 'Beer.cs:3'],
      },
      {
        project: 'Decaps.Api',
        lines: { covered: 1, total: 1 },
        branches: { covered: 0, total: 0 },
        missed: [],
      },
    ])
  })

  it('counts once a line that several classes share', () => {
    const xml = report(
      project(
        'Decaps.Domain',
        type('Beer.cs', line(1, 0) + branch(2, 1, 4)) +
          type('Beer.cs', line(1, 3) + branch(2, 4, 4)),
      ),
    )

    assert.deepEqual(readCoverage(xml), [
      {
        project: 'Decaps.Domain',
        lines: { covered: 2, total: 2 },
        branches: { covered: 4, total: 4 },
        missed: [],
      },
    ])
  })

  it('leaves out the static constructor that C# writes for decimal constants', () => {
    const initializer = `<method name=".cctor" signature="()"><lines>${line(1, 0)}</lines></method>`
    const xml = report(
      project(
        'Decaps.Domain',
        `<class name="Rating" filename="Rating.cs"><methods>${initializer}</methods><lines>${line(1, 0)}${line(2, 1)}</lines></class>`,
      ),
    )

    assert.deepEqual(readCoverage(xml), [
      {
        project: 'Decaps.Domain',
        lines: { covered: 1, total: 1 },
        branches: { covered: 0, total: 0 },
        missed: [],
      },
    ])
  })
})

const measured = (lines, branches) => ({
  project: 'Decaps.Domain',
  lines: { covered: lines, total: 100 },
  branches: { covered: branches, total: 100 },
  missed: ['Beer.cs:2'],
})

describe('findCoverageGaps', () => {
  const floors = { lines: 90, branches: 80 }

  it('accepts a project at the floor', () => {
    assert.deepEqual(findCoverageGaps([measured(90, 80)], ['Decaps.Domain'], floors), [])
  })

  it('names the project, the measure and the missed lines below the floor', () => {
    assert.deepEqual(findCoverageGaps([measured(89, 79)], ['Decaps.Domain'], floors), [
      'Decaps.Domain: 89.0 % of lines, 90 % expected. Missed: Beer.cs:2',
      'Decaps.Domain: 79.0 % of branches, 80 % expected. Missed: Beer.cs:2',
    ])
  })

  it('accepts a project without any branch', () => {
    const flat = { ...measured(100, 0), branches: { covered: 0, total: 0 } }
    assert.deepEqual(findCoverageGaps([flat], ['Decaps.Domain'], floors), [])
  })

  it('refuses a project that no test loads', () => {
    assert.deepEqual(findCoverageGaps([], ['Decaps.Domain'], floors), [
      'Decaps.Domain: not measured, no test loads it',
    ])
  })

  it('refuses a project without any measured line', () => {
    const empty = { ...measured(0, 0), lines: { covered: 0, total: 0 } }
    assert.deepEqual(findCoverageGaps([empty], ['Decaps.Domain'], floors), [
      'Decaps.Domain: not measured, no test loads it',
    ])
  })
})
