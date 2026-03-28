import { useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { Building2, Ship, Truck } from 'lucide-react'
import GoogleEarthEstablishmentsMap from '../map/GoogleEarthEstablishmentsMap'
import {
  getLogisticsDiagnostics,
  getMaritimeElectrificationNodes,
  getTerrestrialElectrificationNodes,
} from '../../data/establishmentsInsights'

export default function EstablishmentsView() {
  const [layerMode, setLayerMode] = useState('all')
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const maritimeNodes = useMemo(() => getMaritimeElectrificationNodes(), [])
  const terrestrialNodes = useMemo(() => getTerrestrialElectrificationNodes(), [])
  const diagnostics = useMemo(() => getLogisticsDiagnostics(), [])

  let projectCandidates = [...maritimeNodes, ...terrestrialNodes]
  if (layerMode === 'maritime') {
    projectCandidates = maritimeNodes
  } else if (layerMode === 'terrestrial') {
    projectCandidates = terrestrialNodes
  }

  let visibleRecommendations = [...maritimeNodes.slice(0, 2), ...terrestrialNodes.slice(0, 2)]
  if (layerMode === 'maritime') {
    visibleRecommendations = maritimeNodes
  } else if (layerMode === 'terrestrial') {
    visibleRecommendations = terrestrialNodes
  }

  useEffect(() => {
    if (projectCandidates.length === 0) {
      setSelectedProjectId('')
      return
    }

    const exists = projectCandidates.some((node) => node.id === selectedProjectId)
    if (!exists) {
      setSelectedProjectId(projectCandidates[0].id)
    }
  }, [projectCandidates, selectedProjectId])

  const selectedProject = useMemo(
    () => projectCandidates.find((node) => node.id === selectedProjectId) ?? projectCandidates[0],
    [projectCandidates, selectedProjectId]
  )

  const projectScenario = selectedProject
    ? {
        beforeCo2T: selectedProject.baseline.annualDieselTco2,
        afterCo2T: selectedProject.baseline.annualElectricTco2,
        avoidedCo2T: selectedProject.baseline.annualAvoidedTco2,
        reductionPct: selectedProject.baseline.reductionPct,
        annualEnergyCostUsd: selectedProject.baseline.annualEnergyCostUsd,
      }
    : null

  const baseline = diagnostics.chargingBaseline

  return (
    <div className="flex h-full">
      <div className="w-[390px] bg-slate-900 border-r border-slate-800 p-6 flex flex-col z-10 max-w-full overflow-y-auto">
        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <Building2 className="text-teal-500" /> Logistics Potential
        </h2>
        <p className="text-sm text-slate-400 mb-8">
          Model built with real fuel data, vessel traffic, monthly NO2, and supply chain operations to prioritize charging hubs.
        </p>

        <div className="grid grid-cols-3 gap-2 mb-6">
          <button
            onClick={() => setLayerMode('all')}
            className={`rounded-lg px-3 py-2 text-xs font-semibold border ${
              layerMode === 'all'
                ? 'border-cyan-400 bg-cyan-500/10 text-cyan-300'
                : 'border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Mixed
          </button>
          <button
            onClick={() => setLayerMode('maritime')}
            className={`rounded-lg px-3 py-2 text-xs font-semibold border inline-flex justify-center items-center gap-1 ${
              layerMode === 'maritime'
                ? 'border-sky-400 bg-sky-500/10 text-sky-300'
                : 'border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Ship className="w-3 h-3" /> Maritime
          </button>
          <button
            onClick={() => setLayerMode('terrestrial')}
            className={`rounded-lg px-3 py-2 text-xs font-semibold border inline-flex justify-center items-center gap-1 ${
              layerMode === 'terrestrial'
                ? 'border-orange-400 bg-orange-500/10 text-orange-300'
                : 'border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Truck className="w-3 h-3" /> Terrestrial
          </button>
        </div>

        <ProjectComparisonPanel
          selectedProject={selectedProject}
          projectScenario={projectScenario}
          projectCandidates={projectCandidates}
          selectedProjectId={selectedProjectId}
          setSelectedProjectId={setSelectedProjectId}
          baseline={baseline}
        />

        <div className="grid grid-cols-2 gap-3 mb-6">
          <KpiCard label="Maritime Score" value={`${diagnostics.kpis.maritimeAvgScore}/100`} color="text-sky-300" />
          <KpiCard label="Terrestrial Score" value={`${diagnostics.kpis.terrestrialAvgScore}/100`} color="text-orange-300" />
          <KpiCard label="NO2 Trend" value={`${diagnostics.kpis.annualNo2TrendPct}%`} color="text-emerald-300" />
          <KpiCard label="Effective Tariff" value={`$${diagnostics.kpis.weightedRate}/kWh`} color="text-cyan-300" />
        </div>

        <div className="space-y-4 overflow-y-auto pr-1">
          {visibleRecommendations.map((node) => (
            <div key={node.id} className="bg-slate-950 p-4 border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="text-white font-medium text-sm">{node.name}</h3>
                <span
                  className={`text-[10px] px-2 py-1 rounded-full border ${
                    node.mode === 'maritime'
                      ? 'text-sky-300 border-sky-500/40 bg-sky-500/10'
                      : 'text-orange-300 border-orange-500/40 bg-orange-500/10'
                  }`}
                >
                  {node.mode === 'maritime' ? 'Maritime' : 'Terrestrial'}
                </span>
              </div>

              <p className="text-xs text-slate-400 mb-3">{node.recommendation}</p>

              <div className="flex items-center gap-2 text-sm text-teal-300 font-bold">
                Potential: {node.score}%
                <div className="w-full bg-slate-800 h-1 ml-2 rounded">
                  <div className="bg-teal-500 h-1 rounded" style={{ width: `${node.score}%` }} />
                </div>
              </div>

              <p className="text-[11px] text-slate-500 mt-2">
                {node.mode === 'maritime'
                  ? `Berth: ${node.berth} - Ops index: ${node.maritimeOpsIndex}`
                  : `Flow: ${node.truckFlowDaily}/day - Road emission index: ${node.roadEmissionIndex}`}
              </p>

              <p className="text-[11px] text-emerald-200/90 mt-1">
                Estimated CO2 avoided: {Math.round(node.baseline.annualAvoidedTco2).toLocaleString('en-US')} t/year
              </p>
              <p className="text-[11px] text-cyan-200/90 mt-1">
                Estimated energy cost: ${Math.round(node.baseline.annualEnergyCostUsd).toLocaleString('en-US')}/year ·
                Reduction {node.baseline.reductionPct.toFixed(1)}%
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
          <p className="text-xs font-semibold text-slate-300">Source traceability</p>
          {diagnostics.sources.map((source) => (
            <p key={source} className="text-[11px] text-slate-500">
              {source}
            </p>
          ))}
          {/* <p className="text-xs font-semibold text-slate-300 pt-2">Missing data for operational precision</p>
          {diagnostics.missingData.map((line) => (
            <p key={line} className="text-[11px] text-amber-200/90">
              - {line}
            </p>
          ))} */}
        </div>
      </div>

      <div className="flex-1 relative min-w-0">
        <GoogleEarthEstablishmentsMap layerMode={layerMode} />

        <div className="absolute bottom-6 left-6 z-[500] bg-slate-900/90 backdrop-blur border border-slate-700 p-4 rounded-xl text-xs">
          <p className="text-white font-semibold mb-2">Legend</p>
          <div className="flex items-center gap-2 mb-1 text-slate-200">
            <div className="w-3 h-3 rounded-full bg-sky-500 opacity-70" /> Maritime (electric forklifts)
          </div>
          <div className="flex items-center gap-2 text-slate-200">
            <div className="w-3 h-3 rounded-full bg-orange-500 opacity-70" /> Terrestrial (heavy cargo)
          </div>
        </div>
      </div>
    </div>
  )
}

function KpiCard({ label, value, color }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
      <p className="text-[10px] text-slate-500 uppercase tracking-wide">{label}</p>
      <p className={`text-sm font-bold ${color}`}>{value}</p>
    </div>
  )
}

KpiCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
}

function ProjectComparisonPanel({
  selectedProject,
  projectScenario,
  projectCandidates,
  selectedProjectId,
  setSelectedProjectId,
  baseline,
}) {
  if (!selectedProject || !projectScenario) {
    return null
  }

  const isTerrestrial = selectedProject.mode === 'terrestrial'
  const profile = isTerrestrial ? baseline.operationProfiles.terrestrial : baseline.operationProfiles.maritime

  return (
    <div className="mb-6 rounded-xl border border-teal-500/20 bg-teal-500/5 p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <p className="text-xs font-semibold text-teal-300 uppercase tracking-wide">Project Comparison</p>
        <select
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-md px-2 py-1 text-xs text-slate-100"
        >
          {projectCandidates.map((node) => (
            <option key={node.id} value={node.id} className="bg-slate-900">
              {node.name}
            </option>
          ))}
        </select>
      </div>

      <p className="text-sm text-white font-medium mb-3">{selectedProject.name}</p>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <KpiCard label="Before (Diesel)" value={`${Math.round(projectScenario.beforeCo2T).toLocaleString('en-US')} tCO2/year`} color="text-rose-300" />
        <KpiCard label="After (Electric)" value={`${Math.round(projectScenario.afterCo2T).toLocaleString('en-US')} tCO2/year`} color="text-emerald-300" />
        <KpiCard label="CO2 Avoided" value={`${Math.round(projectScenario.avoidedCo2T).toLocaleString('en-US')} t/year`} color="text-cyan-300" />
        <KpiCard label="Reduction" value={`${projectScenario.reductionPct.toFixed(1)}%`} color="text-lime-300" />
      </div>

      <p className="text-xs text-slate-300">
        Recommended annual energy cost: ${Math.round(projectScenario.annualEnergyCostUsd).toLocaleString('en-US')} · Segment{' '}
        {isTerrestrial ? 'terrestrial' : 'maritime'} · Score {selectedProject.score}/100
      </p>

      <div className="mt-4 rounded-lg border border-slate-700 bg-slate-950/70 p-3 space-y-2">
        <p className="text-[11px] font-semibold text-slate-200 uppercase tracking-wide">Why these metrics decrease</p>

        <p className="text-[11px] text-slate-300">
          Before (Diesel): annual activity × diesel factor.
          {isTerrestrial
            ? ` Uses ${baseline.emissions.dieselTruckGco2PerKm.reference} gCO2/km as baseline for heavy trucks.`
            : ` Uses ${baseline.emissions.dieselKgCo2PerLiter} kgCO2/L and 4.2 L/h consumption for diesel forklifts.`}
        </p>

        <p className="text-[11px] text-slate-300">
          After (Electric): annual activity × electric consumption × Ecuador grid factor.
          Grid factor used: {baseline.emissions.gridFactorTco2eqPerMwh} tCO2eq/MWh.
          {isTerrestrial
            ? ` Truck consumption: ${baseline.consumption.electricTruckKwhPerKm.reference} kWh/km.`
            : ` 3T forklift consumption: ${baseline.consumption.forklift3tKwhPerHour.reference} kWh/h.`}
        </p>

        <p className="text-[11px] text-slate-300">
          CO2 avoided: Before - After = {Math.round(projectScenario.beforeCo2T).toLocaleString('en-US')} -{' '}
          {Math.round(projectScenario.afterCo2T).toLocaleString('en-US')} = {Math.round(projectScenario.avoidedCo2T).toLocaleString('en-US')} tCO2/year.
        </p>

        <p className="text-[11px] text-slate-300">
          Energy cost: annual kWh × effective tariff. Effective tariff = time-of-use energy + demand charge. Applied load profile ({isTerrestrial ? 'terrestrial' : 'maritime'}): peak{' '}
          {Math.round(profile.peakShare * 100)}%, mid {Math.round(profile.midShare * 100)}%, valley {Math.round(profile.valleyShare * 100)}%.
        </p>

        <p className="text-[11px] text-slate-400">
          Key assumption: operations migrate from diesel to electric while keeping the same logistics activity level.
        </p>
      </div>
    </div>
  )
}

ProjectComparisonPanel.propTypes = {
  selectedProject: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    mode: PropTypes.string.isRequired,
    score: PropTypes.number.isRequired,
  }),
  projectScenario: PropTypes.shape({
    beforeCo2T: PropTypes.number.isRequired,
    afterCo2T: PropTypes.number.isRequired,
    avoidedCo2T: PropTypes.number.isRequired,
    reductionPct: PropTypes.number.isRequired,
    annualEnergyCostUsd: PropTypes.number.isRequired,
  }),
  projectCandidates: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
    })
  ).isRequired,
  selectedProjectId: PropTypes.string.isRequired,
  setSelectedProjectId: PropTypes.func.isRequired,
  baseline: PropTypes.shape({
    emissions: PropTypes.shape({
      dieselTruckGco2PerKm: PropTypes.shape({ reference: PropTypes.number.isRequired }).isRequired,
      dieselKgCo2PerLiter: PropTypes.number.isRequired,
      gridFactorTco2eqPerMwh: PropTypes.number.isRequired,
    }).isRequired,
    consumption: PropTypes.shape({
      electricTruckKwhPerKm: PropTypes.shape({ reference: PropTypes.number.isRequired }).isRequired,
      forklift3tKwhPerHour: PropTypes.shape({ reference: PropTypes.number.isRequired }).isRequired,
    }).isRequired,
    operationProfiles: PropTypes.shape({
      terrestrial: PropTypes.shape({
        peakShare: PropTypes.number.isRequired,
        midShare: PropTypes.number.isRequired,
        valleyShare: PropTypes.number.isRequired,
      }).isRequired,
      maritime: PropTypes.shape({
        peakShare: PropTypes.number.isRequired,
        midShare: PropTypes.number.isRequired,
        valleyShare: PropTypes.number.isRequired,
      }).isRequired,
    }).isRequired,
  }).isRequired,
}

ProjectComparisonPanel.defaultProps = {
  selectedProject: null,
  projectScenario: null,
}
