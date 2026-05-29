import { useState, useEffect } from 'react'
import { Truck, MapPin, Loader2 } from 'lucide-react'
import { getAllOrders, updateOrderStatus } from '../../lib/orders'

interface Props { profile: any }

export function CourierDashboard({ profile }: Props) {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllOrders().then(setOrders).finally(() => setLoading(false))
  }, [])

  const shippingOrders = orders.filter((o) => o.status === 'shipping')
  const qualityOrders = orders.filter((o) => o.status === 'quality_check')

  const markDelivered = async (orderId: number) => {
    await updateOrderStatus({ data: { orderId, status: 'delivered' } })
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: 'delivered' } : o))
  }

  const pickUp = async (orderId: number) => {
    await updateOrderStatus({ data: { orderId, status: 'shipping' } })
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: 'shipping' } : o))
  }

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="rounded-2xl p-6" style={{ background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.12)' }}>
        <div className="flex items-center gap-3 mb-2">
          <Truck size={20} style={{ color: '#4ade80' }} />
          <h2 className="text-xl font-bold">Кабінет кур'єра</h2>
        </div>
        <p className="text-sm" style={{ color: '#666' }}>Забирайте готові замовлення та доставляйте клієнтам</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Готові до видачі', value: qualityOrders.length, color: '#a78bfa' },
          { label: 'В доставці', value: shippingOrders.length, color: '#4ade80' },
        ].map((s) => (
          <div key={s.label} className="p-4 rounded-2xl text-center" style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
            <div className="text-2xl font-black" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs mt-1" style={{ color: '#555' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Ready for pickup */}
      {qualityOrders.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-3" style={{ color: '#888' }}>ГОТОВІ ДО ВИДАЧІ</h3>
          <div className="space-y-3">
            {qualityOrders.map((order) => (
              <div key={order.id} className="p-4 rounded-2xl flex items-center justify-between gap-3" style={{ background: 'rgba(167,139,250,0.04)', border: '1px solid rgba(167,139,250,0.1)' }}>
                <div>
                  <div className="font-medium text-sm">{order.title}</div>
                  <div className="text-xs mt-0.5 font-mono" style={{ color: '#555' }}>#{order.trackingCode}</div>
                </div>
                <button onClick={() => pickUp(order.id)} className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all hover:opacity-80 flex items-center gap-1.5" style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.2)' }}>
                  <Truck size={12} /> Забрати
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* In delivery */}
      {shippingOrders.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-3" style={{ color: '#888' }}>В ДОСТАВЦІ</h3>
          <div className="space-y-3">
            {shippingOrders.map((order) => (
              <div key={order.id} className="p-4 rounded-2xl flex items-center justify-between gap-3" style={{ background: 'rgba(52,211,153,0.04)', border: '1px solid rgba(52,211,153,0.1)' }}>
                <div>
                  <div className="font-medium text-sm">{order.title}</div>
                  <div className="text-xs mt-0.5 font-mono" style={{ color: '#555' }}>#{order.trackingCode}</div>
                </div>
                <button onClick={() => markDelivered(order.id)} className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all hover:opacity-80" style={{ background: 'rgba(0,255,136,0.1)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.2)' }}>
                  ✓ Доставлено
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading && <div className="flex justify-center py-8"><Loader2 size={20} className="animate-spin" style={{ color: '#333' }} /></div>}
    </div>
  )
}
