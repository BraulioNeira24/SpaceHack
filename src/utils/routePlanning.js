const EARTH_RADIUS_KM = 6371
const KM_TO_NM = 0.539956803

const TRANSIT_TABLE = {
  10: { 8: 1, 9: 1, 10: 1, 11: 1, 12: 1, 13: 1, 14: 1, 15: 1, 16: 1, 17: 1, 18: 1, 19: 1, 20: 1, 21: 1, 22: 1, 23: 1, 24: 1, 25: 0, 30: 0 },
  20: { 8: 3, 9: 2, 10: 2, 11: 2, 12: 2, 13: 2, 14: 1, 15: 1, 16: 1, 17: 1, 18: 1, 19: 1, 20: 1, 21: 1, 22: 1, 23: 1, 24: 1, 25: 1, 30: 1 },
  30: { 8: 4, 9: 3, 10: 3, 11: 3, 12: 3, 13: 2, 14: 2, 15: 2, 16: 2, 17: 2, 18: 2, 19: 2, 20: 2, 21: 1, 22: 1, 23: 1, 24: 1, 25: 1, 30: 1 },
  40: { 8: 5, 9: 4, 10: 4, 11: 4, 12: 3, 13: 3, 14: 3, 15: 3, 16: 3, 17: 2, 18: 2, 19: 2, 20: 2, 21: 2, 22: 2, 23: 2, 24: 2, 25: 2, 30: 1 },
  50: { 8: 6, 9: 6, 10: 5, 11: 5, 12: 4, 13: 4, 14: 4, 15: 3, 16: 3, 17: 3, 18: 3, 19: 3, 20: 3, 21: 2, 22: 2, 23: 2, 24: 2, 25: 2, 30: 2 },
  60: { 8: 8, 9: 7, 10: 6, 11: 5, 12: 5, 13: 5, 14: 4, 15: 4, 16: 4, 17: 4, 18: 3, 19: 3, 20: 3, 21: 3, 22: 3, 23: 3, 24: 3, 25: 2, 30: 2 },
  70: { 8: 9, 9: 8, 10: 7, 11: 6, 12: 6, 13: 5, 14: 5, 15: 5, 16: 4, 17: 4, 18: 4, 19: 4, 20: 4, 21: 3, 22: 3, 23: 3, 24: 3, 25: 3, 30: 2 },
  80: { 8: 10, 9: 9, 10: 8, 11: 7, 12: 7, 13: 6, 14: 6, 15: 5, 16: 5, 17: 5, 18: 4, 19: 4, 20: 4, 21: 4, 22: 4, 23: 3, 24: 3, 25: 3, 30: 3 },
  90: { 8: 11, 9: 10, 10: 9, 11: 8, 12: 8, 13: 7, 14: 6, 15: 6, 16: 6, 17: 5, 18: 5, 19: 5, 20: 5, 21: 4, 22: 4, 23: 4, 24: 4, 25: 4, 30: 3 },
  100: { 8: 13, 9: 11, 10: 10, 11: 9, 12: 8, 13: 8, 14: 7, 15: 7, 16: 6, 17: 6, 18: 6, 19: 5, 20: 5, 21: 5, 22: 5, 23: 4, 24: 4, 25: 4, 30: 3 },
  200: { 8: 25, 9: 22, 10: 20, 11: 18, 12: 17, 13: 15, 14: 14, 15: 13, 16: 13, 17: 12, 18: 11, 19: 11, 20: 10, 21: 10, 22: 9, 23: 9, 24: 8, 25: 8, 30: 7 },
  300: { 8: 38, 9: 33, 10: 30, 11: 27, 12: 25, 13: 23, 14: 21, 15: 20, 16: 19, 17: 18, 18: 17, 19: 16, 20: 15, 21: 14, 22: 14, 23: 13, 24: 13, 25: 12, 30: 10 },
  400: { 8: 50, 9: 44, 10: 40, 11: 36, 12: 33, 13: 31, 14: 29, 15: 27, 16: 25, 17: 24, 18: 22, 19: 21, 20: 20, 21: 19, 22: 18, 23: 17, 24: 17, 25: 16, 30: 13 },
  500: { 8: 63, 9: 56, 10: 50, 11: 45, 12: 42, 13: 38, 14: 36, 15: 33, 16: 31, 17: 29, 18: 28, 19: 26, 20: 25, 21: 24, 22: 23, 23: 22, 24: 21, 25: 20, 30: 17 },
  600: { 8: 75, 9: 67, 10: 60, 11: 55, 12: 50, 13: 46, 14: 43, 15: 40, 16: 38, 17: 35, 18: 33, 19: 32, 20: 30, 21: 29, 22: 27, 23: 26, 24: 25, 25: 24, 30: 20 },
  700: { 8: 88, 9: 78, 10: 70, 11: 64, 12: 58, 13: 54, 14: 50, 15: 47, 16: 44, 17: 41, 18: 39, 19: 37, 20: 35, 21: 33, 22: 32, 23: 30, 24: 29, 25: 28, 30: 23 },
  800: { 8: 100, 9: 89, 10: 80, 11: 73, 12: 67, 13: 62, 14: 57, 15: 53, 16: 50, 17: 47, 18: 44, 19: 42, 20: 40, 21: 38, 22: 36, 23: 35, 24: 33, 25: 32, 30: 27 },
  900: { 8: 113, 9: 100, 10: 90, 11: 82, 12: 75, 13: 69, 14: 64, 15: 60, 16: 56, 17: 53, 18: 50, 19: 47, 20: 45, 21: 43, 22: 41, 23: 39, 24: 38, 25: 36, 30: 30 },
  1000: { 8: 125, 9: 111, 10: 100, 11: 91, 12: 83, 13: 77, 14: 71, 15: 67, 16: 63, 17: 59, 18: 56, 19: 53, 20: 50, 21: 48, 22: 45, 23: 43, 24: 42, 25: 40, 30: 33 },
  2000: { 8: 250, 9: 222, 10: 200, 11: 182, 12: 167, 13: 154, 14: 143, 15: 133, 16: 125, 17: 118, 18: 111, 19: 105, 20: 100, 21: 95, 22: 91, 23: 87, 24: 83, 25: 80, 30: 67 },
  3000: { 8: 375, 9: 333, 10: 300, 11: 273, 12: 250, 13: 231, 14: 214, 15: 200, 16: 188, 17: 176, 18: 167, 19: 158, 20: 150, 21: 143, 22: 136, 23: 130, 24: 125, 25: 120, 30: 100 },
  4000: { 8: 500, 9: 444, 10: 400, 11: 364, 12: 333, 13: 308, 14: 286, 15: 267, 16: 250, 17: 235, 18: 222, 19: 211, 20: 200, 21: 190, 22: 182, 23: 174, 24: 167, 25: 160, 30: 133 },
  5000: { 8: 625, 9: 556, 10: 500, 11: 455, 12: 417, 13: 385, 14: 357, 15: 333, 16: 313, 17: 294, 18: 278, 19: 263, 20: 250, 21: 238, 22: 227, 23: 217, 24: 208, 25: 200, 30: 167 },
  6000: { 8: 750, 9: 667, 10: 600, 11: 545, 12: 500, 13: 462, 14: 429, 15: 400, 16: 375, 17: 353, 18: 333, 19: 316, 20: 300, 21: 286, 22: 273, 23: 261, 24: 250, 25: 240, 30: 200 },
}

