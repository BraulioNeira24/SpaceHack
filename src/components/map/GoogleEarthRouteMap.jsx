import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { fetchNo2Tiles } from '../../utils/earthEngineApi'
import { loadGoogleMaps } from '../../utils/googleMaps'

function createTileUrl(template, point, zoom) {
  return template.replace('{x}', String(point.x)).replace('{y}', String(point.y)).replace('{z}', String(zoom))
}

export default function GoogleEarthRouteMap({ drawRoute, showStations, routePlan, selectedPorts, hazardNodes = [], stations = [] }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const overlaysRef = useRef([])
  const eeOverlayRef = useRef(null)
  const [error, setError] = useState('')
  const [eeWarning, setEeWarning] = useState('')

  useEffect(() => {
    let mounted = true

    const setupMap = async () => {
      try {
        const google = await loadGoogleMaps()

        if (!mounted || !mapRef.current || mapInstanceRef.current) {
          return
        }

        mapInstanceRef.current = new google.maps.Map(mapRef.current, {
          center: selectedPorts.origin,
          zoom: 6,
          mapTypeId: 'satellite',
          disableDefaultUI: true,
          zoomControl: true,
          heading: 0,
          tilt: 45,
          gestureHandling: 'greedy',
        })

        const originMarker = new google.maps.Marker({
          map: mapInstanceRef.current,
          position: selectedPorts.origin,
          title: selectedPorts.origin.name,
        })
        overlaysRef.current.push(originMarker)

        try {
          const layer = await fetchNo2Tiles()
          const eeOverlay = new google.maps.ImageMapType({
            getTileUrl: (point, zoom) => createTileUrl(layer.tileUrl, point, zoom),
            tileSize: new google.maps.Size(256, 256),
            opacity: 0.45,
            name: layer.layerName,
          })

          mapInstanceRef.current.overlayMapTypes.insertAt(0, eeOverlay)
          eeOverlayRef.current = eeOverlay
        } catch (eeError) {
          setEeWarning(eeError.message)
        }
      } catch (err) {
        setError(err.message)
      }
    }

    setupMap()

    return () => {
      mounted = false
      overlaysRef.current.forEach((item) => {
        if (typeof item.setMap === 'function') {
          item.setMap(null)
        }
      })

      if (mapInstanceRef.current && eeOverlayRef.current) {
        mapInstanceRef.current.overlayMapTypes.removeAt(0)
        eeOverlayRef.current = null
      }

      overlaysRef.current = []
    }
  }, [selectedPorts.origin])

  useEffect(() => {
    if (!drawRoute || !routePlan || !mapInstanceRef.current || !globalThis.google) {
      return
    }

    const google = globalThis.google
    const map = mapInstanceRef.current

    overlaysRef.current.forEach((item) => {
      if (typeof item.setMap === 'function') {
        item.setMap(null)
      }
    })
    overlaysRef.current = []

    const originMarker = new google.maps.Marker({
      map,
      position: selectedPorts.origin,
      title: selectedPorts.origin.name,
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        fillColor: '#22c55e',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2,
        scale: 8,
      },
    })
    overlaysRef.current.push(originMarker)

    hazardNodes.forEach((node) => {
      const circle = new google.maps.Circle({
        map,
        center: node,
        radius: 18000,
        strokeColor: '#ef4444',
        strokeOpacity: 0.9,
        strokeWeight: 2,
        fillColor: '#ef4444',
        fillOpacity: 0.25,
      })
      overlaysRef.current.push(circle)
    })

    const polyline = new google.maps.Polyline({
      map,
      path: routePlan.path,
      strokeColor: '#14b8a6',
      strokeOpacity: 1,
      strokeWeight: 4,
      geodesic: false,
    })
    overlaysRef.current.push(polyline)

    const destinationMarker = new google.maps.Marker({
      map,
      position: selectedPorts.destination,
      title: selectedPorts.destination.name,
    })
    overlaysRef.current.push(destinationMarker)

    const routeInfo = new google.maps.InfoWindow({
      content: `
        <div style="font-family: Segoe UI, sans-serif; min-width: 260px; background: #0b1220; color: #e2e8f0; border: 1px solid #334155; border-radius: 10px; padding: 10px 12px; line-height: 1.4;">
          <strong style="color:#f8fafc;">Calculated Route</strong><br/>
          <span style="color:#93c5fd;">${selectedPorts.origin.name} → ${selectedPorts.destination.name}</span><br/>
          <span>Real distance: ${(routePlan.distanceNm).toFixed(1)} NM</span><br/>
          <span>Transit: ${routePlan.transit.days}d ${routePlan.transit.hours}h</span><br/>
          <span style="color:#5eead4;">Total cargo CO2: ${routePlan.emissions.co2TotalTon.toFixed(1)} t</span>
        </div>
      `,
    })

    polyline.addListener('click', (event) => {
      routeInfo.setPosition(event.latLng)
      routeInfo.open(map)
    })

    const bounds = new google.maps.LatLngBounds()
    routePlan.path.forEach((point) => bounds.extend(point))
    map.fitBounds(bounds)
  }, [drawRoute, routePlan, selectedPorts, hazardNodes])

  useEffect(() => {
    if (!showStations || !routePlan || !mapInstanceRef.current || !globalThis.google) {
      return
    }

    const google = globalThis.google
    const map = mapInstanceRef.current

    stations.forEach((station) => {
      const marker = new google.maps.Marker({
        map,
        position: station,
        title: station.name,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: '#10b981',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
          scale: 8,
        },
      })

      overlaysRef.current.push(marker)
    })
  }, [showStations, routePlan, stations])

  if (error) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-slate-950 text-center p-6">
        <div className="max-w-md border border-rose-500/30 bg-rose-500/10 rounded-xl p-4">
          <h3 className="text-rose-300 font-semibold mb-2">Map unavailable</h3>
          <p className="text-sm text-rose-100">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div ref={mapRef} className="google-map-container absolute inset-0 z-0" />
      {eeWarning ? (
        <div className="absolute bottom-4 right-4 z-[500] max-w-xs rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs text-amber-100">
          Earth Engine unavailable: {eeWarning}
        </div>
      ) : null}
    </>
  )
}

GoogleEarthRouteMap.propTypes = {
  drawRoute: PropTypes.bool.isRequired,
  showStations: PropTypes.bool.isRequired,
  routePlan: PropTypes.shape({
    path: PropTypes.arrayOf(
      PropTypes.shape({
        lat: PropTypes.number.isRequired,
        lng: PropTypes.number.isRequired,
      })
    ),
    distanceNm: PropTypes.number,
    transit: PropTypes.shape({
      days: PropTypes.number,
      hours: PropTypes.number,
    }),
    emissions: PropTypes.shape({
      co2TotalTon: PropTypes.number,
    }),
  }),
  selectedPorts: PropTypes.shape({
    origin: PropTypes.shape({
      lat: PropTypes.number.isRequired,
      lng: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
    }).isRequired,
    destination: PropTypes.shape({
      lat: PropTypes.number.isRequired,
      lng: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,
  hazardNodes: PropTypes.arrayOf(
    PropTypes.shape({
      lat: PropTypes.number.isRequired,
      lng: PropTypes.number.isRequired,
      name: PropTypes.string,
      score: PropTypes.number,
    })
  ),
  stations: PropTypes.arrayOf(
    PropTypes.shape({
      lat: PropTypes.number.isRequired,
      lng: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      capacity: PropTypes.string,
    })
  ),
}

GoogleEarthRouteMap.defaultProps = {
  routePlan: null,
  hazardNodes: [],
  stations: [],
}
