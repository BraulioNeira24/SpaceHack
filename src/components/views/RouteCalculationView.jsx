import { useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  MapPin,
  Navigation,
  TrendingDown,
} from 'lucide-react'
import GoogleEarthRouteMap from '../map/GoogleEarthRouteMap'
import { routeScenario } from '../../data/routeScenario'
import { getPortsForMap } from '../../data/ports'
import {
  computeRoutePlan,
  getDecisionModeLabel,
  getBestShipOption,
  getFleetAlert,
  getOptimizationScenario,
  getSatelliteContext,
  getShipSizes,
  getShipTypeComparison,
  getShipTypes,
} from '../../utils/routePlanning'

const EXTRA_DESTINATIONS = [
  { id: 'pa-balboa', name: 'Balboa, Panama', lat: 8.95, lng: -79.566, type: 'International destination' },
  { id: 'pe-callao', name: 'Callao, Peru', lat: -12.051, lng: -77.142, type: 'International destination' },
  { id: 'co-buenaventura', name: 'Buenaventura, Colombia', lat: 3.893, lng: -77.071, type: 'International destination' },
  { id: 'mx-manzanillo', name: 'Manzanillo, Mexico', lat: 19.051, lng: -104.315, type: 'International destination' },
  { id: 'us-la', name: 'Los Angeles, USA', lat: 33.732, lng: -118.262, type: 'International destination' },
  { id: 'ar-buenos-aires', name: 'Buenos Aires, Argentina', lat: -34.608, lng: -58.369, type: 'International destination' },
  { id: 'nl-rotterdam', name: 'Rotterdam, Netherlands', lat: 51.924, lng: 4.479, type: 'International destination' },
  { id: 'cn-shanghai', name: 'Shanghai, China', lat: 31.23, lng: 121.473, type: 'International destination' },
]

const HAZARD_NODES = [
  { lat: 3.5, lng: -80.2, name: 'WPI Node 1', score: 88 },
  { lat: 6.8, lng: -79.8, name: 'WPI Node 2', score: 79 },
]

const STATIONS = routeScenario.electrolineras

function parsePortOptionValue(value) {
  const [scope, portId] = value.split('|')
  return { scope, portId }
}

function resolvePort(value, localPorts, destinationPorts) {
  const parsed = parsePortOptionValue(value)
  const list = parsed.scope === 'local' ? localPorts : destinationPorts
  return list.find((item) => item.id === parsed.portId) ?? list[0]
}

function fmt(num, maxFrac = 1) {
  return Number(num).toLocaleString('en-US', { maximumFractionDigits: maxFrac })
}

function co2LevelColor(value, maxValue) {
  const pct = maxValue <= 0 ? 0 : value / maxValue
  if (pct >= 0.75) return 'text-rose-300'
  if (pct >= 0.45) return 'text-amber-300'
  return 'text-emerald-300'
}

function formatDecisionMetric(value, unit) {
  if (unit === 'USD') {
    return `${fmt(value, 0)} USD`
  }

  if (unit === 'pts') {
    return `${value.toFixed(2)} pts`
  }

  return `${fmt(value, 0)} t`
}

function carbonHelpText(preset) {
  if (preset === 'none') return 'No carbon cost: calculation uses 0 USD.'
  if (preset === 'ec-low') return 'Ecuador conservative scenario: 50 USD/tCO2.'
  if (preset === 'ec-high') return 'Ecuador high scenario: 75 USD/tCO2.'
  if (preset === 'custom') return 'Custom mode: set a value in USD/tCO2 (use 0 to disable).'
  return 'Ecuador baseline: 62.5 USD/tCO2 (recommended range: 50-75).'
}

