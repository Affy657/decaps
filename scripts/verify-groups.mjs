const SECRETS = ['secrets', 'pnpm run check:secrets']

const RULES = [
  ['script tests', 'pnpm run test:scripts'],
  ['architecture', 'pnpm run check:architecture'],
  ['formatting', 'pnpm run format:check'],
  ['lint', 'pnpm run lint'],
  ['sonar rules', 'pnpm run check:sonar'],
  ['types', 'pnpm run typecheck'],
  ['dead code', 'pnpm run check:dead-code'],
  ['duplication', 'pnpm run check:duplication'],
  ['api formatting', 'pnpm run format:api:check'],
]

export const GROUPS = {
  quick: { parallel: true, steps: [...RULES, SECRETS] },
  rules: {
    parallel: true,
    steps: [
      ...RULES,
      ['tools build', 'dotnet build tools/VisionTest -c Release'],
      ['tools tests', 'pnpm run test:tools'],
    ],
  },
  web: {
    parallel: false,
    steps: [
      ['web tests', 'pnpm run test:coverage'],
      ['web build', 'pnpm run build'],
    ],
  },
  api: {
    parallel: false,
    steps: [
      ['api build and contract', 'dotnet build apps/api/Decaps.slnx -c Release'],
      ['api contract types', 'pnpm run openapi:types:check'],
      ['api tests', 'pnpm run test:api:coverage'],
    ],
  },
  browser: {
    parallel: false,
    steps: [['browser tests', 'pnpm run test:e2e']],
  },
  journeys: {
    parallel: false,
    steps: [['complete journeys', 'pnpm run test:journeys']],
  },
  design: {
    parallel: false,
    steps: [['reference screenshots', 'pnpm run test:design']],
  },
  security: {
    parallel: false,
    steps: [
      SECRETS,
      ['web packages', 'pnpm run check:packages'],
      ['api image', 'pnpm run build:api-image'],
      ['api image scan', 'pnpm run check:image'],
    ],
  },
  infrastructure: {
    parallel: true,
    steps: [
      ['terraform', 'pnpm run check:terraform'],
      ['terraform settings', 'pnpm run check:infrastructure'],
      ['backup and restore', 'pnpm run check:backup'],
    ],
  },
}

export function selectGroups(names) {
  if (names.length === 0) throw new Error(`Choose among: ${Object.keys(GROUPS).join(', ')}`)
  return names.map((name) => {
    const group = GROUPS[name]
    if (group === undefined) throw new Error(`Unknown group: ${name}`)
    return group
  })
}
