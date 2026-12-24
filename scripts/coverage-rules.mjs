const PACKAGE = /<package [^>]*?\bname="([^"]+)"[^>]*>([\s\S]*?)<\/package>/g
const CLASS = /<class [^>]*?\bfilename="([^"]+)"[^>]*>([\s\S]*?)<\/class>/g
const METHODS = /<methods>([\s\S]*?)<\/methods>/
const STATIC_CONSTRUCTOR = /<method [^>]*?\bname="\.cctor"[^>]*>([\s\S]*?)<\/method>/g
const LINE = /<line [^>]*>/g
const CONDITIONS = /condition-coverage="[^"]*\((\d+)\/(\d+)\)"/

const numberIn = (tag, name) => Number(new RegExp(String.raw`\b${name}="(\d+)"`).exec(tag)?.[1])

function readLine(tag) {
  const [, covered = 0, total = 0] = CONDITIONS.exec(tag) ?? []
  return { hits: numberIn(tag, 'hits'), covered: Number(covered), total: Number(total) }
}

function ownLinesOf(body) {
  const [methods = ''] = METHODS.exec(body) ?? []
  const generated = new Set(
    [...methods.matchAll(STATIC_CONSTRUCTOR)].flatMap(([, lines]) =>
      Array.from(lines.matchAll(LINE), ([tag]) => numberIn(tag, 'number')),
    ),
  )
  return Array.from(body.replace(METHODS, '').matchAll(LINE), ([tag]) => tag).filter(
    (tag) => !generated.has(numberIn(tag, 'number')),
  )
}

const mostCovered = (first, second) => ({
  hits: Math.max(first.hits, second.hits),
  covered: Math.max(first.covered, second.covered),
  total: Math.max(first.total, second.total),
})

function mergeLines(classes) {
  const lines = new Map()
  for (const [, file, body] of classes.matchAll(CLASS)) {
    for (const tag of ownLinesOf(body)) {
      const place = `${file}:${numberIn(tag, 'number')}`
      const line = readLine(tag)
      lines.set(place, mostCovered(lines.get(place) ?? line, line))
    }
  }
  return lines
}

const sum = (values) => values.reduce((total, value) => total + value, 0)

export function readCoverage(xml) {
  return [...xml.matchAll(PACKAGE)].map(([, project, classes]) => {
    const lines = mergeLines(classes)
    const measures = [...lines.values()]
    return {
      project,
      lines: { covered: measures.filter(({ hits }) => hits > 0).length, total: measures.length },
      branches: {
        covered: sum(measures.map(({ covered }) => covered)),
        total: sum(measures.map(({ total }) => total)),
      },
      missed: [...lines]
        .filter(([, { hits, covered, total }]) => hits === 0 || covered < total)
        .map(([place]) => place),
    }
  })
}

export const percentOf = ({ covered, total }) => (total === 0 ? 100 : (100 * covered) / total)

export function findCoverageGaps(coverage, projects, floors) {
  return projects.flatMap((project) => {
    const measured = coverage.find((candidate) => candidate.project === project)
    if (measured === undefined || measured.lines.total === 0) {
      return [`${project}: not measured, no test loads it`]
    }
    return Object.entries(floors)
      .filter(([measure, floor]) => percentOf(measured[measure]) < floor)
      .map(
        ([measure, floor]) =>
          `${project}: ${percentOf(measured[measure]).toFixed(1)} % of ${measure}, ${floor} % expected. Missed: ${measured.missed.join(', ')}`,
      )
  })
}
