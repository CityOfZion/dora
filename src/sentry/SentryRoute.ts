import { useEffect } from 'react'
import {
  Routes,
  RouteProps,
  createRoutesFromChildren,
  matchRoutes,
  useLocation,
  useNavigationType,
} from 'react-router-dom'
import * as Sentry from '@sentry/react'

/** Sentry will be active only in the production
 *  environment to capture errors and exceptions.
 */

function initSentry() {
  if (import.meta.env.PROD) {
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_KEY,
      environment: import.meta.env.VITE_SENTRY_ENVIRONMENT ?? 'production',
      release: import.meta.env.VITE_LAST_COMMIT || undefined,
      integrations: [
        Sentry.reactRouterV7BrowserTracingIntegration({
          useEffect,
          useLocation,
          useNavigationType,
          createRoutesFromChildren,
          matchRoutes,
        }),
      ],
      tracesSampleRate: 0.1,
    })
  }
}

// Sentry.init must run before Routes is wrapped, otherwise
// withSentryReactRouterV7Routing returns the plain Routes.
initSentry()

type RouteElementProps = Omit<RouteProps, 'component' | ' render'>

const SentryRoutes: React.FC<RouteElementProps> = import.meta.env.PROD
  ? Sentry.withSentryReactRouterV7Routing(Routes)
  : Routes

export { SentryRoutes }
