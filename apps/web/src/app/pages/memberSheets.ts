import { formatName } from '@/features/collection/formatName'
import type { OwnedBeer } from '@/shared/api/client'
import { capitalized } from '@/shared/capitalized'
import { FLAVORS } from '@/shared/domain/taste'
import { LANGUAGE_NAMES, LANGUAGES, MEMBER_LANGUAGES } from '@/shared/i18n/languages'
import type { PageTexts } from '@/shared/i18n/pageTexts'
import type { Texts } from '@/shared/i18n/texts'
import type { Row, WorkbookSheet } from '@/shared/workbook'
import type { MemberData } from './useMyData'

type SheetTexts = { readonly shared: Texts; readonly page: PageTexts['myData'] }

const cellOf = (text: string | null) => (text === '' ? null : text)

function profileSheet(
  { profile }: MemberData,
  madeAt: Date,
  { shared, page }: SheetTexts,
): WorkbookSheet {
  const { newProfile, editProfile, language } = shared
  const spoken = LANGUAGES.find((code) => MEMBER_LANGUAGES[code] === profile.language)
  return {
    name: page.sheets.profile,
    rows: [
      [
        newProfile.username,
        editProfile.description,
        newProfile.badgeColor,
        language.title,
        page.memberSince,
        page.fileMadeOn,
      ],
      [
        profile.username,
        cellOf(profile.description),
        newProfile.badgeColors[profile.badgeColor],
        spoken === undefined ? null : LANGUAGE_NAMES[spoken],
        new Date(profile.memberSince),
        madeAt,
      ],
    ],
  }
}

function collectionSheet({ collection }: MemberData, { shared, page }: SheetTexts): WorkbookSheet {
  const { beer: names, taste } = shared
  const headings = [
    page.beer,
    page.brand,
    page.variant,
    page.style,
    page.color,
    page.alcohol,
    page.addedOn,
    page.rating,
    page.liked,
    ...FLAVORS.map((flavor) => page.flavor(taste.flavors[flavor])),
    page.favorite,
    page.favoriteFormat,
  ]
  const rowOf = (beer: OwnedBeer): Row => {
    const favorite = collection.favorites.indexOf(beer.id)
    return [
      beer.name,
      cellOf(beer.brand),
      cellOf(beer.variant),
      beer.style && capitalized(names.styles[beer.style]),
      beer.color && names.colors[beer.color],
      beer.alcoholByVolume,
      new Date(beer.addedAt),
      beer.rating,
      beer.liked ? page.yes : null,
      ...FLAVORS.map((flavor) => beer.taste[flavor]),
      favorite === -1 ? null : favorite + 1,
      beer.favoriteFormat && formatName(beer.favoriteFormat, shared),
    ]
  }
  return { name: page.sheets.collection, rows: [headings, ...collection.beers.map(rowOf)] }
}

function formatsSheet({ collection }: MemberData, { shared, page }: SheetTexts): WorkbookSheet {
  const rows = collection.beers.flatMap(({ name, formats }) =>
    formats.map(({ format, addedAt }) => [name, formatName(format, shared), new Date(addedAt)]),
  )
  return { name: page.sheets.formats, rows: [[page.beer, page.format, page.addedOn], ...rows] }
}

function extrasSheet({ extras }: MemberData, { shared, page }: SheetTexts): WorkbookSheet {
  const rows = extras.map(({ extra, addedAt, rating, liked }) => [
    extra.name,
    shared.extras.families[extra.family],
    formatName(extra.format, shared),
    new Date(addedAt),
    rating,
    liked ? page.yes : null,
  ])
  const headings = [page.can, page.family, page.format, page.addedOn, page.rating, page.liked]
  return { name: page.sheets.extras, rows: [headings, ...rows] }
}

export function memberSheets(
  data: MemberData,
  madeAt: Date,
  texts: SheetTexts,
): readonly WorkbookSheet[] {
  return [
    profileSheet(data, madeAt, texts),
    collectionSheet(data, texts),
    formatsSheet(data, texts),
    ...(data.extras.length > 0 ? [extrasSheet(data, texts)] : []),
  ]
}
