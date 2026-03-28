import { Globe2 } from 'lucide-react'
import NavItem from '../ui/NavItem'

export default function Sidebar({ navItems, activeTab, onSelect, footerItem }) {
  return (
    <aside className="w-20 lg:w-64 bg-slate-900 border-r border-slate-800 flex flex-col items-center lg:items-stretch py-6 transition-all duration-300 z-20 shadow-2xl">
      <div className="flex items-center justify-center lg:justify-start lg:px-6 mb-10 gap-3">
        <div className="bg-teal-500 p-2 rounded-lg">
          <Globe2 className="w-6 h-6 text-slate-950" />
        </div>
        <span className="hidden lg:block text-xl font-bold text-white tracking-wider">LOGIHAUL</span>
      </div>

      <nav className="flex flex-col gap-4 w-full px-2 lg:px-4">
        {navItems.map((item) => (
          <NavItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            isActive={activeTab === item.id}
            onClick={() => onSelect(item.id)}
          />
        ))}
      </nav>

      <div className="mt-auto px-2 lg:px-4 flex flex-col gap-4 w-full">
        <NavItem icon={footerItem.icon} label={footerItem.label} isActive={false} onClick={() => {}} />
      </div>
    </aside>
  )
}
