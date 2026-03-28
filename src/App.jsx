import { useMemo, useState } from 'react'
import { Building2, Leaf, Map as MapIcon, Settings } from 'lucide-react'
import Sidebar from './components/layout/Sidebar'
import RouteCalculationView from './components/views/RouteCalculationView'
import SavingsView from './components/views/SavingsView'
import EstablishmentsView from './components/views/EstablishmentsView'

function App() {
  const [activeTab, setActiveTab] = useState('route')

  const navItems = useMemo(
    () => [
      {
        id: 'savings',
        label: 'Savings Journey',
        icon: <Leaf />,
      },
      {
        id: 'route',
        label: 'Route Calculation',
        icon: <MapIcon />,
      },
      {
        id: 'establishments',
        label: 'Establishments',
        icon: <Building2 />,
      },
    ],
    []
  )

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-200">
      <Sidebar
        navItems={navItems}
        activeTab={activeTab}
        onSelect={setActiveTab}
        footerItem={{ icon: <Settings />, label: 'Settings' }}
      />

      <main className="flex-1 relative bg-slate-950">
        {activeTab === 'savings' && <SavingsView />}
        {activeTab === 'route' && <RouteCalculationView />}
        {activeTab === 'establishments' && <EstablishmentsView />}
      </main>
    </div>
  )
}

export default App
