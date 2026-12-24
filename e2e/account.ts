import type { Page } from '@playwright/test'

const API_REQUEST = /^https?:\/\/[^/]+\/api\//
export const PROFILE = {
  username: 'Adrien',
  badgeColor: 'green',
  language: 'french',
  memberSince: '2026-12-24T12:00:00Z',
}

export async function openAsMember(page: Page, address: string): Promise<void> {
  await page.route(API_REQUEST, (route) => route.fulfill({ json: PROFILE }))
  await page.goto(address)
}

export async function openAsVisitor(page: Page, address: string): Promise<void> {
  await page.route(API_REQUEST, (route) => route.fulfill({ status: 401, json: {} }))
  await page.goto(address)
}

export async function startSigningIn(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const now = Date.now()
    localStorage.setItem(
      'pending-code',
      JSON.stringify({ email: 'prenom@exemple.fr', sentAt: now }),
    )
    localStorage.setItem('sign-up', String(now))
  })
}
