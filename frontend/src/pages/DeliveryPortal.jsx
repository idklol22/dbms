import { useState, useEffect } from 'react'
import client from '../api/client'
import TaskCard from '../components/TaskCard'
import OrderStepper from '../components/OrderStepper'
import { Truck, RefreshCw, Inbox, CheckCircle2, Package } from 'lucide-react'
import toast from 'react-hot-toast'

export default function DeliveryPortal() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('pending')
  const [selectedOrder, setSelectedOrder] = useState(null)

  const fetchTasks = async () => {
    try {
      const { data } = await client.get('/orders/delivery-tasks')
      setTasks(data)
    } catch (err) {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
    const interval = setInterval(fetchTasks, 10000)
    return () => clearInterval(interval)
  }, [])

  const packedTasks = tasks.filter(t => t.status_name === 'Packed')
  const shippedTasks = tasks.filter(t => t.status_name === 'Shipped')

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-iki-ink mb-1">Delivery Portal</h1>
          <p className="text-iki-drift">Manage and update order deliveries</p>
        </div>
        <button onClick={fetchTasks} className="btn-primary flex items-center gap-2">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
            <Package size={22} className="text-amber-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-iki-ink">{packedTasks.length}</p>
            <p className="text-xs text-iki-drift uppercase tracking-wider font-semibold">Ready to Ship</p>
          </div>
        </div>
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center">
            <Truck size={22} className="text-purple-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-iki-ink">{shippedTasks.length}</p>
            <p className="text-xs text-iki-drift uppercase tracking-wider font-semibold">In Transit</p>
          </div>
        </div>
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
            <CheckCircle2 size={22} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-iki-ink">{packedTasks.length + shippedTasks.length}</p>
            <p className="text-xs text-iki-drift uppercase tracking-wider font-semibold">Total Active</p>
          </div>
        </div>
      </div>
      <div className="flex gap-2 mb-8">
        <button onClick={() => { setTab('pending'); setSelectedOrder(null) }} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
          tab === 'pending' ? 'bg-iki-clay text-white shadow-md shadow-iki-clay/20' : 'text-iki-graphite hover:text-iki-ink hover:bg-iki-sand'
        }`}>
          <Package size={16} /> Packed ({packedTasks.length})
        </button>
        <button onClick={() => { setTab('transit'); setSelectedOrder(null) }} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
          tab === 'transit' ? 'bg-iki-clay text-white shadow-md shadow-iki-clay/20' : 'text-iki-graphite hover:text-iki-ink hover:bg-iki-sand'
        }`}>
          <Truck size={16} /> In Transit ({shippedTasks.length})
        </button>
      </div>
      {loading && (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-iki-clay border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {!loading && (
        <>
          {selectedOrder && (
            <div className="glass-card p-6 mb-6 animate-fadeIn">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-iki-ink">Tracking: Order #{selectedOrder}</h3>
                <button onClick={() => setSelectedOrder(null)} className="text-sm text-iki-drift hover:text-iki-ink">Close</button>
              </div>
              <OrderStepper orderId={selectedOrder} autoRefresh={true} />
            </div>
          )}
          {tab === 'pending' && (
            <>
              {packedTasks.length === 0 && (
                <div className="text-center py-16 text-iki-drift">
                  <Inbox size={48} className="mx-auto mb-4 opacity-30" />
                  <p className="text-lg">No orders waiting for pickup</p>
                  <p className="text-sm">Packed orders from the admin will appear here</p>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {packedTasks.map(task => (
                  <div key={task.order_id} onClick={() => setSelectedOrder(task.order_id)} className="cursor-pointer">
                    <TaskCard order={task} onUpdate={fetchTasks} />
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === 'transit' && (
            <>
              {shippedTasks.length === 0 && (
                <div className="text-center py-16 text-iki-drift">
                  <Inbox size={48} className="mx-auto mb-4 opacity-30" />
                  <p className="text-lg">No orders in transit</p>
                  <p className="text-sm">Ship packed orders to see them here</p>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {shippedTasks.map(task => (
                  <div key={task.order_id} onClick={() => setSelectedOrder(task.order_id)} className="cursor-pointer">
                    <TaskCard order={task} onUpdate={fetchTasks} />
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
