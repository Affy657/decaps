import { render, screen } from '@testing-library/react'
import type { ComponentType } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { keepLanguageChoice, type Language } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { withApp } from '@/shared/test/withApp'

export async function openTool(Component: ComponentType, language: Language = 'fr') {
  keepLanguageChoice(language)
  const router = createMemoryRouter([{ path: '/', loader: loadPageTexts, Component }])
  const view = render(withApp(<RouterProvider router={router} />, language))
  await screen.findByRole('heading', { level: 1 })
  return view
}
