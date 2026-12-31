const ACCOUNT = 'account'

export const saysAccount = (address: URLSearchParams): boolean => address.has(ACCOUNT)

export const withAccount = (path: string): string => `${path}?${ACCOUNT}=yes`
