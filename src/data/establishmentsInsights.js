import chargingHubBaseline2026 from './chargingHubBaseline2026.json'

const SOURCE_SNAPSHOT = {
  maritimeFuelMix: {
    hfo: 130441745,
    dieselMgo: 26600016,
    lng: 12890011,
    methanol: 93876,
    other: 428263,
  },
  conteconOperationsByBerth: {
    Q2: 13,
    QB: 10,
    Q4: 8,
    QA: 7,
    Q6: 6,
    Q3: 2,
    Q5: 1,
    Q1: 1,
    QC: 1,
  },
  no2AnnualMean: {
    '2022': 1.5566001703105108e-5,
    '2023': 1.444942494595587e-5,
    '2024': 1.533248963063894e-5,
  },
}

const MARITIME_NODES = [
  {
    id: 'mar-trinitaria',
    name: 'Trinitaria Node - Heavy Cargo',
    lat: -2.27,
    lng: -79.915,
    berth: 'Q2',
    equipmentTarget: 'Electric forklifts',
    maritimeOpsIndex: 92,
    berthOps: 13,
    co2ImpactIndex: 88,
    no2ExposureIndex: 86,
    gridFeasibility: 73,
  },
  {
    id: 'mar-contecon-gate',
    name: 'Contecon Gate Sur',
    lat: -2.295,
    lng: -79.9,
    berth: 'QB',
    equipmentTarget: 'Yard + electric forklifts',
    maritimeOpsIndex: 87,
    berthOps: 10,
    co2ImpactIndex: 84,
    no2ExposureIndex: 83,
    gridFeasibility: 77,
  },
  {
    id: 'mar-cascajal',
    name: 'Cascajal Canal - Mobile Charging',
    lat: -2.35,
    lng: -79.92,
    berth: 'Q4',
    equipmentTarget: 'Barge charging and electric support',
    maritimeOpsIndex: 64,
    berthOps: 8,
    co2ImpactIndex: 71,
    no2ExposureIndex: 79,
    gridFeasibility: 59,
  },
  {
    id: 'mar-posorja-link',
    name: 'Posorja Corridor - Maritime Interface',
    lat: -2.4,
    lng: -79.93,
    berth: 'Q6',
    equipmentTarget: 'Auxiliary yard energization',
    maritimeOpsIndex: 58,
    berthOps: 6,
    co2ImpactIndex: 66,
    no2ExposureIndex: 74,
    gridFeasibility: 55,
  },
]

const TERRESTRIAL_NODES = [
  {
    id: 'ter-puerto-sur',
    name: 'South Port Node - Trinitaria',
    lat: -2.27,
    lng: -79.915,
    corridor: 'Port -> Northern Distribution',
    truckFlowDaily: 2400,
    idlePenaltyIndex: 90,
    roadEmissionIndex: 88,
    no2ExposureIndex: 84,
    gridFeasibility: 74,
    corridorKm: 24,
  },
  {
    id: 'ter-contecon-axis',
    name: 'Eje Contecon - Av. 25 de Julio',
    lat: -2.24,
    lng: -79.895,
    corridor: 'Contecon Gate -> 25 de Julio',
    truckFlowDaily: 2100,
    idlePenaltyIndex: 85,
    roadEmissionIndex: 82,
    no2ExposureIndex: 80,
    gridFeasibility: 72,
    corridorKm: 18,
  },
  {
    id: 'ter-via-daule',
    name: 'Parques Industriales Via a Daule',
    lat: -2.12,
    lng: -79.91,
    corridor: 'Industrial north -> Retail',
    truckFlowDaily: 1600,
    idlePenaltyIndex: 68,
    roadEmissionIndex: 71,
    no2ExposureIndex: 67,
    gridFeasibility: 81,
    corridorKm: 36,
  },
  {
    id: 'ter-via-costa',
    name: 'Via a la Costa Corridor',
    lat: -2.17,
    lng: -79.98,
    corridor: 'Posorja -> External warehouses',
    truckFlowDaily: 1500,
    idlePenaltyIndex: 66,
    roadEmissionIndex: 69,
    no2ExposureIndex: 63,
    gridFeasibility: 70,
    corridorKm: 41,
  },
  {
    id: 'ter-samborondon',
    name: 'Samborondon Last Mile',
    lat: -2.135,
    lng: -79.86,
    corridor: 'Urban premium retail',
    truckFlowDaily: 900,
    idlePenaltyIndex: 48,
    roadEmissionIndex: 52,
    no2ExposureIndex: 46,
    gridFeasibility: 79,
    corridorKm: 16,
  },
]

function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value))
}

function fuelCarbonPressureIndex() {
  const total = Object.values(SOURCE_SNAPSHOT.maritimeFuelMix).reduce((acc, val) => acc + val, 0)
  const highCarbon = SOURCE_SNAPSHOT.maritimeFuelMix.hfo + SOURCE_SNAPSHOT.maritimeFuelMix.dieselMgo
  return clamp((highCarbon / total) * 100)
}

