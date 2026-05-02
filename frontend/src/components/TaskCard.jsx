import { useState, useEffect } from 'react'
import client from '../api/client'
import toast from 'react-hot-toast'
import { ArrowRight, MapPin, User, ChevronDown, ChevronUp, Package } from 'lucide-react'

const nextStatus = { 2: { id: 3, label: 'Mark as Shipped' }, 3: { id: 4, label: 'Mark as Delivered' } }

export default function TaskCard({ order, onUpdate }) {
  const [loading, setLoading] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [items, setItems] = useState([])
  const next = nextStatus[order.status_id]

  const fetchItems = async () => {
    try {
      const { data } = await client.get(`/orders/${order.order_id}`)
      setItems(data.items || [])
    } catch (err) {
      setItems([])
    }
  }

  useEffect(() => {
    if (expanded && items.length === 0) {
      fetchItems()
    }
  }, [expanded])

  const handleUpdate = async () => {
    if (!next) return
    setLoading(true)
    try {
      await client.patch(`/orders/${order.order_id}/status`, { status_id: next.id })
      toast.success(`Order #${order.order_id} updated!`)
      if (onUpdate) onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="glass-card overflow-hidden animate-fadeIn">
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm ${order.status_name === 'Packed' ? 'bg-amber-500' : 'bg-purple-500'}`}>
              #{order.order_id}
            </div>
            <div>
              <p className="font-semibold text-iki-ink">Order #{order.order_id}</p>
              <p className="text-xs text-iki-drift">{new Date(order.order_date).toLocaleDateString()}</p>
            </div>
          </div>
          <span className={`badge ${order.status_name === 'Packed' ? 'bg-amber-50 text-amber-600' : 'bg-purple-50 text-purple-600'}`}>
            {order.status_name}
          </span>
        </div>
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-iki-graphite">
            <User size={14} />
            <span>{order.customer_name}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-iki-graphite">
            <MapPin size={14} />
            <span className="truncate">{order.address || 'No address'}</span>
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between text-xs text-iki-drift hover:text-iki-ink transition-colors py-2 mb-3"
        >
          <span className="flex items-center gap-1.5"><Package size={13} /> View Items</span>
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {expanded && (
          <div className="mb-4 space-y-2 animate-fadeIn">
            {items.map((item) => (
              <div key={item.product_id} className="flex items-center gap-3 p-3 rounded-xl bg-iki-sand/50">
                <img src={item.image_url} alt={item.product_name} className="w-10 h-10 rounded-lg object-cover"
                  onError={(e) => { e.target.src = `https://placehold.co/40x40/F0EBE5/C4785B?text=${item.product_name?.[0]}` }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-iki-ink truncate">{item.product_name}</p>
                  <p className="text-xs text-iki-drift">Qty: {item.quantity}</p>
                </div>
                <span className="text-sm font-semibold text-iki-clay">${(parseFloat(item.item_price) * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            {items.length === 0 && (
              <div className="flex items-center justify-center py-3">
                <div className="w-4 h-4 border-2 border-iki-clay border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
        )}
        <div className="flex items-center justify-between pt-3 border-t border-iki-stone">
          <span className="text-lg font-bold text-iki-clay">${parseFloat(order.total_amount).toFixed(2)}</span>
          {next && (
            <button id={`update-order-${order.order_id}`} onClick={handleUpdate} disabled={loading} className="btn-primary flex items-center gap-2 text-sm py-2">
              {loading ? 'Updating...' : next.label}
              {!loading && <ArrowRight size={16} />}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