const TRANSIT_DISTANCES = Object.keys(TRANSIT_TABLE)
  .map(Number)
  .sort((a, b) => a - b)

const TRANSIT_SPEEDS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 30]

export const SHIP_LIBRARY = {
  containership: {
    label: 'Containership',
    co2nm: 0.4944,
    dayRate: 32000,
    fuelNm: 0.065,
    portFee: 18000,
    sizes: [
      { id: 'feeder', label: 'Small feeder', dwt: 7000, factor: 0.66, capacity: 8000, ciiClass: 'C' },
      { id: 'mediano', label: 'Medium feeder', dwt: 12000, factor: 0.68, capacity: 13000, ciiClass: 'C' },
      { id: 'panamax', label: 'Panamax', dwt: 30000, factor: 0.58, capacity: 35000, ciiClass: 'B' },
      { id: 'post-panamax', label: 'Post-Panamax', dwt: 60000, factor: 0.51, capacity: 65000, ciiClass: 'B' },
      { id: 'neo-panamax', label: 'Neo-Panamax', dwt: 100000, factor: 0.45, capacity: 100000, ciiClass: 'A' },
      { id: 'ulcv', label: 'ULCV', dwt: 180000, factor: 0.39, capacity: 200000, ciiClass: 'A' },
    ],
  },
  bulk: {
    label: 'Bulk carrier',
    co2nm: 0.3235,
    dayRate: 26000,
    fuelNm: 0.055,
    portFee: 15000,
    sizes: [
      { id: 'handysize', label: 'Handysize', dwt: 7000, factor: 0.8, capacity: 8000, ciiClass: 'C' },
      { id: 'handymax', label: 'Handymax', dwt: 15000, factor: 0.7, capacity: 18000, ciiClass: 'B' },
      { id: 'supramax', label: 'Supramax', dwt: 55000, factor: 0.55, capacity: 55000, ciiClass: 'B' },
      { id: 'panamax', label: 'Panamax', dwt: 70000, factor: 0.45, capacity: 72000, ciiClass: 'A' },
      { id: 'capesize', label: 'Capesize', dwt: 180000, factor: 0.38, capacity: 180000, ciiClass: 'A' },
    ],
  },
  tanker: {
    label: 'Tanker',
    co2nm: 0.3929,
    dayRate: 30000,
    fuelNm: 0.07,
    portFee: 20000,
    sizes: [
      { id: 'mr', label: 'Handy / MR', dwt: 12000, factor: 0.9, capacity: 18000, ciiClass: 'C' },
      { id: 'aframax', label: 'Aframax / LR2', dwt: 90000, factor: 0.5, capacity: 90000, ciiClass: 'B' },
      { id: 'vlcc', label: 'VLCC', dwt: 280000, factor: 0.38, capacity: 280000, ciiClass: 'A' },
    ],
  },
  general: {
    label: 'General cargo',
    co2nm: 0.2314,
    dayRate: 28000,
    fuelNm: 0.072,
    portFee: 17000,
    sizes: [
      { id: 'small', label: 'Small', dwt: 1500, factor: 1.2, capacity: 2500, ciiClass: 'D' },
      { id: 'medium', label: 'Medium', dwt: 8000, factor: 0.65, capacity: 10000, ciiClass: 'C' },
      { id: 'large', label: 'Large', dwt: 25000, factor: 0.45, capacity: 25000, ciiClass: 'B' },
    ],
  },
  lng: {
    label: 'LNG carrier',
    co2nm: 0.7508,
    dayRate: 36000,
    fuelNm: 0.078,
    portFee: 22000,
    sizes: [
      { id: 'small', label: 'Small LNG', dwt: 5000, factor: 1.8 },
      { id: 'conventional', label: 'Conventional LNG', dwt: 80000, factor: 0.95 },
    ],
  },
  gas: {
    label: 'Gas carrier',
    co2nm: 0.3199,
    dayRate: 30000,
    fuelNm: 0.066,
    portFee: 17500,
    sizes: [
      { id: 'small', label: 'Small gas', dwt: 5000, factor: 1.4 },
      { id: 'large', label: 'Large gas', dwt: 50000, factor: 0.8 },
    ],
  },
  refrig: {
    label: 'Refrigerated cargo',
    co2nm: 0.2766,
    dayRate: 29000,
    fuelNm: 0.062,
    portFee: 16000,
    sizes: [{ id: 'reefer', label: 'Standard reefer', dwt: 12000, factor: 0.85, capacity: 12000, ciiClass: 'B' }],
  },
  roro: {
    label: 'Ro-Ro cargo',
    co2nm: 0.371,
    dayRate: 27000,
    fuelNm: 0.06,
    portFee: 15500,
    sizes: [{ id: 'roro', label: 'Standard Ro-Ro', dwt: 15000, factor: 0.9, capacity: 5000, ciiClass: 'C' }],
  },
}

