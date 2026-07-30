import { setupWorker } from 'msw/browser'
import { handlers } from './handlers/auctions'

export const worker = setupWorker(...handlers)

let startPromise: Promise<ServiceWorkerRegistration | undefined> | null = null

export async function enableMocking() {
  if (typeof window === 'undefined') return

  // Avoid double-start under React StrictMode / HMR.
  if (startPromise) return startPromise

  startPromise = worker
    .start({
      quiet: true,
      onUnhandledRequest(request, print) {
        const url = new URL(request.url)

        // Never warn (and avoid noisy console) for static / third-party assets.
        // Cross-origin passthrough can still fail in SW; we keep those off the API surface.
        if (
          url.origin !== window.location.origin ||
          !url.pathname.startsWith('/api/')
        ) {
          return
        }

        print.warning()
      },
      serviceWorker: {
        url: '/mockServiceWorker.js',
        options: {
          scope: '/',
        },
      },
    })
    .catch((error: unknown) => {
      startPromise = null
      console.error('[MSW] Failed to start', error)
      throw error
    })

  return startPromise
}
