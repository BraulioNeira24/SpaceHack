export default function StatCard({ icon, title, value, subtitle, color }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl bg-slate-950 ${color}`}>{icon}</div>
      </div>
      <p className="text-slate-400 text-sm font-medium">{title}</p>
      <h3 className="text-3xl font-bold text-white mt-1 mb-2">{value}</h3>
      <p className="text-xs text-slate-500">{subtitle}</p>
    </div>
  )
}
