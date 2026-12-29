import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useTexts } from '@/shared/i18n/useTexts'
import { withTexts } from '@/shared/test/withTexts'
import { withShownName } from './shownName'

function ShownName({ name }: { readonly name: string | null }) {
  const { id, name: shown } = withShownName({ id: 'pipeau', name }, useTexts())
  return <p role="note">{`${id}: ${shown}`}</p>
}

describe('withShownName', () => {
  it('keeps the name of a beer', () => {
    render(withTexts(<ShownName name="Pipeau" />))

    expect(screen.getByRole('note')).toHaveTextContent('pipeau: Pipeau')
  })

  it('says that a beer without a name is still being checked', () => {
    render(withTexts(<ShownName name={null} />))

    expect(screen.getByRole('note')).toHaveTextContent('pipeau: Bière en vérification')
  })
})
