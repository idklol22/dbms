import { useState, useEffect } from 'react'
import client from '../api/client'
import ProductCard from '../components/ProductCard'
import CartDrawer from '../components/CartDrawer'
import OrderList from '../components/OrderList'
import { ShoppingCart, Store, Package } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CustomerDashboard() {
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [tab, setTab] = useState('shop')

  const fetchProducts = async () => {
    try {
      const { data } = await client.get('/products')
      setProducts(data)
    } catch (err) {
      toast.error('Failed to load products')
    }
  }

  const fetchOrders = async () => {
    try {
      const { data } = await client.get('/orders')
      setOrders(data)
    } catch (err) {
      toast.error('Failed to load orders')
    }
  }

  useEffect(() => { fetchProducts(); fetchOrders() }, [])

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product_id === product.product_id)
      if (existing) {
        return prev.map(item => item.product_id === product.product_id ? { ...item, quantity: item.quantity + 1 } : item)
      }
      return [...prev, { ...product, quantity: 1 }]
    })
    toast.success(`${product.product_name} added to cart`)
  }

  const handleOrderPlaced = () => { fetchOrders(); fetchProducts() }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-iki-ink mb-1">Dashboard</h1>
          <p className="text-iki-drift">Browse products and track your orders</p>
        </div>
        <button id="open-cart-btn" onClick={() => setCartOpen(true)} className="relative btn-primary flex items-center gap-2">
          <ShoppingCart size={18} />
          Cart
          {cart.length > 0 && (
            <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
              {cart.reduce((sum, i) => sum + i.quantity, 0)}
            </span>
          )}
        </button>
      </div>
      <div className="flex gap-2 mb-8">
        <button onClick={() => setTab('shop')} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
          tab === 'shop' ? 'bg-iki-clay text-white shadow-md shadow-iki-clay/20' : 'text-iki-graphite hover:text-iki-ink hover:bg-iki-sand'
        }`}>
          <Store size={16} /> Shop
        </button>
        <button onClick={() => { setTab('orders'); fetchOrders() }} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
          tab === 'orders' ? 'bg-iki-clay text-white shadow-md shadow-iki-clay/20' : 'text-iki-graphite hover:text-iki-ink hover:bg-iki-sand'
        }`}>
          <Package size={16} /> My Orders
          {orders.length > 0 && <span className="badge bg-iki-blush text-iki-clay text-xs">{orders.length}</span>}
        </button>
      </div>
      {tab === 'shop' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map(product => <ProductCard key={product.product_id} product={product} onAddToCart={addToCart} />)}
        </div>
      )}
      {tab === 'orders' && <OrderList orders={orders} onRefresh={fetchOrders} />}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} cart={cart} setCart={setCart} onOrderPlaced={handleOrderPlaced} />
    </div>
  )
}