function no2PressureIndex() {
  const baseline = SOURCE_SNAPSHOT.no2AnnualMean['2023']
  const current = SOURCE_SNAPSHOT.no2AnnualMean['2024']
  const ratio = current / baseline
  return clamp(60 + (ratio - 1) * 100)
}

function weightedEnergyTariff(profile) {
  const tariff = chargingHubBaseline2026.tariff.energyUsdPerKwh
  return (
    profile.peakShare * tariff.peak.reference +
    profile.midShare * tariff.mid.reference +
    profile.valleyShare * tariff.valley.value
  )
}

function demandChargePerKwh(profileName) {
  const demandCharge = chargingHubBaseline2026.tariff.demandChargeUsdPerKw
  const referenceKw = chargingHubBaseline2026.tariff.referenceFastHubKw

  if (profileName === 'maritime') {
    // Maritime hubs usually run longer nocturnal windows and amortize fixed demand better.
    return (demandCharge * referenceKw) / (30 * 16 * referenceKw * 0.58)
  }

  return (demandCharge * referenceKw) / (30 * 10 * referenceKw * 0.44)
}

function truckBaselineIntensityKgPerKm() {
  return chargingHubBaseline2026.emissions.dieselTruckGco2PerKm.reference / 1000
}

function truckElectricIntensityKgPerKm() {
  const factorKgPerKwh = chargingHubBaseline2026.emissions.gridFactorTco2eqPerMwh
  const kwhKm = chargingHubBaseline2026.consumption.electricTruckKwhPerKm.reference
  return factorKgPerKwh * kwhKm
}

function forkliftElectricIntensityKgPerHour() {
  const factorKgPerKwh = chargingHubBaseline2026.emissions.gridFactorTco2eqPerMwh
  const kwhHour = chargingHubBaseline2026.consumption.forklift3tKwhPerHour.reference
  return factorKgPerKwh * kwhHour
}

function clampToIndex(value, minRef, maxRef) {
  const normalized = ((value - minRef) / (maxRef - minRef)) * 100
  return clamp(normalized)
}

function getEnergyEconomics(profileName) {
  const profile = chargingHubBaseline2026.operationProfiles[profileName]
  const energyTariff = weightedEnergyTariff(profile)
  const demandOverhead = demandChargePerKwh(profileName)
  const effectiveElectricRate = energyTariff + demandOverhead

  return {
    energyTariff,
    demandOverhead,
    effectiveElectricRate,
  }
}

function computeTerrestrialDecarbonization(node) {
  const electricKwhKm = chargingHubBaseline2026.consumption.electricTruckKwhPerKm.reference
  const electricKgKm = truckElectricIntensityKgPerKm()
  const dieselKgKm = truckBaselineIntensityKgPerKm()
  const reductionPct = ((dieselKgKm - electricKgKm) / dieselKgKm) * 100

  const dailyKm = node.truckFlowDaily * node.corridorKm
  const annualKm = dailyKm * 365

  const annualDieselTco2 = (annualKm * dieselKgKm) / 1000
  const annualElectricTco2 = (annualKm * electricKgKm) / 1000

  const economics = getEnergyEconomics('terrestrial')
  const annualElectricMWh = (annualKm * electricKwhKm) / 1000
  const annualEnergyCostUsd = annualElectricMWh * 1000 * economics.effectiveElectricRate

  return {
    electricKgKm,
    dieselKgKm,
    reductionPct,
    annualDieselTco2,
    annualElectricTco2,
    annualAvoidedTco2: annualDieselTco2 - annualElectricTco2,
    annualEnergyCostUsd,
    economics,
  }
}

function computeMaritimeDecarbonization(node) {
  const electricKgHour = forkliftElectricIntensityKgPerHour()
  const dieselLitersHour = 4.2
  const dieselKgHour = dieselLitersHour * chargingHubBaseline2026.emissions.dieselKgCo2PerLiter
  const reductionPct = ((dieselKgHour - electricKgHour) / dieselKgHour) * 100

  const dailyForkliftHours = 8 + node.berthOps * 1.4
  const annualHours = dailyForkliftHours * 365
  const annualDieselTco2 = (annualHours * dieselKgHour) / 1000
  const annualElectricTco2 = (annualHours * electricKgHour) / 1000

  const economics = getEnergyEconomics('maritime')
  const annualKwh = annualHours * chargingHubBaseline2026.consumption.forklift3tKwhPerHour.reference
  const annualEnergyCostUsd = annualKwh * economics.effectiveElectricRate

  return {
    electricKgHour,
    dieselKgHour,
    reductionPct,
    annualDieselTco2,
    annualElectricTco2,
    annualAvoidedTco2: annualDieselTco2 - annualElectricTco2,
    annualEnergyCostUsd,
    economics,
  }
}

