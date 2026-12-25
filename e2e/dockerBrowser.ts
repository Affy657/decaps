const ADDRESS = 'http://127.0.0.1:3100'

export const DOCKER_BROWSER = {
  wsEndpoint: ADDRESS.replace('http', 'ws'),
  exposeNetwork: '<loopback>',
}

export const DOCKER_BROWSER_SERVER = {
  command: 'docker compose -f compose.browser.yaml up',
  url: ADDRESS,
  timeout: 300_000,
  gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 },
  reuseExistingServer: process.env.CI === undefined,
} as const
