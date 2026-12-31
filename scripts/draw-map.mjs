import { writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'
import { presimplify, simplify } from 'topojson-simplify'
import atlas from 'world-atlas/countries-50m.json' with { type: 'json' }
import { COUNTRIES } from '../apps/web/src/shared/domain/country.ts'
import { toMap, MAP_WIDTH } from '../apps/web/src/features/map/projection.ts'

const DRAWING = new URL('../apps/web/src/features/map/world.json', import.meta.url)
const EMPTY_LAND = 'Antarctica'

const EUROPE = {
  northWest: { latitude: 61, longitude: -12 },
  southEast: { latitude: 35, longitude: 25 },
}
const SMALLEST_DETAIL = 30
const FAR_SIMPLER_BY = 70
const SMALLEST_ISLAND = 60

const OTHER_NAMES = {
  'Antigua and Barb.': 'ag',
  'Bosnia and Herz.': 'ba',
  'Br. Indian Ocean Ter.': 'io',
  'British Virgin Is.': 'vg',
  'Cayman Is.': 'ky',
  'Central African Rep.': 'cf',
  'Cabo Verde': 'cv',
  Congo: 'cg',
  'Cook Is.': 'ck',
  "Côte d'Ivoire": 'ci',
  'Dem. Rep. Congo': 'cd',
  'Dominican Rep.': 'do',
  'Eq. Guinea': 'gq',
  'Faeroe Is.': 'fo',
  'Falkland Is.': 'fk',
  'Fr. Polynesia': 'pf',
  'Fr. S. Antarctic Lands': 'tf',
  'Heard I. and McDonald Is.': 'hm',
  'Hong Kong': 'hk',
  Macao: 'mo',
  Macedonia: 'mk',
  'Marshall Is.': 'mh',
  Myanmar: 'mm',
  'N. Mariana Is.': 'mp',
  Palestine: 'ps',
  'Pitcairn Is.': 'pn',
  'S. Geo. and the Is.': 'gs',
  'S. Sudan': 'ss',
  'Saint Helena': 'sh',
  'Saint Lucia': 'lc',
  'Solomon Is.': 'sb',
  'St-Barthélemy': 'bl',
  'St-Martin': 'mf',
  'St. Kitts and Nevis': 'kn',
  'St. Pierre and Miquelon': 'pm',
  'St. Vin. and Gren.': 'vc',
  'São Tomé and Principe': 'st',
  'Trinidad and Tobago': 'tt',
  Turkey: 'tr',
  'Turks and Caicos Is.': 'tc',
  'U.S. Virgin Is.': 'vi',
  'United States of America': 'us',
  'W. Sahara': 'eh',
  Vatican: 'va',
  'Wallis and Futuna Is.': 'wf',
  eSwatini: 'sz',
  Åland: 'ax',
}

const englishNames = new Intl.DisplayNames('en', { type: 'region' })
const codes = new Map(Object.entries(OTHER_NAMES))
for (const code of COUNTRIES) codes.set(englishNames.of(code.toUpperCase()) ?? code, code)

function project(topology) {
  const { scale, translate } = topology.transform
  const arcs = topology.arcs.map((arc) => {
    let [column, row] = [0, 0]
    return arc.map(([right, down]) => {
      column += right
      row += down
      const { x, y } = toMap({
        longitude: column * scale[0] + translate[0],
        latitude: row * scale[1] + translate[1],
      })
      return [x, y]
    })
  })
  return { type: topology.type, objects: topology.objects, arcs }
}

function simplifyFarther(topology) {
  const [start, end] = [toMap(EUROPE.northWest), toMap(EUROPE.southEast)]
  const isNear = ([x, y]) => x > start.x && x < end.x && y > start.y && y < end.y
  const weighed = presimplify(topology)
  const arcs = weighed.arcs.map((arc) =>
    arc.map(([x, y, weight]) => [x, y, isNear([x, y]) ? weight : weight / FAR_SIMPLER_BY]),
  )
  return simplify({ ...weighed, arcs }, SMALLEST_DETAIL)
}

function joinAcrossTheDateLine(ring) {
  let shift = 0
  return ring.map(([x, y], place) => {
    const step = place === 0 ? 0 : x - ring[place - 1][0]
    if (Math.abs(step) > MAP_WIDTH / 2) shift -= Math.sign(step) * MAP_WIDTH
    return [Math.round(x + shift), Math.round(y)]
  })
}

function backOnTheMap(ring) {
  const middle = ring.reduce((sum, [x]) => sum + x, 0) / ring.length
  const shift = Math.floor(middle / MAP_WIDTH) * MAP_WIDTH
  return ring.map(([x, y]) => [x - shift, y])
}

const areaOf = (ring) =>
  Math.abs(
    ring.slice(1).reduce((sum, [x, y], place) => sum + ring[place][0] * y - x * ring[place][1], 0),
  ) / 2

function pathOf(ring) {
  const steps = ring
    .slice(1, -1)
    .map(([x, y], place) => [x - ring[place][0], y - ring[place][1]])
    .filter(([right, down]) => right !== 0 || down !== 0)
  const lines = steps.length === 0 ? '' : `l${steps.flat().join(' ').replaceAll(' -', '-')}`
  return `M${ring[0].join(' ')}${lines}z`
}

function drawCountry({ properties, geometry }) {
  const country = codes.get(properties.name) ?? null
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  const [largest, ...others] = polygons
    .flat()
    .map((ring) => backOnTheMap(joinAcrossTheDateLine(ring)))
    .toSorted((one, other) => areaOf(other) - areaOf(one))
  const rings = [largest, ...others.filter((ring) => areaOf(ring) >= SMALLEST_ISLAND)]
  const [columns, rows] = [0, 1].map((axis) => largest.map((point) => point[axis]))
  return {
    country,
    mainland: {
      left: Math.min(...columns),
      top: Math.min(...rows),
      right: Math.max(...columns),
      bottom: Math.max(...rows),
    },
    shape: rings.map(pathOf).join(''),
  }
}

const world = simplifyFarther(project(atlas))
const drawn = feature(world, world.objects.countries)
  .features.filter(({ geometry, properties }) => geometry && properties.name !== EMPTY_LAND)
  .map(drawCountry)

writeFileSync(DRAWING, `${JSON.stringify(drawn, null, 2)}\n`)
console.log(`${drawn.length} countries drawn`)