export const SHIP_COLORS = {
  containership: '#4ade80',
  bulk: '#60a5fa',
  tanker: '#fbbf24',
  general: '#a3e635',
  refrig: '#c084fc',
  roro: '#fb923c',
  lng: '#f87171',
  gas: '#38bdf8',
}

function toRadians(value) {
  return (value * Math.PI) / 180
}

function interpolateValue(v00, v10, v01, v11, tx, ty) {
  return v00 * (1 - tx) * (1 - ty) + v10 * tx * (1 - ty) + v01 * (1 - tx) * ty + v11 * tx * ty
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function haversineDistanceKm(a, b) {
  const dLat = toRadians(b.lat - a.lat)
  const dLng = toRadians(b.lng - a.lng)

  const lat1 = toRadians(a.lat)
  const lat2 = toRadians(b.lat)

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2)

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

export function getRouteDistanceKm(path) {
  if (path.length < 2) {
    return 0
  }

  let total = 0
  for (let i = 1; i < path.length; i += 1) {
    total += haversineDistanceKm(path[i - 1], path[i])
  }

  return total
}

export function getRouteDistanceNm(path) {
  return getRouteDistanceKm(path) * KM_TO_NM
}

function getBoundingPair(values, target) {
  let low = values[0]
  let high = values[values.length - 1]

  for (let i = 0; i < values.length - 1; i += 1) {
    if (values[i] <= target && values[i + 1] >= target) {
      low = values[i]
      high = values[i + 1]
      break
    }
  }

  return [low, high]
}

export function lookupTransitHours(distanceNm, speedKt) {
  const dist = clamp(distanceNm, TRANSIT_DISTANCES[0], TRANSIT_DISTANCES.at(-1))
  const speed = clamp(speedKt, TRANSIT_SPEEDS[0], TRANSIT_SPEEDS.at(-1))

  const [d0, d1] = getBoundingPair(TRANSIT_DISTANCES, dist)
  const [s0, s1] = getBoundingPair(TRANSIT_SPEEDS, speed)

  const q00 = TRANSIT_TABLE[d0]?.[s0] ?? 0
  const q10 = TRANSIT_TABLE[d1]?.[s0] ?? 0
  const q01 = TRANSIT_TABLE[d0]?.[s1] ?? 0
  const q11 = TRANSIT_TABLE[d1]?.[s1] ?? 0

  const td = d1 === d0 ? 0 : (dist - d0) / (d1 - d0)
  const ts = s1 === s0 ? 0 : (speed - s0) / (s1 - s0)

  return Math.round(interpolateValue(q00, q10, q01, q11, td, ts))
}

export function formatTransit(totalHours) {
  const days = Math.floor(totalHours / 24)
  const hours = Math.round(totalHours % 24)
  return { days, hours, total: Math.round(totalHours) }
}

export function calcCII(co2TripTon, dwt, distanceNm) {
  const aer = (co2TripTon * 1e6) / Math.max(1, dwt * distanceNm)

  if (aer < 3) {
    return { aer, rating: 'A', message: 'Qualified green corridor - very efficient.' }
  }

  if (aer < 4) {
    return { aer, rating: 'B', message: 'Good - meets IMO 2023 regulation.' }
  }

  if (aer < 5.5) {
    return { aer, rating: 'C', message: 'Moderate - improvement plan recommended.' }
  }

  if (aer < 7) {
    return { aer, rating: 'D', message: 'Low - requires IMO corrective plan.' }
  }

  return { aer, rating: 'E', message: 'Deficient - mandatory corrective plan.' }
}

export function getShipTypes() {
  return Object.entries(SHIP_LIBRARY).map(([id, ship]) => ({ id, label: ship.label }))
}

export function getShipSizes(shipType) {
  return SHIP_LIBRARY[shipType]?.sizes ?? []
}

function getRequiredShips(cargoTon, capacityTon) {
  return Math.max(1, Math.ceil(cargoTon / Math.max(1, capacityTon)))
}

function getShipSelection(shipType, shipSizeId) {
  const typeData = SHIP_LIBRARY[shipType] ?? SHIP_LIBRARY.containership
  const sizeData = typeData.sizes.find((item) => item.id === shipSizeId) ?? typeData.sizes[0]

  return { typeData, sizeData }
}

export function getDecisionModeLabel(mode) {
  if (mode === 'cost') {
    return 'Total cost (USD)'
  }

  if (mode === 'balanced') {
    return 'Balanced index (lower is better)'
  }

  return 'Total CO2 (t)'
}

function getDecisionMetricUnit(mode) {
  if (mode === 'cost') {
    return 'USD'
  }

  if (mode === 'balanced') {
    return 'pts'
  }

  return 't'
}

function metricFromMode(option, mode) {
  if (mode === 'cost') {
    return option.totalCost
  }

  if (mode === 'balanced') {
    return option.score
  }

  return option.totalTon
}

function computeOption(distanceNm, cargoTon, speedKt, shipType, sizeData, decision = {}) {
  const ship = SHIP_LIBRARY[shipType] ?? SHIP_LIBRARY.containership
  const capacity = sizeData.capacity ?? sizeData.dwt
  const requiredShips = getRequiredShips(cargoTon, capacity)

  const co2PerNm = ship.co2nm * sizeData.factor
  const co2TripTon = co2PerNm * distanceNm
  const totalTon = co2TripTon * requiredShips
  const co2PerCargoKg = (totalTon / Math.max(1, cargoTon)) * 1000

  const maxCapacity = ship.sizes.at(-1)?.capacity ?? ship.sizes.at(-1)?.dwt ?? capacity
  const sizeScale = 0.7 + 0.9 * (capacity / Math.max(1, maxCapacity))
  const speedScale = Math.pow(Math.max(1, speedKt) / 13, 3)

  const bunkerUsdPerTon = decision.bunkerUsdPerTon ?? 650
  const carbonUsdPerTon = decision.carbonUsdPerTon ?? 0

  const fuelTon = (ship.fuelNm ?? 0.06) * sizeScale * distanceNm * speedScale
  const fuelCost = fuelTon * bunkerUsdPerTon
  const days = distanceNm / (Math.max(1, speedKt) * 24)
  const charterCost = (ship.dayRate ?? 28000) * sizeScale * days
  const portCost = (ship.portFee ?? 16000) * sizeScale
  const tripCost = fuelCost + charterCost + portCost
  const totalCost = tripCost * requiredShips + totalTon * carbonUsdPerTon

  return {
    shipType,
    shipLabel: ship.label,
    sizeId: sizeData.id,
    sizeLabel: sizeData.label,
    dwt: sizeData.dwt,
    capacity,
    ciiClass: sizeData.ciiClass,
    requiredShips,
    co2PerNm,
    co2TripTon,
    totalTon,
    co2PerCargoKg,
    days,
    fuelTon,
    fuelCost,
    charterCost,
    portCost,
    tripCost,
    totalCost,
    sizeScale,
  }
}

function scoreOptions(options, mode = 'co2', budgetUsd = 0) {
  const mins = {
    co2: Math.min(...options.map((o) => o.totalTon)),
    cost: Math.min(...options.map((o) => o.totalCost)),
    days: Math.min(...options.map((o) => o.days)),
  }

  const maxs = {
    co2: Math.max(...options.map((o) => o.totalTon)),
    cost: Math.max(...options.map((o) => o.totalCost)),
    days: Math.max(...options.map((o) => o.days)),
  }

  const normalize = (value, min, max) => {
    if (max === min) {
      return 0
    }
    return (value - min) / (max - min)
  }

  return options.map((option) => {
    const overBudget = Math.max(0, budgetUsd > 0 ? option.totalCost - budgetUsd : 0)
    const nco2 = normalize(option.totalTon, mins.co2, maxs.co2)
    const ncost = normalize(option.totalCost, mins.cost, maxs.cost)
    const ndays = normalize(option.days, mins.days, maxs.days)
    const budgetPenalty = budgetUsd > 0 ? overBudget / Math.max(1, budgetUsd) : 0

    let score
    if (mode === 'cost') {
      score = option.totalCost + overBudget * 6
    } else if (mode === 'balanced') {
      score = 0.45 * nco2 + 0.4 * ncost + 0.15 * ndays + budgetPenalty
    } else {
      score = option.totalTon + overBudget * 0.2
    }

    return {
      ...option,
      score,
      overBudget,
    }
  })
}

const GULF_EXIT_POINT = { lat: -2.98, lng: -80.43 }

const MARITIME_CORRIDORS = {
  'pa-balboa': [
    { lat: -2.2, lng: -81.15 },
    { lat: 0.6, lng: -81.6 },
    { lat: 3.4, lng: -81.35 },
    { lat: 6.4, lng: -80.8 },
    { lat: 8.55, lng: -80 },
  ],
  'co-buenaventura': [
    { lat: -2.2, lng: -81.15 },
    { lat: -0.3, lng: -81.55 },
    { lat: 1.9, lng: -81.05 },
    { lat: 3.35, lng: -79.95 },
  ],
  'pe-callao': [
    { lat: -3.8, lng: -81.05 },
    { lat: -6.8, lng: -81.4 },
    { lat: -9.8, lng: -80.95 },
    { lat: -11.4, lng: -79.65 },
  ],
  'mx-manzanillo': [
    { lat: -2.2, lng: -81.15 },
    { lat: 1.7, lng: -82 },
    { lat: 5.4, lng: -84 },
    { lat: 9.1, lng: -86.2 },
    { lat: 13.8, lng: -92.4 },
    { lat: 17.4, lng: -101.1 },
  ],
}

function normalizeRouteKey(destination) {
  if (destination?.id) {
    return destination.id
  }

  const name = String(destination?.name ?? '').toLowerCase()
  if (name.includes('balboa') || name.includes('panama')) {
    return 'pa-balboa'
  }
  if (name.includes('callao')) {
    return 'pe-callao'
  }
  if (name.includes('buenaventura')) {
    return 'co-buenaventura'
  }
  if (name.includes('manzanillo')) {
    return 'mx-manzanillo'
  }

  return null
}

function buildFallbackOceanPath(origin, destination, lateralShift) {
  const offshoreLng = Math.min(origin.lng, destination.lng) - 1.6 - lateralShift
  const firstLat = origin.lat < destination.lat ? origin.lat + 0.5 : origin.lat - 0.5
  const secondLat = destination.lat > origin.lat ? destination.lat - 0.6 : destination.lat + 0.6

  return [
    { lat: firstLat, lng: offshoreLng },
    { lat: secondLat, lng: offshoreLng },
  ]
}

export function buildMaritimeRoute(origin, destination, avoidNodes = []) {
  const midLng = (origin.lng + destination.lng) / 2

  const riskBias = avoidNodes.reduce((acc, node) => {
    const lngDistance = Math.abs(node.lng - midLng)
    if (lngDistance < 1.2) {
      return acc + (1.2 - lngDistance) * (node.score ? node.score / 100 : 1)
    }
    return acc
  }, 0)

  const lateralShift = clamp(riskBias * 0.12, 0, 1.4)
  const routeKey = normalizeRouteKey(destination)
  const corridor = MARITIME_CORRIDORS[routeKey]
  const waypoints = corridor
    ? corridor.map((point) => ({ ...point, lng: point.lng - lateralShift * 0.2 }))
    : buildFallbackOceanPath(origin, destination, lateralShift)

  const needExit = haversineDistanceKm(origin, GULF_EXIT_POINT) > 35
  const route = [origin]

  if (needExit) {
    route.push(GULF_EXIT_POINT)
  }

  return [...route, ...waypoints, destination]
}

export function getShipRecommendation(distanceNm, cargoTon, sortBy = 'co2t') {
  const candidates = []

  Object.entries(SHIP_LIBRARY).forEach(([shipType, ship]) => {
    ship.sizes.forEach((size) => {
      const co2PerNm = ship.co2nm * size.factor
      const requiredShips = getRequiredShips(cargoTon, size.capacity ?? size.dwt)
      const co2TripTon = co2PerNm * distanceNm
      const co2TotalTon = co2TripTon * requiredShips
      const co2PerCargoKg = (co2TotalTon / Math.max(1, cargoTon)) * 1000
      const cii = calcCII(co2TripTon, size.dwt, distanceNm)
      const ciiRank = { A: 1, B: 2, C: 3, D: 4, E: 5 }[cii.rating]

      candidates.push({
        shipType,
        shipLabel: ship.label,
        shipSizeId: size.id,
        shipSizeLabel: size.label,
        dwt: size.dwt,
        capacity: size.capacity ?? size.dwt,
        requiredShips,
        co2PerNm,
        co2TripTon,
        co2TotalTon,
        co2PerCargoKg,
        cii,
        ciiRank,
      })
    })
  })

  if (sortBy === 'co2nm') {
    candidates.sort((a, b) => a.co2PerNm - b.co2PerNm)
  } else if (sortBy === 'cii') {
    candidates.sort((a, b) => a.ciiRank - b.ciiRank || a.co2PerCargoKg - b.co2PerCargoKg)
  } else {
    candidates.sort((a, b) => a.co2PerCargoKg - b.co2PerCargoKg)
  }

  return candidates.slice(0, 3)
}

export function getFleetAlert(cargoTon, shipType, shipSizeId) {
  const { sizeData } = getShipSelection(shipType, shipSizeId)
  const capacity = sizeData.capacity ?? sizeData.dwt
  const requiredShips = getRequiredShips(cargoTon, capacity)

  if (cargoTon <= capacity) {
    return {
      active: false,
      requiredShips,
      capacity,
      message: 'The cargo fits in a single vessel of this size.',
    }
  }

  return {
    active: true,
    requiredShips,
    capacity,
    message: `Your cargo (${Math.round(cargoTon).toLocaleString('en-US')} t) exceeds this vessel's capacity (${Math.round(
      capacity
    ).toLocaleString('en-US')} t). You need ${requiredShips} vessels to complete the transport.`,
  }
}

export function getShipTypeComparison(distanceNm, cargoTon, decision = {}) {
  const mode = decision.mode ?? 'co2'
  const budgetUsd = decision.budgetUsd ?? 0
  const comparison = []

  Object.entries(SHIP_LIBRARY).forEach(([shipType, ship]) => {
    const options = ship.sizes.map((size) => computeOption(distanceNm, cargoTon, decision.speedKt ?? 13, shipType, size, decision))
    const scored = scoreOptions(options, mode, budgetUsd)
    const best = scored.reduce((a, b) => (a.score <= b.score ? a : b))

    if (best) {
      comparison.push(best)
    }
  })

  return comparison
    .map((item) => ({
      shipType: item.shipType,
      shipLabel: item.shipLabel,
      sizeLabel: item.sizeLabel,
      ciiClass: item.ciiClass ?? calcCII(item.co2TripTon, item.dwt, distanceNm).rating,
      requiredShips: item.requiredShips,
      totalTon: item.totalTon,
      totalCost: item.totalCost,
      score: item.score,
      compareValue: metricFromMode(item, mode),
      compareUnit: getDecisionMetricUnit(mode),
      color: SHIP_COLORS[item.shipType] ?? '#4ade80',
    }))
    .sort((a, b) => a.compareValue - b.compareValue)
}

export function getBestShipOption(distanceNm, cargoTon, currentSelection, decision = {}) {
  const mode = decision.mode ?? 'co2'
  const budgetUsd = decision.budgetUsd ?? 0
  const candidates = getShipRecommendation(distanceNm, cargoTon, 'co2t')
  const allCandidates = []

  Object.entries(SHIP_LIBRARY).forEach(([shipType, ship]) => {
    ship.sizes.forEach((size) => {
      allCandidates.push(computeOption(distanceNm, cargoTon, decision.speedKt ?? 13, shipType, size, decision))
    })
  })

  const scored = scoreOptions(allCandidates, mode, budgetUsd)
  const sorted = scored.toSorted((a, b) => a.score - b.score)
  const best = sorted[0]
  const worst = sorted.at(-1)

  const current = sorted.find((item) => item.shipType === currentSelection.shipType && item.sizeId === currentSelection.shipSizeId)
  const currentMetric = metricFromMode(current ?? best, mode)
  const bestMetric = metricFromMode(best, mode)
  const worstMetric = Math.max(1e-9, metricFromMode(worst, mode))
  const savingVsWorstPct = ((worstMetric - bestMetric) / worstMetric) * 100
  const diffVsCurrent = currentMetric - bestMetric

  const withCii = (item) => ({
    ...item,
    ciiClass: item.ciiClass ?? calcCII(item.co2TripTon, item.dwt, distanceNm).rating,
    totalTon: item.totalTon,
  })

  return {
    mode,
    metricLabel: getDecisionModeLabel(mode),
    metricUnit: getDecisionMetricUnit(mode),
    bestMetricValue: bestMetric,
    currentMetricValue: currentMetric,
    best: withCii(best),
    worst: withCii(worst),
    current: current ? withCii(current) : null,
    savingVsWorstPct,
    diffVsCurrent,
    diffVsCurrentCo2Ton: (current?.totalTon ?? best.totalTon) - best.totalTon,
    diffVsCurrentCostUsd: (current?.totalCost ?? best.totalCost) - best.totalCost,
    top3: candidates,
  }
}

export function getOptimizationScenario(routePlan) {
  const basePerShip = routePlan.emissions.co2PerShipTon
  const slowPerShip = basePerShip * 0.73
  const optimizedPerShip = basePerShip * 0.8
  const requiredShips = routePlan.ship.requiredShips

  return {
    basePerShip,
    slowPerShip,
    optimizedPerShip,
    baseTotal: basePerShip * requiredShips,
    slowTotal: slowPerShip * requiredShips,
    optimizedTotal: optimizedPerShip * requiredShips,
    savingPctVsBase: ((basePerShip - optimizedPerShip) / basePerShip) * 100,
  }
}

export function getSatelliteContext(routePlan) {
  const no2Base = 14.8
  const no2Peak = 20.2
  const maritimeFraction = 0.35
  const optimization = getOptimizationScenario(routePlan)

  const no2Estimated = no2Base * (1 + (routePlan.ship.requiredShips * 3 - 20) * 0.007)
  const no2Current = Math.min(no2Estimated, no2Peak * 1.04)
  const reductionProxy = (optimization.basePerShip - optimization.optimizedPerShip) / optimization.basePerShip
  const no2Optimized = no2Current * (1 - reductionProxy * maritimeFraction)

  const viirsTrinitaria = 83.9
  const co2PerViirsUnit = routePlan.emissions.co2TotalTon / viirsTrinitaria

  return {
    no2Current,
    no2Optimized,
    no2ReductionPct: ((no2Current - no2Optimized) / no2Current) * 100,
    no2Peak,
    viirsTrinitaria,
    co2PerViirsUnit,
  }
}

export function computeRoutePlan({
  origin,
  destination,
  avoidNodes = [],
  shipType = 'containership',
  shipSizeId,
  speedKt = 13,
  cargoTon = 20000,
  monthlyShips = 20,
  decisionMode = 'co2',
  budgetUsd = 0,
  bunkerUsdPerTon = 650,
  carbonUsdPerTon = 0,
  no2Baseline = 14.8,
}) {
  const path = buildMaritimeRoute(origin, destination, avoidNodes)
  const distanceKm = getRouteDistanceKm(path)
  const distanceNm = getRouteDistanceNm(path)
  const transitHours = lookupTransitHours(distanceNm, speedKt)
  const transit = formatTransit(transitHours)

  const { typeData, sizeData } = getShipSelection(shipType, shipSizeId)
  const option = computeOption(distanceNm, cargoTon, speedKt, shipType, sizeData, {
    mode: decisionMode,
    budgetUsd,
    bunkerUsdPerTon,
    carbonUsdPerTon,
  })
  const capacity = option.capacity
  const requiredShips = option.requiredShips
  const co2PerNm = option.co2PerNm
  const co2PerShipTon = option.co2TripTon
  const co2TotalTon = option.totalTon
  const co2MonthTon = co2TotalTon * monthlyShips
  const co2PerCargoKg = (co2TotalTon / Math.max(1, cargoTon)) * 1000

  const cii = calcCII(co2PerShipTon, sizeData.dwt, distanceNm)
  const no2Expected = no2Baseline * (1 + (monthlyShips - 20) * 0.008)
  const no2Optimized = no2Expected * (1 - 0.2 * 0.35)

  return {
    path,
    distanceKm,
    distanceNm,
    transitHours,
    transit,
    ship: {
      type: shipType,
      label: typeData.label,
      sizeId: sizeData.id,
      sizeLabel: sizeData.label,
      dwt: sizeData.dwt,
      capacity,
      requiredShips,
      ciiClass: sizeData.ciiClass ?? cii.rating,
      co2PerNm,
    },
    emissions: {
      co2PerShipTon,
      co2TotalTon,
      co2MonthTon,
      co2PerCargoKg,
      cii,
    },
    economics: {
      decisionMode,
      metricLabel: getDecisionModeLabel(decisionMode),
      budgetUsd,
      bunkerUsdPerTon,
      carbonUsdPerTon,
      fuelTonPerShip: option.fuelTon,
      fuelCostTotal: option.fuelCost * requiredShips,
      charterCostTotal: option.charterCost * requiredShips,
      portCostTotal: option.portCost * requiredShips,
      carbonCostTotal: co2TotalTon * carbonUsdPerTon,
      totalCost: option.totalCost,
      overBudget: Math.max(0, option.totalCost - budgetUsd),
    },
    no2: {
      expected: no2Expected,
      optimized: no2Optimized,
      reductionPct: ((no2Expected - no2Optimized) / no2Expected) * 100,
    },
  }
}
