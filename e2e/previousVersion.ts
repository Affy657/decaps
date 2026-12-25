export const PREVIOUS_FOLDER = 'test-results/previous-version'
export const PREVIOUS_ADDRESS = 'http://localhost:5085'

export const PREVIOUS_VERSION_SERVER = {
  command: `node scripts/start-previous-version.mjs ${PREVIOUS_FOLDER} ${PREVIOUS_ADDRESS}`,
  url: `${PREVIOUS_ADDRESS}/api/health`,
  timeout: 180_000,
  reuseExistingServer: false,
} as const
