import { useState } from 'react'
import client from '../api/client'
import toast from 'react-hot-toast'
import { Save, Package, DollarSign, Boxes } from 'lucide-react'

export default function InventoryTable({ products, onUpdate }) {
  const [edits, setEdits] = useState({})

  const handleEdit = (id, field, value) => {
    setEdits(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }))
  }

  const handleSave = async (id) => {
    const changes = edits[id]
    if (!changes) return
    try {
      const payload = {}
      if (changes.price !== undefined) payload.price = parseFloat(changes.price)
      if (changes.stock_quantity !== undefined) payload.stock_quantity = parseInt(changes.stock_quantity)
      await client.patch(`/products/${id}`, payload)
      toast.success('Product updated!')
      setEdits(prev => { const copy = { ...prev }; delete copy[id]; return copy })
      if (onUpdate) onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed')
    }
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="p-5 border-b border-iki-stone flex items-center gap-3">
        <Boxes size={20} className="text-iki-clay" />
        <h2 className="text-lg font-bold text-iki-ink">Inventory Management</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-iki-stone">
              <th className="text-left text-xs text-iki-drift font-semibold uppercase tracking-wider px-5 py-3">Product</th>
              <th className="text-left text-xs text-iki-drift font-semibold uppercase tracking-wider px-5 py-3">Price</th>
              <th className="text-left text-xs text-iki-drift font-semibold uppercase tracking-wider px-5 py-3">Stock</th>
              <th className="text-right text-xs text-iki-drift font-semibold uppercase tracking-wider px-5 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.product_id} className="border-b border-iki-sand/50 hover:bg-iki-sand/30 transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <img src={product.image_url} alt={product.product_name} className="w-10 h-10 rounded-lg object-cover"
                      onError={(e) => { e.target.src = `https://placehold.co/40x40/F0EBE5/C4785B?text=${product.product_name[0]}` }} />
                    <span className="text-sm font-medium text-iki-ink">{product.product_name}</span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="relative w-28">
                    <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-iki-drift" />
                    <input type="number" step="0.01" defaultValue={product.price} onChange={(e) => handleEdit(product.product_id, 'price', e.target.value)} className="input-field pl-8 py-2 text-sm" />
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="relative w-24">
                    <Package size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-iki-drift" />
                    <input type="number" defaultValue={product.stock_quantity} onChange={(e) => handleEdit(product.product_id, 'stock_quantity', e.target.value)} className="input-field pl-8 py-2 text-sm" />
                  </div>
                </td>
                <td className="px-5 py-4 text-right">
                  {edits[product.product_id] && (
                    <button onClick={() => handleSave(product.product_id)} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1 ml-auto">
                      <Save size={14} /> Save
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
