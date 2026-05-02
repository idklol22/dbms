import { ShoppingCart, Package } from 'lucide-react'

export default function ProductCard({ product, onAddToCart }) {
  const inStock = product.stock_quantity > 0

  return (
    <div className="glass-card overflow-hidden group animate-fadeIn">
      <div className="relative h-48 overflow-hidden">
        <img
          src={product.image_url}
          alt={product.product_name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => { e.target.src = `https://placehold.co/400x400/F0EBE5/C4785B?text=${encodeURIComponent(product.product_name)}` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white/60 to-transparent" />
        <div className={`absolute top-3 right-3 badge ${inStock ? 'bg-iki-sage-light text-iki-sage' : 'bg-red-50 text-red-500'}`}>
          {inStock ? `${product.stock_quantity} in stock` : 'Out of stock'}
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 mb-2">
          <Package size={14} className="text-iki-clay" />
          <h3 className="font-semibold text-iki-ink truncate">{product.product_name}</h3>
        </div>
        <div className="flex items-center justify-between mt-4">
          <span className="text-2xl font-bold text-iki-clay">${parseFloat(product.price).toFixed(2)}</span>
          <button
            id={`add-to-cart-${product.product_id}`}
            onClick={() => onAddToCart(product)}
            disabled={!inStock}
            className="btn-primary flex items-center gap-2 text-sm py-2 px-4"
          >
            <ShoppingCart size={16} />
            Add
          </button>
        </div>
      </div>
    </div>
  )
}
