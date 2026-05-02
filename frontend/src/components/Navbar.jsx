import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, Package, Truck, LayoutDashboard } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const roleConfig = {
    customer: { icon: Package, label: 'My Orders', path: '/dashboard', color: 'text-iki-clay' },
    delivery: { icon: Truck, label: 'Deliveries', path: '/delivery', color: 'text-iki-sage' },
    admin: { icon: LayoutDashboard, label: 'Admin Panel', path: '/admin', color: 'text-iki-plum' }
  }

  const config = roleConfig[user?.role] || roleConfig.customer
  const Icon = config.icon

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-iki-clay flex items-center justify-center group-hover:scale-110 transition-transform">
            <Package size={20} className="text-white" />
          </div>
          <span className="text-xl font-bold text-iki-ink">OrderTracker</span>
        </Link>
        <div className="flex items-center gap-6">
          <Link to={config.path} className={`flex items-center gap-2 ${config.color} hover:opacity-70 transition-opacity`}>
            <Icon size={18} />
            <span className="font-medium text-sm">{config.label}</span>
          </Link>
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-iki-sand/60">
            <div className="w-8 h-8 rounded-lg bg-iki-clay flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-iki-ink">{user?.name}</p>
              <p className="text-xs text-iki-drift capitalize">{user?.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="p-2 rounded-lg hover:bg-iki-sand transition-colors text-iki-drift hover:text-red-500">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  )
}
