import {
  openAllPiles,
  openAsMember,
  openAsVisitor,
  openWithoutNetwork,
  openWithoutServer,
} from './account'

export const SCREENS = [
  ...[
    '/',
    '/privacy',
    '/legal',
    '/app/sign-in',
    '/app/sign-in/code',
    '/app/new-profile',
    '/lucas',
    '/nowhere/else',
  ].map((address) => ({ address, name: address, open: openAsVisitor })),
  ...[
    '/app/collection',
    '/app/collection?layout=list&order=name',
    '/app/collection/sornette',
    '/app/collection/beer-of-a-friend',
    '/app/friends',
    '/app/profile',
    '/app/profile/edit',
    '/app/profile/favorites',
    '/app/members/Lucas',
    '/app/members/Lucas/collection',
    '/app/members/Lucas/comparison',
    '/app/settings',
    '/app/feedback',
    '/app/scan',
  ].map((address) => ({ address, name: address, open: openAsMember })),
  { address: '/app/friends', name: 'all the piles', open: openAllPiles },
  { address: '/app/collection', name: 'no answer', open: openWithoutServer },
  { address: '/app/collection', name: 'no network', open: openWithoutNetwork },
]
