import { useState, useEffect } from 'react'
import client from '../api/client'
import { Check, Clock, Package, Truck, Home } from 'lucide-react'

const STAGES = [
  { id: 1, name: 'Placed', icon: Clock },
  { id: 2, name: 'Packed', icon: Package },
  { id: 3, name: 'Shipped', icon: Truck },
  { id: 4, name: 'Delivered', icon: Home },
]

export default function OrderStepper({ orderId, autoRefresh = true }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchHistory = async () => {
    try {
      const { data } = await client.get(`/track/${orderId}`)
      setHistory(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory()
    let interval
    if (autoRefresh) {
      interval = setInterval(fetchHistory, 5000)
    }
    return () => clearInterval(interval)
  }, [orderId, autoRefresh])

  const completedIds = history.map(h => h.status_id)
  const currentMax = Math.max(0, ...completedIds)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="w-6 h-6 border-2 border-iki-clay border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="py-4">
      <div className="flex items-center justify-between relative">
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-iki-stone z-0" />
        <div
          className="absolute top-5 left-0 h-0.5 bg-iki-sage z-0 transition-all duration-700"
          style={{ width: `${((currentMax - 1) / (STAGES.length - 1)) * 100}%` }}
        />
        {STAGES.map((stage) => {
          const completed = completedIds.includes(stage.id)
          const isCurrent = stage.id === currentMax
          const historyEntry = history.find(h => h.status_id === stage.id)
          const Icon = stage.icon

          return (
            <div key={stage.id} className="relative z-10 flex flex-col items-center" style={{ width: `${100 / STAGES.length}%` }}>
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
                  completed
                    ? 'bg-iki-sage shadow-md shadow-iki-sage/20'
                    : isCurrent
                      ? 'bg-iki-clay animate-pulse-slow shadow-md shadow-iki-clay/20'
                      : 'bg-iki-sand border-2 border-iki-stone'
                }`}
              >
                {completed ? <Check size={18} className="text-white" /> : <Icon size={18} className={isCurrent ? 'text-white' : 'text-iki-drift'} />}
              </div>
              <span className={`mt-2 text-xs font-semibold ${completed ? 'text-iki-sage' : isCurrent ? 'text-iki-clay' : 'text-iki-drift'}`}>
                {stage.name}
              </span>
              {historyEntry && (
                <span className="text-[10px] text-iki-drift mt-1">
                  {new Date(historyEntry.status_date).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
