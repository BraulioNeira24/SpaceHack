import { importLibrary, setOptions } from '@googlemaps/js-api-loader'

let loaderPromise

export async function loadGoogleMaps() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

  if (!apiKey) {
    throw new Error('VITE_GOOGLE_MAPS_API_KEY was not found. Add it to .env to enable the map.')
  }

  if (!loaderPromise) {
    setOptions({
      apiKey,
      version: 'weekly',
    })

    loaderPromise = Promise.all([importLibrary('maps'), importLibrary('geometry')])
  }

  await loaderPromise
  return globalThis.google
}
