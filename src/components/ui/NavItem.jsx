export default function NavItem({ icon, label, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 p-3 rounded-xl transition-all w-full ${
        isActive
          ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20 shadow-[0_0_15px_rgba(20,184,166,0.1)]'
          : 'text-slate-400 hover:text-white hover:bg-slate-800 border border-transparent'
      }`}
      title={label}
    >
      <div className={`${isActive ? 'scale-110' : ''} transition-transform`}>{icon}</div>
      <span className="hidden lg:block font-medium text-sm whitespace-nowrap">{label}</span>
    </button>
  )
}
