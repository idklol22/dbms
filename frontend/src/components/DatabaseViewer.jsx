import { useState, useEffect } from 'react'
import client from '../api/client'
import { Database, Table2, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

const TABLE_LABELS = {
  users: 'Users', product: 'Product', orders: 'Orders', order_item: 'Order Item',
  order_status: 'Order Status', order_tracking: 'Order Tracking', payment: 'Payment',
}

const TABLE_COLORS = {
  users: 'bg-blue-500', product: 'bg-purple-500', orders: 'bg-iki-clay',
  order_item: 'bg-amber-500', order_status: 'bg-iki-sage', order_tracking: 'bg-cyan-600', payment: 'bg-pink-500',
}

function formatCellValue(value, colName) {
  if (value === null || value === undefined) return '-'
  if (colName.includes('date') || colName.includes('_at')) {
    const d = new Date(value)
    if (!isNaN(d)) return d.toLocaleString()
  }
  if (colName === 'total_amount' || colName === 'price' || colName === 'item_price') {
    return `$${parseFloat(value).toFixed(2)}`
  }
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export default function DatabaseViewer() {
  const [tables, setTables] = useState([])
  const [counts, setCounts] = useState({})
  const [selectedTable, setSelectedTable] = useState(null)
  const [tableData, setTableData] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchTables = async () => {
    try {
      const { data } = await client.get('/admin/tables')
      setTables(data.tables)
      setCounts(data.counts)
      if (!selectedTable && data.tables.length > 0) loadTable(data.tables[0])
    } catch (err) {
      toast.error('Failed to load tables')
    }
  }

  const loadTable = async (tableName) => {
    setSelectedTable(tableName)
    setLoading(true)
    try {
      const { data } = await client.get(`/admin/tables/${tableName}`)
      setTableData(data)
    } catch (err) {
      toast.error('Failed to load table data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTables() }, [])

  const columnNames = tableData ? Object.keys(tableData.rows[0] || {}) : []

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {tables.map((table) => (
          <button
            key={table}
            onClick={() => loadTable(table)}
            className={`p-4 rounded-xl border transition-all text-left ${
              selectedTable === table
                ? 'bg-white border-iki-clay/30 shadow-md'
                : 'bg-white border-iki-stone hover:border-iki-warm-300'
            }`}
          >
            <div className={`w-8 h-8 rounded-lg ${TABLE_COLORS[table]} flex items-center justify-center mb-2`}>
              <Table2 size={14} className="text-white" />
            </div>
            <p className={`text-xs font-semibold truncate ${selectedTable === table ? 'text-iki-ink' : 'text-iki-graphite'}`}>
              {TABLE_LABELS[table]}
            </p>
            <p className="text-lg font-bold text-iki-ink mt-1">{counts[table] ?? '...'}</p>
            <p className="text-[10px] text-iki-drift uppercase tracking-wider">rows</p>
          </button>
        ))}
      </div>

      {selectedTable && (
        <div className="glass-card overflow-hidden animate-fadeIn">
          <div className="p-5 border-b border-iki-stone flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg ${TABLE_COLORS[selectedTable]} flex items-center justify-center`}>
                <Database size={16} className="text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-iki-ink">{TABLE_LABELS[selectedTable]}</h3>
                <p className="text-xs text-iki-drift">{tableData?.total ?? 0} rows returned</p>
              </div>
            </div>
            <button onClick={() => loadTable(selectedTable)} className="flex items-center gap-2 text-sm text-iki-drift hover:text-iki-clay transition-colors">
              <RefreshCw size={14} /> Reload
            </button>
          </div>
          {loading && (
            <div className="flex items-center justify-center py-16">
              <div className="w-6 h-6 border-2 border-iki-clay border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          {!loading && tableData && tableData.rows.length === 0 && (
            <div className="text-center py-16 text-iki-drift">
              <Table2 size={36} className="mx-auto mb-3 opacity-30" />
              <p>This table is empty</p>
            </div>
          )}
          {!loading && tableData && tableData.rows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-iki-stone">
                    {columnNames.map((col) => (
                      <th key={col} className="text-left text-[11px] text-iki-drift font-semibold uppercase tracking-wider px-4 py-3 whitespace-nowrap">
                        {col.replace(/_/g, ' ')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableData.rows.map((row, i) => (
                    <tr key={i} className="border-b border-iki-sand/50 hover:bg-iki-sand/30 transition-colors">
                      {columnNames.map((col) => (
                        <td key={col} className="px-4 py-3 text-sm text-iki-graphite whitespace-nowrap max-w-[250px] truncate">
                          {formatCellValue(row[col], col)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
