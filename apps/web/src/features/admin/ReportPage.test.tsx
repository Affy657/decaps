import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { ReportToCheck } from '@/shared/api/client'
import { refusal } from '@/shared/test/answers'
import { clickButton } from './clickButton'
import { openForReview } from './openForReview'
import { reportWith } from './testReviews'

const PHOTO = '/api/profile-photos/one'
const noContent = () => new Response(null, { status: 204 })

function review(report: ReportToCheck = reportWith(), answers = {}) {
  return openForReview(
    '/app/admin/reports/report-1',
    { reports: [report] },
    {
      'PUT /admin/reports/report-1/approval': noContent,
      'PUT /admin/reports/report-1/rejection': noContent,
      ...answers,
    },
  )
}

describe('ReportPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the reported description under the name of its member', async () => {
    const { container } = review()
    expect(await screen.findByRole('heading', { name: 'Profil signalé' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Hugo' })).toBeInTheDocument()
    expect(screen.getByText('Aujourd’hui, description signalée')).toBeInTheDocument()
    expect(screen.getByText('Une description à revoir')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir son profil' })).toHaveAttribute(
      'href',
      '/app/members/Hugo',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows only the reported photo, without the description', async () => {
    const { container } = review(reportWith({ subject: 'photo', photo: PHOTO }))
    expect(await screen.findByText('Aujourd’hui, photo signalée')).toBeInTheDocument()
    expect(container.querySelector('image')).toHaveAttribute('href', PHOTO)
    expect(screen.queryByText('Une description à revoir')).not.toBeInTheDocument()
  })

  it.each([
    { subject: 'photo', effect: /^Sa photo est effacée/ },
    { subject: 'username', effect: /^Un pseudo neutre prend sa place/ },
    { subject: 'description', effect: /^Sa description est effacée/ },
  ] as const)('says what removing the $subject does, then removes it', async (reported) => {
    const { changes, address } = review(reportWith({ subject: reported.subject }))
    await clickButton('Retirer ce contenu')
    const sheet = within(screen.getByRole('dialog', { name: 'Retirer ce contenu ?' }))
    expect(sheet.getByText(reported.effect)).toBeInTheDocument()
    expect(changes()).toEqual([])
    await userEvent.click(sheet.getByRole('button', { name: 'Retirer ce contenu' }))
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([{ route: 'PUT /admin/reports/report-1/approval', body: null }])
  })

  it('ignores the report', async () => {
    const { changes, address } = review()
    await clickButton('Ignorer le signalement')
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([{ route: 'PUT /admin/reports/report-1/rejection', body: null }])
  })

  it('stays on the page when the server refuses', async () => {
    const { address } = review(reportWith(), {
      'PUT /admin/reports/report-1/rejection': refusal(500, 'unexpected'),
    })
    await clickButton('Ignorer le signalement')
    expect(await screen.findByRole('alert')).toHaveTextContent('Un problème est survenu')
    expect(address()).toBe('/app/admin/reports/report-1')
  })

  it('says when the report is already handled', async () => {
    review(reportWith({ id: 'another' }))
    expect(await screen.findByRole('heading', { name: 'C’est déjà traité' })).toBeInTheDocument()
  })
})
