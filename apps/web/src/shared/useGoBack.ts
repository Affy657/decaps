import { useLocation, useNavigate } from 'react-router'

const FIRST_ENTRY = 'default'

export function useGoBack(fallback: string): () => void {
  const navigate = useNavigate()
  const { key } = useLocation()
  return key === FIRST_ENTRY ? () => void navigate(fallback) : () => void navigate(-1)
}
