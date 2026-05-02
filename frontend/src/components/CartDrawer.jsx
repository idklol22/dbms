import { X, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import client from '../api/client'
import { useState } from 'react'

export default function CartDrawer({ isOpen, onClose, cart, setCart, onOrderPlaced }) {
  const [loading, setLoading] = useState(false)

  const updateQty = (productId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.product_id === productId) {
        const newQty = item.quantity + delta
        if (newQty <= 0) return null
        return { ...item, quantity: newQty }
      }
      return item
    }).filter(Boolean))
  }

  const removeItem = (productId) => {
    setCart(prev => prev.filter(item => item.product_id !== productId))
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const placeOrder = async () => {
    if (cart.length === 0) return
    setLoading(true)
    try {
      const items = cart.map(item => ({ product_id: item.product_id, quantity: item.quantity }))
      await client.post('/orders', { items, payment_method: 'Credit Card' })
      toast.success('Order placed successfully!')
      setCart([])
      onClose()
      if (onOrderPlaced) onOrderPlaced()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-iki-ink/20 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white border-l border-iki-stone h-full flex flex-col animate-slideIn">
        <div className="flex items-center justify-between p-6 border-b border-iki-stone">
          <div className="flex items-center gap-3">
            <ShoppingBag size={22} className="text-iki-clay" />
            <h2 className="text-lg font-bold text-iki-ink">Your Cart</h2>
            <span className="badge bg-iki-blush text-iki-clay">{cart.length}</span>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-iki-sand text-iki-drift">
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 && (
            <div className="text-center py-12 text-iki-drift">
              <ShoppingBag size={48} className="mx-auto mb-4 opacity-30" />
              <p>Your cart is empty</p>
            </div>
          )}
          {cart.map(item => (
            <div key={item.product_id} className="glass-card p-4 flex items-center gap-4">
              <img src={item.image_url} alt={item.product_name} className="w-16 h-16 rounded-lg object-cover"
                onError={(e) => { e.target.src = `https://placehold.co/64x64/F0EBE5/C4785B?text=${encodeURIComponent(item.product_name[0])}` }} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-iki-ink truncate">{item.product_name}</p>
                <p className="text-sm text-iki-clay font-semibold">${parseFloat(item.price).toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => updateQty(item.product_id, -1)} className="w-7 h-7 rounded-lg bg-iki-sand flex items-center justify-center text-iki-graphite hover:text-iki-ink">
                  <Minus size={14} />
                </button>
                <span className="text-sm font-semibold w-6 text-center text-iki-ink">{item.quantity}</span>
                <button onClick={() => updateQty(item.product_id, 1)} className="w-7 h-7 rounded-lg bg-iki-sand flex items-center justify-center text-iki-graphite hover:text-iki-ink">
                  <Plus size={14} />
                </button>
              </div>
              <button onClick={() => removeItem(item.product_id)} className="p-1.5 text-iki-drift hover:text-red-500">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        {cart.length > 0 && (
          <div className="p-6 border-t border-iki-stone space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-iki-graphite">Total</span>
              <span className="text-2xl font-bold text-iki-clay">${total.toFixed(2)}</span>
            </div>
            <button id="place-order-btn" onClick={placeOrder} disabled={loading} className="btn-primary w-full py-3 text-center">
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
