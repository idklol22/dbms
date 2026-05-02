import { useState, useEffect } from 'react'
import client from '../api/client'
import InventoryTable from '../components/InventoryTable'
import RevenueChart from '../components/RevenueChart'
import DatabaseViewer from '../components/DatabaseViewer'
import { RefreshCw, DollarSign, TrendingUp, PackageCheck, Clock, ArrowRight, Database } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
  const [products, setProducts] = useState([])
  const [analytics, setAnalytics] = useState([])
  const [orders, setOrders] = useState([])
  const [tab, setTab] = useState('orders')
  const [packingId, setPackingId] = useState(null)

  const fetchAll = async () => {
    try {
      const [prodRes, analyticsRes, ordersRes] = await Promise.all([
        client.get('/products'),
        client.get('/admin/analytics'),
        client.get('/orders'),
      ])
      setProducts(prodRes.data)
      setAnalytics(analyticsRes.data)
      setOrders(ordersRes.data)
    } catch (err) {
      toast.error('Failed to load data')
    }
  }

  useEffect(() => { fetchAll() }, [])

  const handlePack = async (orderId) => {
    setPackingId(orderId)
    try {
      await client.patch(`/orders/${orderId}/status`, { status_id: 2 })
      toast.success(`Order #${orderId} marked as Packed!`)
      fetchAll()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to pack order')
    } finally {
      setPackingId(null)
    }
  }

  const totalRevenue = analytics.reduce((sum, a) => sum + parseFloat(a.total_revenue || 0), 0)
  const totalSold = analytics.reduce((sum, a) => sum + parseInt(a.total_quantity_sold || 0), 0)
  const placedOrders = orders.filter(o => o.status_name === 'Placed')
  const packedOrders = orders.filter(o => o.status_name === 'Packed')
  const shippedOrders = orders.filter(o => o.status_name === 'Shipped')

  const statusColors = {
    Placed: 'bg-blue-50 text-blue-600',
    Packed: 'bg-amber-50 text-amber-600',
    Shipped: 'bg-purple-50 text-purple-600',
    Delivered: 'bg-emerald-50 text-emerald-600',
    Cancelled: 'bg-red-50 text-red-500',
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-iki-ink mb-1">Admin Command Center</h1>
          <p className="text-iki-drift">Manage orders, inventory, and analytics</p>
        </div>
        <button onClick={fetchAll} className="btn-primary flex items-center gap-2">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
            <Clock size={22} className="text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-iki-ink">{placedOrders.length}</p>
            <p className="text-xs text-iki-drift uppercase tracking-wider font-semibold">Needs Packing</p>
          </div>
        </div>
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
            <PackageCheck size={22} className="text-amber-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-iki-ink">{packedOrders.length + shippedOrders.length}</p>
            <p className="text-xs text-iki-drift uppercase tracking-wider font-semibold">In Progress</p>
          </div>
        </div>
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
            <DollarSign size={22} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-iki-ink">${totalRevenue.toFixed(2)}</p>
            <p className="text-xs text-iki-drift uppercase tracking-wider font-semibold">Revenue</p>
          </div>
        </div>
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-iki-blush/50 flex items-center justify-center">
            <TrendingUp size={22} className="text-iki-clay" />
          </div>
          <div>
            <p className="text-2xl font-bold text-iki-ink">{totalSold}</p>
            <p className="text-xs text-iki-drift uppercase tracking-wider font-semibold">Units Sold</p>
          </div>
        </div>
      </div>
      <div className="flex gap-2 mb-8 flex-wrap">
        {['orders', 'inventory', 'analytics', 'database'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all capitalize ${
              tab === t ? 'bg-iki-clay text-white shadow-md shadow-iki-clay/20' : 'text-iki-graphite hover:text-iki-ink hover:bg-iki-sand'
            }`}>
            {t === 'database' && <Database size={15} />}
            {t === 'orders' ? `Orders (${orders.length})` : t === 'inventory' ? 'Inventory' : t === 'analytics' ? 'Analytics' : 'Database'}
          </button>
        ))}
      </div>
      {tab === 'orders' && (
        <div className="space-y-4">
          {placedOrders.length > 0 && (
            <div className="glass-card p-5 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-3 h-3 rounded-full bg-blue-400 animate-pulse" />
                <h3 className="text-lg font-bold text-iki-ink">Awaiting Packing ({placedOrders.length})</h3>
              </div>
              <div className="space-y-3">
                {placedOrders.map((order) => (
                  <div key={order.order_id} className="flex items-center justify-between p-4 rounded-xl bg-iki-sand/40 border border-iki-stone hover:border-blue-300 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-sm">#{order.order_id}</div>
                      <div>
                        <p className="text-sm font-medium text-iki-ink">{order.customer_name}</p>
                        <p className="text-xs text-iki-drift">{new Date(order.order_date).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-lg font-bold text-iki-clay">${parseFloat(order.total_amount).toFixed(2)}</span>
                      <button onClick={() => handlePack(order.order_id)} disabled={packingId === order.order_id} className="btn-primary flex items-center gap-2 text-sm py-2">
                        {packingId === order.order_id ? 'Packing...' : 'Pack Order'}
                        {packingId !== order.order_id && <ArrowRight size={16} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="glass-card overflow-hidden">
            <div className="p-5 border-b border-iki-stone">
              <h3 className="text-lg font-bold text-iki-ink">All Orders</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-iki-stone">
                    <th className="text-left text-xs text-iki-drift font-semibold uppercase tracking-wider px-5 py-3">Order</th>
                    <th className="text-left text-xs text-iki-drift font-semibold uppercase tracking-wider px-5 py-3">Customer</th>
                    <th className="text-left text-xs text-iki-drift font-semibold uppercase tracking-wider px-5 py-3">Date</th>
                    <th className="text-left text-xs text-iki-drift font-semibold uppercase tracking-wider px-5 py-3">Amount</th>
                    <th className="text-left text-xs text-iki-drift font-semibold uppercase tracking-wider px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.order_id} className="border-b border-iki-sand/50 hover:bg-iki-sand/30 transition-colors">
                      <td className="px-5 py-4 text-sm font-semibold text-iki-clay">#{order.order_id}</td>
                      <td className="px-5 py-4 text-sm text-iki-graphite">{order.customer_name}</td>
                      <td className="px-5 py-4 text-sm text-iki-drift">{new Date(order.order_date).toLocaleDateString()}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-iki-ink">${parseFloat(order.total_amount).toFixed(2)}</td>
                      <td className="px-5 py-4">
                        <span className={`badge ${statusColors[order.status_name] || 'bg-gray-50 text-gray-500'}`}>{order.status_name}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {tab === 'inventory' && <InventoryTable products={products} onUpdate={fetchAll} />}
      {tab === 'analytics' && <RevenueChart data={analytics} />}
      {tab === 'database' && <DatabaseViewer />}
    </div>
  )
}
