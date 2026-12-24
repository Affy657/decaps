import { useLocation, useNavigate } from 'react-router'

const FIRST_ENTRY = 'default'

export function useGoBack(fallback: string): () => void {
  const navigate = useNavigate()
  const { key } = useLocation()
  return () => {
    void (key === FIRST_ENTRY ? navigate(fallback) : navigate(-1))
  }
}
