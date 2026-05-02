import { useState } from 'react'
import OrderStepper from './OrderStepper'
import { ChevronDown, ChevronUp, RefreshCw } from 'lucide-react'

export default function OrderList({ orders, onRefresh }) {
  const [expanded, setExpanded] = useState(null)

  const statusColors = {
    Placed: 'bg-blue-50 text-blue-600',
    Packed: 'bg-amber-50 text-amber-600',
    Shipped: 'bg-purple-50 text-purple-600',
    Delivered: 'bg-emerald-50 text-emerald-600',
    Cancelled: 'bg-red-50 text-red-500',
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-iki-ink">My Orders</h2>
        <button onClick={onRefresh} className="flex items-center gap-2 text-sm text-iki-drift hover:text-iki-clay transition-colors">
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>
      {orders.length === 0 && (
        <div className="text-center py-12 text-iki-drift">
          <p>No orders yet. Start shopping!</p>
        </div>
      )}
      {orders.map((order, i) => (
        <div key={order.order_id} className="glass-card overflow-hidden animate-fadeIn" style={{ animationDelay: `${i * 50}ms` }}>
          <button
            className="w-full p-5 flex items-center justify-between text-left"
            onClick={() => setExpanded(expanded === order.order_id ? null : order.order_id)}
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-iki-blush/50 flex items-center justify-center text-iki-clay font-bold text-sm">
                #{order.order_id}
              </div>
              <div>
                <p className="text-sm font-medium text-iki-ink">
                  {new Date(order.order_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
                <p className="text-xs text-iki-drift">${parseFloat(order.total_amount).toFixed(2)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`badge ${statusColors[order.status_name] || 'bg-gray-50 text-gray-500'}`}>
                {order.status_name}
              </span>
              {expanded === order.order_id ? <ChevronUp size={18} className="text-iki-drift" /> : <ChevronDown size={18} className="text-iki-drift" />}
            </div>
          </button>
          {expanded === order.order_id && (
            <div className="px-5 pb-5 border-t border-iki-stone pt-4">
              <OrderStepper orderId={order.order_id} />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
