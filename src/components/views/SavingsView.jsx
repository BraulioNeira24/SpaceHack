import { BarChart3, Ship, TrendingDown, Zap } from 'lucide-react'
import StatCard from '../ui/StatCard'

export default function SavingsView() {
  return (
    <div className="h-full p-8 overflow-y-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Savings Journey</h1>
        <p className="text-slate-400">
          Global summary of ecological impact and resource optimization.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          icon={<TrendingDown />}
          title="Total CO2 Avoided"
          value="1,245 Ton"
          subtitle="Equivalent to planting 50,000 trees"
          color="text-teal-400"
        />
        <StatCard
          icon={<Zap />}
          title="Fuel Saved"
          value="$ 452,000"
          subtitle="In the last 12 months"
          color="text-amber-400"
        />
        <StatCard
          icon={<Ship />}
          title="Optimized Trips"
          value="128"
          subtitle="Docking idle times reduced to zero"
          color="text-blue-400"
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-white">
          <BarChart3 className="text-teal-500" />
          Comparative Analysis (Local dataset)
        </h2>

        <div className="h-64 flex items-end justify-around gap-4 pt-10">
          {[
            { month: 'Jan', height: 40 },
            { month: 'Feb', height: 70 },
            { month: 'Mar', height: 45 },
            { month: 'Apr', height: 90 },
            { month: 'May', height: 60 },
            { month: 'Jun', height: 100 },
          ].map((entry) => (
            <div key={entry.month} className="flex flex-col items-center gap-2 w-full">
              <div className="w-full flex justify-center gap-2">
                <div className="w-1/3 bg-slate-700 rounded-t-sm" style={{ height: `${entry.height}%` }} />
                <div className="w-1/3 bg-teal-500 rounded-t-sm" style={{ height: `${entry.height * 0.4}%` }} />
              </div>
              <span className="text-xs text-slate-500">{entry.month}</span>
            </div>
          ))}
        </div>

        <div className="flex justify-center mt-6 gap-6 text-sm text-slate-400">
          <span className="flex items-center gap-2">
            <div className="w-3 h-3 bg-slate-700 rounded-full" /> Traditional Emissions
          </span>
          <span className="flex items-center gap-2">
            <div className="w-3 h-3 bg-teal-500 rounded-full" /> LogiHaul Emissions
          </span>
        </div>
      </div>
    </div>
  )
}
