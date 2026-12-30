import { InstallSuggestion } from '@/features/account/InstallSuggestion'
import { BeerPage } from '@/features/collection/BeerPage'

export const CollectedBeerPage = () => <BeerPage withFirstBeer={<InstallSuggestion />} />