function computeMaritimeScore(node) {
  const fuelPressure = fuelCarbonPressureIndex()
  const no2Pressure = no2PressureIndex()
  const decarb = computeMaritimeDecarbonization(node)
  const co2ReductionIndex = clampToIndex(decarb.reductionPct, 50, 95)
  const energyEconomicsIndex = clampToIndex(1 / decarb.economics.effectiveElectricRate, 8, 20)

  const score =
    node.maritimeOpsIndex * 0.27 +
    node.co2ImpactIndex * 0.2 +
    node.no2ExposureIndex * 0.15 +
    node.gridFeasibility * 0.11 +
    co2ReductionIndex * 0.14 +
    energyEconomicsIndex * 0.08 +
    fuelPressure * 0.03 +
    no2Pressure * 0.02

  return Math.round(clamp(score))
}

function computeTerrestrialScore(node) {
  const no2Pressure = no2PressureIndex()
  const flowNormalized = clamp((node.truckFlowDaily / 2400) * 100)
  const decarb = computeTerrestrialDecarbonization(node)
  const co2ReductionIndex = clampToIndex(decarb.reductionPct, 60, 85)
  const energyEconomicsIndex = clampToIndex(1 / decarb.economics.effectiveElectricRate, 8, 20)

  const score =
    flowNormalized * 0.24 +
    node.roadEmissionIndex * 0.18 +
    node.idlePenaltyIndex * 0.14 +
    node.no2ExposureIndex * 0.08 +
    node.gridFeasibility * 0.1 +
    co2ReductionIndex * 0.16 +
    energyEconomicsIndex * 0.08 +
    no2Pressure * 0.02

  return Math.round(clamp(score))
}

export function getMaritimeElectrificationNodes() {
  return MARITIME_NODES.map((node) => ({
    ...node,
    mode: 'maritime',
    baseline: computeMaritimeDecarbonization(node),
    score: computeMaritimeScore(node),
    recommendation:
      node.maritimeOpsIndex > 80
        ? 'Fixed high-performance charging hub for forklifts and yard operations.'
        : 'Modular charging hub with expansion based on operational demand.',
  })).sort((a, b) => b.score - a.score)
}

export function getTerrestrialElectrificationNodes() {
  return TERRESTRIAL_NODES.map((node) => ({
    ...node,
    mode: 'terrestrial',
    baseline: computeTerrestrialDecarbonization(node),
    score: computeTerrestrialScore(node),
    recommendation:
      node.truckFlowDaily > 1800
        ? 'Fast-charging hub for heavy fleets and staging yards.'
        : 'Mixed semi-fast station for regional cargo and last-mile distribution.',
  })).sort((a, b) => b.score - a.score)
}

export function getLogisticsDiagnostics() {
  const maritime = getMaritimeElectrificationNodes()
  const terrestrial = getTerrestrialElectrificationNodes()

  const annualAvoidedCo2T = Math.round(
    [...maritime, ...terrestrial].reduce((acc, node) => acc + node.baseline.annualAvoidedTco2, 0)
  )

  const weightedRate = Number(
    ((
      getEnergyEconomics('maritime').effectiveElectricRate + getEnergyEconomics('terrestrial').effectiveElectricRate
    ) / 2).toFixed(4)
  )

  const terrestrialReductionAvgPct = Number(
    (
      (terrestrial.reduce((acc, node) => acc + node.baseline.reductionPct, 0) / Math.max(1, terrestrial.length))
    ).toFixed(1)
  )

  return {
    sourceSnapshot: SOURCE_SNAPSHOT,
    chargingBaseline: chargingHubBaseline2026,
    kpis: {
      maritimeAvgScore: Math.round(maritime.reduce((a, n) => a + n.score, 0) / maritime.length),
      terrestrialAvgScore: Math.round(terrestrial.reduce((a, n) => a + n.score, 0) / terrestrial.length),
      annualAvoidedCo2T,
      weightedRate,
      terrestrialReductionAvgPct,
      annualNo2TrendPct: Number(
        (
          ((SOURCE_SNAPSHOT.no2AnnualMean['2024'] - SOURCE_SNAPSHOT.no2AnnualMean['2023']) /
            SOURCE_SNAPSHOT.no2AnnualMean['2023']) *
          100
        ).toFixed(2)
      ),
    },
    sources: [
      'BD consumos/Tráfico de Naves – Contecon.csv',
      'BD consumos/datos_combustible_completo.csv',
      'BD consumos/NO2_mensual_Golfo_Guayaquil.csv',
      'BD consumos/Co2.xlsm',
      'BD consumos/Ecuador-oecd.xlsx',
      'ARCONEL-003/2026 (tarifas horarias, cargo demanda MT)',
      'Factor red Ecuador 2026: 0.1616 tCO2eq/MWh',
      'Earth Engine: COPERNICUS/S5P/NRTI/L3_NO2',
    ],
    // missingData: [
    //   'Ground fleet by plate/type/operating cycle for each corridor.',
    //   'Actual electric grid capacity by substation and logistics node.',
    //   'Civil connection/interconnection costs per site for each hub.',
    //   'Real telemetry for forklifts and trucks (kWh/km and kWh/h per shift).',
    //   'Real peak/mid/valley load distribution by node for exact hourly costs.',
    // ],
  }
}

export function getCombinedElectrificationNodes() {
  return [...getMaritimeElectrificationNodes(), ...getTerrestrialElectrificationNodes()].sort((a, b) => b.score - a.score)
}