export default function RouteCalculationView() {
  const [step, setStep] = useState('input')
  const localPorts = useMemo(() => getPortsForMap().sort((a, b) => b.trafficScore - a.trafficScore), [])
  const destinationPorts = useMemo(() => EXTRA_DESTINATIONS, [])

  const [originValue, setOriginValue] = useState('')
  const [destinationValue, setDestinationValue] = useState('')
  const [shipType, setShipType] = useState('containership')
  const [shipSize, setShipSize] = useState('')
  const [speedKt, setSpeedKt] = useState(13)
  const [cargoTon, setCargoTon] = useState(20000)
  const [monthlyShips, setMonthlyShips] = useState(20)
  const [decisionMode, setDecisionMode] = useState('co2')
  const [budgetUsd, setBudgetUsd] = useState(0)
  const [bunkerUsdPerTon, setBunkerUsdPerTon] = useState(650)
  const [carbonPreset, setCarbonPreset] = useState('ec-mid')
  const [carbonUsdPerTon, setCarbonUsdPerTon] = useState(62.5)
  const [drawRoute, setDrawRoute] = useState(false)
  const [showStations, setShowStations] = useState(false)

  const shipTypes = useMemo(() => getShipTypes(), [])
  const shipSizes = useMemo(() => getShipSizes(shipType), [shipType])

  useEffect(() => {
    if (localPorts.length > 0 && !originValue) {
      setOriginValue(`local|${localPorts[0].id}`)
    }
    if (destinationPorts.length > 0 && !destinationValue) {
      setDestinationValue(`global|${destinationPorts[0].id}`)
    }
  }, [localPorts, destinationPorts, originValue, destinationValue])

  useEffect(() => {
    if (shipSizes.length > 0 && !shipSizes.some((item) => item.id === shipSize)) {
      setShipSize(shipSizes[0].id)
    }
  }, [shipSizes, shipSize])

  useEffect(() => {
    if (carbonPreset === 'custom') {
      return
    }

    const map = {
      'ec-low': 50,
      'ec-mid': 62.5,
      'ec-high': 75,
      none: 0,
    }

    setCarbonUsdPerTon(map[carbonPreset] ?? 62.5)
  }, [carbonPreset])

  const originPort = useMemo(() => {
    if (!originValue) {
      return localPorts[0]
    }
    return resolvePort(originValue, localPorts, destinationPorts)
  }, [originValue, localPorts, destinationPorts])

  const destinationPort = useMemo(() => {
    if (!destinationValue) {
      return destinationPorts[0]
    }
    return resolvePort(destinationValue, localPorts, destinationPorts)
  }, [destinationValue, localPorts, destinationPorts])

  const routePlan = useMemo(() => {
    if (!originPort || !destinationPort) {
      return null
    }

    return computeRoutePlan({
      origin: originPort,
      destination: destinationPort,
      avoidNodes: HAZARD_NODES,
      shipType,
      shipSizeId: shipSize,
      speedKt,
      cargoTon,
      monthlyShips,
      decisionMode,
      budgetUsd,
      bunkerUsdPerTon,
      carbonUsdPerTon,
    })
  }, [originPort, destinationPort, shipType, shipSize, speedKt, cargoTon, monthlyShips, decisionMode, budgetUsd, bunkerUsdPerTon, carbonUsdPerTon])

  const fleetAlert = useMemo(() => getFleetAlert(cargoTon, shipType, shipSize), [cargoTon, shipType, shipSize])

  const bestOption = useMemo(() => {
    if (!routePlan) {
      return null
    }
    return getBestShipOption(
      routePlan.distanceNm,
      cargoTon,
      { shipType, shipSizeId: shipSize },
      { mode: decisionMode, budgetUsd, bunkerUsdPerTon, carbonUsdPerTon, speedKt }
    )
  }, [routePlan, cargoTon, shipType, shipSize, decisionMode, budgetUsd, bunkerUsdPerTon, carbonUsdPerTon, speedKt])

  const optimization = useMemo(() => {
    if (!routePlan) {
      return null
    }
    return getOptimizationScenario(routePlan)
  }, [routePlan])

  const shipComparison = useMemo(() => {
    if (!routePlan) {
      return []
    }
    return getShipTypeComparison(routePlan.distanceNm, cargoTon, {
      mode: decisionMode,
      budgetUsd,
      bunkerUsdPerTon,
      carbonUsdPerTon,
      speedKt,
    })
  }, [routePlan, cargoTon, decisionMode, budgetUsd, bunkerUsdPerTon, carbonUsdPerTon, speedKt])

  const satelliteContext = useMemo(() => {
    if (!routePlan) {
      return null
    }
    return getSatelliteContext(routePlan)
  }, [routePlan])

  const handleCalculate = () => {
    setStep('calculating')
    setDrawRoute(false)
    setShowStations(false)

    setTimeout(() => {
      setDrawRoute(true)
      setShowStations(true)
      setStep('results')
    }, 1200)
  }

  const maxComparisonValue = shipComparison.reduce((acc, item) => Math.max(acc, item.compareValue), 0)
  let budgetStatusText = ' · No budget limit set.'
  if (budgetUsd > 0) {
    budgetStatusText = routePlan && routePlan.economics.overBudget > 0 ? ` · Over budget by ${fmt(routePlan.economics.overBudget)} USD.` : ' · Within budget.'
  }

  return (
    <div className="flex h-full">
      <div className="w-[430px] bg-slate-900 border-r border-slate-800 flex flex-col z-10 shadow-2xl overflow-y-auto max-w-full">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Navigation className="text-teal-500 w-5 h-5" /> Route Calculation - Green Corridor v5
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Choose the most efficient vessel, calculate total cargo GHG, and validate NO2 satellite impact + VIIRS context.
          </p>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label htmlFor="route-origin" className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
              Origin port
            </label>
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-white flex items-center gap-3">
              <MapPin className="text-slate-500 w-5 h-5" />
              <select
                id="route-origin"
                value={originValue}
                onChange={(e) => setOriginValue(e.target.value)}
                className="bg-transparent outline-none w-full"
              >
                {localPorts.map((port) => (
                  <option key={port.id} value={`local|${port.id}`} className="bg-slate-900">
                    {port.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-center -my-2 relative z-10">
            <div className="bg-slate-800 rounded-full p-1 border border-slate-700">
              <TrendingDown className="w-4 h-4 text-slate-400" />
            </div>
          </div>

          <div>
            <label htmlFor="route-destination" className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
              Destination
            </label>
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-white flex items-center gap-3">
              <MapPin className="text-teal-500 w-5 h-5" />
              <select
                id="route-destination"
                value={destinationValue}
                onChange={(e) => setDestinationValue(e.target.value)}
                className="bg-transparent outline-none w-full"
              >
                {destinationPorts.map((port) => (
                  <option key={port.id} value={`global|${port.id}`} className="bg-slate-900">
                    {port.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ship-type" className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                Vessel type
              </label>
              <select
                id="ship-type"
                value={shipType}
                onChange={(e) => setShipType(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-white outline-none w-full"
              >
                {shipTypes
                  .filter((type) => ['containership', 'bulk', 'tanker', 'general', 'refrig', 'roro'].includes(type.id))
                  .map((type) => (
                    <option key={type.id} value={type.id} className="bg-slate-900">
                      {type.label}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label htmlFor="ship-size" className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                Size
              </label>
              <select
                id="ship-size"
                value={shipSize}
                onChange={(e) => setShipSize(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-white outline-none w-full"
              >
                {shipSizes.map((size) => (
                  <option key={size.id} value={size.id} className="bg-slate-900">
                    {size.label} · up to {fmt(size.capacity ?? size.dwt, 0)} t · CII {size.ciiClass ?? '-'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="speed-kt" className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                Speed kt
              </label>
              <input
                id="speed-kt"
                type="number"
                min={8}
                max={25}
                step={0.5}
                value={speedKt}
                onChange={(e) => setSpeedKt(Number(e.target.value))}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-white outline-none w-full"
              />
            </div>
            <div>
              <label htmlFor="cargo-ton" className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                Cargo t
              </label>
              <input
                id="cargo-ton"
                type="number"
                min={1000}
                step={500}
                value={cargoTon}
                onChange={(e) => setCargoTon(Number(e.target.value))}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-white outline-none w-full"
              />
            </div>
            <div>
              <label htmlFor="monthly-ships" className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                Ships/month
              </label>
              <input
                id="monthly-ships"
                type="number"
                min={1}
                step={1}
                value={monthlyShips}
                onChange={(e) => setMonthlyShips(Number(e.target.value))}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-white outline-none w-full"
              />
            </div>
          </div>

          <div className="space-y-3 border border-slate-800 rounded-lg p-3 bg-slate-950/50">
            <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Decision and cost assumptions</p>
            <div>
              <label htmlFor="decision-mode" className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                Optimization target
              </label>
              <select
                id="decision-mode"
                value={decisionMode}
                onChange={(e) => setDecisionMode(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-white outline-none w-full"
              >
                <option value="co2" className="bg-slate-900">Minimize total CO2</option>
                <option value="cost" className="bg-slate-900">Minimize total cost (USD)</option>
                <option value="balanced" className="bg-slate-900">Balance CO2 + cost + time</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="budget-usd" className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                  Max budget (USD)
                </label>
                <input
                  id="budget-usd"
                  type="number"
                  min={0}
                  step={1000}
                  value={budgetUsd}
                  onChange={(e) => setBudgetUsd(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-white outline-none w-full"
                />
              </div>
              <div>
                <label htmlFor="bunker-usd" className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                  Bunker price (USD/t)
                </label>
                <input
                  id="bunker-usd"
                  type="number"
                  min={50}
                  step={10}
                  value={bunkerUsdPerTon}
                  onChange={(e) => setBunkerUsdPerTon(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-white outline-none w-full"
                />
              </div>
            </div>

            <div>
              <label htmlFor="carbon-preset" className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                Carbon regulatory cost
              </label>
              <select
                id="carbon-preset"
                value={carbonPreset}
                onChange={(e) => setCarbonPreset(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-white outline-none w-full"
              >
                <option value="ec-mid" className="bg-slate-900">Ecuador baseline (50-75 USD/tCO2)</option>
                <option value="ec-low" className="bg-slate-900">Ecuador conservative (50 USD/tCO2)</option>
                <option value="ec-high" className="bg-slate-900">Ecuador high (75 USD/tCO2)</option>
                <option value="none" className="bg-slate-900">No carbon cost (0 USD)</option>
                <option value="custom" className="bg-slate-900">Custom (USD/tCO2)</option>
              </select>
              <input
                id="carbon-usd"
                type="number"
                min={0}
                step={0.5}
                value={carbonUsdPerTon}
                onChange={(e) => setCarbonUsdPerTon(Number(e.target.value))}
                disabled={carbonPreset !== 'custom'}
                className="mt-2 bg-slate-950 border border-slate-800 rounded-lg p-3 text-white outline-none w-full disabled:opacity-60"
              />
              <p className="text-[11px] text-slate-500 mt-1">{carbonHelpText(carbonPreset)}</p>
            </div>
          </div>

          {fleetAlert.active ? (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
              <p className="text-xs font-semibold text-amber-300 mb-1">Capacity alert</p>
              <p className="text-xs text-amber-100">{fleetAlert.message}</p>
            </div>
          ) : null}

          <button
            onClick={handleCalculate}
            disabled={step === 'calculating'}
            className="w-full mt-2 bg-teal-600 hover:bg-teal-500 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-[0_0_15px_rgba(20,184,166,0.4)] flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {step === 'calculating' ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Calculating emissions and best option...
              </>
            ) : (
              <>
                Calculate Emissions and Best Option <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>

          {step === 'calculating' ? (
            <div className="text-xs text-slate-500 mt-1 flex flex-col gap-2">
              <span className="flex items-center gap-2 text-teal-400">
                <CheckCircle2 className="w-3 h-3" /> Evaluating fleet capacity and CII...
              </span>
              <span className="flex items-center gap-2 text-teal-400">
                <CheckCircle2 className="w-3 h-3" /> Comparing vessel types for the same cargo/route...
              </span>
              <span className="flex items-center gap-2 text-amber-400">
                <AlertTriangle className="w-3 h-3" /> Integrating NO2 satellite context and VIIRS activity...
              </span>
            </div>
          ) : null}

          {step === 'results' && routePlan && bestOption && optimization && satelliteContext ? (
            <div className="space-y-4 animate-fade-in">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <p className="text-[10px] uppercase tracking-wider text-emerald-300 font-semibold mb-1">
                  Best option by {bestOption.metricLabel}
                </p>
                <p className="text-sm font-semibold text-white">
                  {bestOption.best.shipLabel} · {bestOption.best.sizeLabel}
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  CII {bestOption.best.ciiClass} · {bestOption.best.requiredShips} ships · {fmt(bestOption.best.co2PerCargoKg)} kg CO2/t
                </p>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <MiniStat label="Total CO2" value={`${fmt(bestOption.best.totalTon)} t`} color="text-emerald-300" />
                  <MiniStat label="Total cost" value={`${fmt(bestOption.best.totalCost)} USD`} color="text-blue-300" />
                  <MiniStat label="Savings vs worst" value={`-${bestOption.savingVsWorstPct.toFixed(0)}%`} color="text-emerald-300" />
                  <MiniStat label="Criterion value" value={formatDecisionMetric(bestOption.bestMetricValue ?? 0, bestOption.metricUnit)} color="text-emerald-300" />
                </div>
                <p className="text-xs text-slate-300 mt-2">
                  {bestOption.diffVsCurrent > 0
                    ? `Compared to your current selection, this option improves ${bestOption.metricLabel.toLowerCase()} while saving ${fmt(Math.max(0, bestOption.diffVsCurrentCo2Ton))} t CO2 and ${fmt(Math.max(0, bestOption.diffVsCurrentCostUsd))} USD.`
                    : 'Your current selection is already the best option under the active decision criterion.'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-700 bg-slate-950 p-4">
                <p className="text-xs text-slate-300 uppercase tracking-wider mb-3">Your current selection</p>
                <div className="grid grid-cols-2 gap-3">
                  <MiniStat label="Total CO2" value={`${fmt(routePlan.emissions.co2TotalTon)} t`} color={co2LevelColor(routePlan.emissions.co2TotalTon, shipComparison.reduce((acc, item) => Math.max(acc, item.totalTon), 0))} />
                  <MiniStat label="kg CO2/t cargo" value={`${routePlan.emissions.co2PerCargoKg.toFixed(1)}`} color="text-emerald-300" />
                  <MiniStat label="Days at sea" value={`${(routePlan.distanceNm / (Math.max(1, speedKt) * 24)).toFixed(1)}`} color="text-blue-300" />
                  <MiniStat label="CII" value={`${routePlan.emissions.cii.rating}`} color="text-amber-300" />
                </div>
                <div className="rounded-lg bg-black/30 border border-slate-700 p-3 mt-3">
                  <p className="text-xs text-slate-300">
                    Estimated total cost: <span className="text-blue-300 font-semibold">{fmt(routePlan.economics.totalCost)} USD</span>{' '}
                    ({fmt(routePlan.economics.charterCostTotal)} charter + {fmt(routePlan.economics.fuelCostTotal)} bunker + {fmt(routePlan.economics.portCostTotal)} port fees + {fmt(routePlan.economics.carbonCostTotal)} carbon). Active criterion:{' '}
                    <span className="text-emerald-300">{getDecisionModeLabel(decisionMode)}</span>
                    {budgetStatusText}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-700 bg-slate-950 p-4">
                <p className="text-xs text-slate-300 uppercase tracking-wider mb-2">How to reduce CO2 without changing vessel</p>
                <BarRow label="Current speed" value={optimization.basePerShip} max={optimization.basePerShip} color="bg-rose-500" />
                <BarRow label="Slow steaming -10%" value={optimization.slowPerShip} max={optimization.basePerShip} color="bg-amber-400" />
                <BarRow label="Optimized route -20%" value={optimization.optimizedPerShip} max={optimization.basePerShip} color="bg-emerald-500" />
                <p className="text-xs text-slate-300 mt-2">
                  With optimization, you save {fmt(optimization.baseTotal - optimization.optimizedTotal)} t CO2 per full operation ({optimization.savingPctVsBase.toFixed(0)}%).
                </p>
              </div>

              <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-4">
                <p className="text-xs text-purple-300 uppercase tracking-wider mb-2">
                  Type comparison · same cargo and route · {getDecisionModeLabel(decisionMode)}
                </p>
                {shipComparison.map((item) => (
                  <BarRow
                    key={`${item.shipType}-${item.sizeLabel}`}
                    label={`${item.shipLabel} (${item.sizeLabel}, ${item.requiredShips}x)`}
                    value={item.compareValue}
                    max={maxComparisonValue}
                    color="bg-sky-400"
                    valueLabel={formatDecisionMetric(item.compareValue, item.compareUnit)}
                  />
                ))}
              </div>

              <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 space-y-3">
                <p className="text-xs text-blue-300 uppercase tracking-wider">Satellite verification · Sentinel-5P + VIIRS</p>

                <GaugeRow label="Estimated NO2 for current route" value={satelliteContext.no2Current} max={satelliteContext.no2Peak} highlight="text-blue-300" />
                <GaugeRow label="Estimated NO2 for optimized route" value={satelliteContext.no2Optimized} max={satelliteContext.no2Peak} highlight="text-emerald-300" />

                <p className="text-xs text-slate-300">
                  NO2 proxy reduction: {satelliteContext.no2ReductionPct.toFixed(1)}% from efficiency effects in the maritime corridor (35% maritime fraction).
                </p>

                <div className="rounded-lg bg-black/30 border border-blue-500/20 p-3">
                  <p className="text-xs text-slate-300">
                    VIIRS Trinitaria index: {satelliteContext.viirsTrinitaria}. Relative emissions: {satelliteContext.co2PerViirsUnit.toFixed(1)} t CO2 / VIIRS unit.
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex-1 relative bg-black min-w-0">
        <GoogleEarthRouteMap
          drawRoute={drawRoute}
          showStations={showStations}
          routePlan={routePlan}
          selectedPorts={{ origin: originPort ?? routeScenario.origin, destination: destinationPort ?? routeScenario.destination }}
          hazardNodes={HAZARD_NODES}
          stations={STATIONS}
        />

        <div className="absolute top-4 right-4 z-[500] pointer-events-none flex gap-2">
          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 px-4 py-2 rounded-full text-xs font-mono text-teal-400 flex items-center gap-2 shadow-lg">
            <div className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" /> SATELLITE ACTIVE
          </div>
          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 px-4 py-2 rounded-full text-xs font-mono text-slate-300 shadow-lg">
            Green Corridor v5: ONLINE
          </div>
        </div>
      </div>
    </div>
  )
}

function MiniStat({ label, value, color }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
      <p className="text-[10px] text-slate-500 uppercase tracking-wide">{label}</p>
      <p className={`text-sm font-bold ${color}`}>{value}</p>
    </div>
  )
}

function BarRow({ label, value, max, color, valueLabel }) {
  const width = max <= 0 ? 0 : Math.max(2, Math.min(100, (value / max) * 100))
  return (
    <div className="mb-2">
      <div className="flex justify-between text-[11px] mb-1 gap-2">
        <span className="text-slate-400">{label}</span>
        <span className="text-slate-200 whitespace-nowrap">{valueLabel ?? `${Math.round(value).toLocaleString('en-US')} t`}</span>
      </div>
      <div className="h-2 bg-slate-800 rounded">
        <div className={`h-2 rounded ${color}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  )
}

function GaugeRow({ label, value, max, highlight }) {
  const width = max <= 0 ? 0 : Math.max(2, Math.min(100, (value / max) * 100))
  return (
    <div>
      <div className="flex justify-between text-[11px] mb-1">
        <span className="text-slate-400">{label}</span>
        <span className={highlight}>{value.toFixed(1)} umol/m2</span>
      </div>
      <div className="h-2 bg-slate-800 rounded overflow-hidden">
        <div className="h-2 rounded bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-400" style={{ width: `${width}%` }} />
      </div>
    </div>
  )
}

MiniStat.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
}

BarRow.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
  max: PropTypes.number.isRequired,
  color: PropTypes.string.isRequired,
  valueLabel: PropTypes.string,
}

BarRow.defaultProps = {
  valueLabel: undefined,
}

GaugeRow.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
  max: PropTypes.number.isRequired,
  highlight: PropTypes.string.isRequired,
}
