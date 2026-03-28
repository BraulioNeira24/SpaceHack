import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import {
  getCombinedElectrificationNodes,
  getMaritimeElectrificationNodes,
  getTerrestrialElectrificationNodes,
} from '../../data/establishmentsInsights'
import { fetchNo2Tiles } from '../../utils/earthEngineApi'
import { loadGoogleMaps } from '../../utils/googleMaps'

function resolveLayerNodes(layerMode) {
  if (layerMode === 'maritime') {
    return getMaritimeElectrificationNodes()
  }

  if (layerMode === 'terrestrial') {
    return getTerrestrialElectrificationNodes()
  }

  return getCombinedElectrificationNodes()
}

function createTileUrl(tileTemplate, point, zoom) {
  return tileTemplate
    .replace('{x}', String(point.x))
    .replace('{y}', String(point.y))
    .replace('{z}', String(zoom))
}

export default function GoogleEarthEstablishmentsMap({ layerMode = 'all' }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const overlaysRef = useRef([])
  const eeOverlayRef = useRef(null)
  const [error, setError] = useState('')
  const [eeWarning, setEeWarning] = useState('')

  useEffect(() => {
    let mounted = true

    async function initializeMap() {
      try {
        const google = await loadGoogleMaps()

        if (!mounted || !mapRef.current || mapInstanceRef.current) {
          return
        }

        const map = new google.maps.Map(mapRef.current, {
          center: { lat: -2.45, lng: -79.96 },
          zoom: 9,
          mapTypeId: 'satellite',
          disableDefaultUI: true,
          zoomControl: true,
          heading: 20,
          tilt: 45,
          gestureHandling: 'greedy',
        })
        mapInstanceRef.current = map

        try {
          const layer = await fetchNo2Tiles()
          const tileTemplate = layer.tileUrl
          const eeOverlay = new google.maps.ImageMapType({
            getTileUrl: (point, zoom) => createTileUrl(tileTemplate, point, zoom),
            tileSize: new google.maps.Size(256, 256),
            opacity: 0.35,
            name: layer.layerName,
          })

          map.overlayMapTypes.insertAt(0, eeOverlay)
          eeOverlayRef.current = eeOverlay
        } catch (eeError) {
          setEeWarning(eeError.message)
        }
      } catch (err) {
        setError(err.message)
      }
    }

    initializeMap()

    return () => {
      mounted = false

      overlaysRef.current.forEach((item) => {
        if (typeof item.setMap === 'function') {
          item.setMap(null)
        }
      })
      overlaysRef.current = []

      if (mapInstanceRef.current && eeOverlayRef.current) {
        mapInstanceRef.current.overlayMapTypes.removeAt(0)
        eeOverlayRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!mapInstanceRef.current || !globalThis.google) {
      return
    }

    const map = mapInstanceRef.current
    const google = globalThis.google

    overlaysRef.current.forEach((item) => {
      if (typeof item.setMap === 'function') {
        item.setMap(null)
      }
    })
    overlaysRef.current = []

    const nodes = resolveLayerNodes(layerMode)

    nodes.forEach((node) => {
      const isMaritime = node.mode === 'maritime'
      const color = isMaritime ? '#0ea5e9' : '#f97316'
      const radius = Math.max(1200, node.score * 35)

      const marker = new google.maps.Marker({
        map,
        position: { lat: node.lat, lng: node.lng },
        title: `${node.name} - Score ${node.score}`,
        icon: {
          path: isMaritime ? google.maps.SymbolPath.CIRCLE : google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
          fillColor: color,
          fillOpacity: 0.95,
          strokeColor: '#ffffff',
          strokeWeight: 2,
          scale: isMaritime ? 8 : 7,
        },
      })

      const zone = new google.maps.Circle({
        map,
        center: { lat: node.lat, lng: node.lng },
        radius,
        strokeColor: color,
        strokeOpacity: 0.55,
        strokeWeight: 1,
        fillColor: color,
        fillOpacity: 0.18,
      })

      const maritimeDetail = isMaritime
        ? `<span>Maritime operation: ${node.maritimeOpsIndex}/100</span><br/><span>Base berth: ${node.berth}</span><br/>`
        : `<span>Truck flow: ${node.truckFlowDaily}/day</span><br/><span>Corridor: ${node.corridor}</span><br/>`

      const segmentColor = isMaritime ? '#93c5fd' : '#f97316'
      const info = new google.maps.InfoWindow({
        content: `
          <div style="font-family: Segoe UI, sans-serif; min-width: 270px; background: #0b1220; color: #e2e8f0; border: 1px solid #334155; border-radius: 10px; padding: 10px 12px; line-height: 1.4;">
            <strong style="color: #f8fafc; font-size: 1.05em;">${node.name}</strong><br />
            <span style="color: ${segmentColor}; font-weight: 500;">Segment: ${isMaritime ? 'Maritime' : 'Terrestrial'}</span><br />
            ${maritimeDetail.replace(/<span>/g, `<span style="color: #cbd5e1;">`).replace(/<\/span>/g, '</span>')}
            <span style="color: #5eead4;">Potential score: ${node.score}/100</span><br />
            <span style="color: #f1f5f9;">Recommendation: ${node.recommendation}</span>
          </div>
        `,
      })

      marker.addListener('click', () => info.open({ map, anchor: marker }))

      overlaysRef.current.push(marker, zone)
    })
  }, [layerMode])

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

GoogleEarthEstablishmentsMap.propTypes = {
  layerMode: PropTypes.oneOf(['all', 'maritime', 'terrestrial']),
}
