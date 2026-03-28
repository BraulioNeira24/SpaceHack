import portsGeoJsonRaw from './ports-golfo-guayaquil.geojson?raw'

const portsGeoJson = JSON.parse(portsGeoJsonRaw)

export function getPortsForMap() {
  return portsGeoJson.features.map((feature) => {
    const [lng, lat] = feature.geometry.coordinates
    return {
      id: feature.properties.id,
      name: feature.properties.name,
      city: feature.properties.city,
      country: feature.properties.country,
      type: feature.properties.kind,
      unlocode: feature.properties.unlocode,
      trafficScore: feature.properties.traffic_score,
      confidence: feature.properties.confidence,
      lat,
      lng,
    }
  })
}

export function getTopPorts(limit = 3) {
  return [...getPortsForMap()]
    .sort((a, b) => b.trafficScore - a.trafficScore)
    .slice(0, limit)
}
