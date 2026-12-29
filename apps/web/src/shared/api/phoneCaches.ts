export const CATALOG_PHOTOS = 'catalog-photos'
export const MEMBER_PHOTOS = 'member-photos'
export const MEMBER_ANSWERS = 'member-answers'

const CATALOG_PHOTO = /^\/api\/photos\/[^/]+\/[^/]+$/
const PROFILE_PHOTO = /^\/api\/profile-photos\/[^/]+$/
const OWN_PHOTO = /^\/api\/me\/(?:collection\/[^/]+\/formats|extras)\/[^/]+\/photo$/

export function photoCacheOf({ pathname, searchParams }: URL) {
  if (CATALOG_PHOTO.test(pathname)) return CATALOG_PHOTOS
  const isOwn = OWN_PHOTO.test(pathname) && searchParams.has('version')
  return isOwn || PROFILE_PHOTO.test(pathname) ? MEMBER_PHOTOS : null
}
