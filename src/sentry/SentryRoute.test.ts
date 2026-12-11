import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as Sentry from '@sentry/react'

vi.mock('@sentry/react', () => ({
  init: vi.fn(),
  reactRouterV7BrowserTracingIntegration: vi.fn(() => ({
    name: 'BrowserTracing',
  })),
  withSentryReactRouterV7Routing: vi.fn(() => 'SentryRoutes'),
}))

const loadModule = async () => {
  vi.resetModules()
  return import('./SentryRoute')
}

describe('SentryRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('initializes Sentry from the Vite env before wrapping Routes in production', async () => {
    vi.stubEnv('PROD', true)
    vi.stubEnv('VITE_SENTRY_KEY', 'https://key@o0.ingest.sentry.io/1')
    vi.stubEnv('VITE_SENTRY_ENVIRONMENT', 'stage')
    vi.stubEnv('VITE_LAST_COMMIT', 'abc1234')
    const { SentryRoutes } = await loadModule()

    expect(Sentry.init).toHaveBeenCalledTimes(1)
    const options = vi.mocked(Sentry.init).mock.calls[0][0]
    expect(options?.dsn).toBe('https://key@o0.ingest.sentry.io/1')
    expect(options?.environment).toBe('stage')
    expect(options?.release).toBe('abc1234')
    expect(options?.tracesSampleRate).toBe(0.1)
    expect(options?.integrations).toEqual([{ name: 'BrowserTracing' }])
    expect(Sentry.reactRouterV7BrowserTracingIntegration).toHaveBeenCalledWith(
      expect.objectContaining({
        useEffect: expect.any(Function),
        useLocation: expect.any(Function),
        useNavigationType: expect.any(Function),
        createRoutesFromChildren: expect.any(Function),
        matchRoutes: expect.any(Function),
      }),
    )
    // The wrapper only instruments Routes if Sentry.init already ran.
    expect(vi.mocked(Sentry.init).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(Sentry.withSentryReactRouterV7Routing).mock
        .invocationCallOrder[0],
    )
    expect(SentryRoutes).toBe('SentryRoutes')
  })

  it('defaults the environment to production and omits an empty release', async () => {
    vi.stubEnv('PROD', true)
    vi.stubEnv('VITE_SENTRY_ENVIRONMENT', undefined)
    vi.stubEnv('VITE_LAST_COMMIT', '')
    await loadModule()

    const options = vi.mocked(Sentry.init).mock.calls[0][0]
    expect(options?.environment).toBe('production')
    expect(options?.release).toBeUndefined()
  })

  it('does nothing outside production', async () => {
    vi.stubEnv('PROD', false)
    vi.stubEnv('VITE_SENTRY_KEY', 'https://key@o0.ingest.sentry.io/1')
    const { SentryRoutes } = await loadModule()

    expect(Sentry.init).not.toHaveBeenCalled()
    expect(Sentry.withSentryReactRouterV7Routing).not.toHaveBeenCalled()
    expect(SentryRoutes).not.toBe('SentryRoutes')
  })
})
