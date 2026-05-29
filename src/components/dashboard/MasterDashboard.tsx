import { useState, useEffect } from 'react'
import { Settings, CheckCircle2, Clock, AlertCircle, Loader2 } from 'lucide-react'
import { getAllOrders, updateOrderStatus } from '../../lib/orders'

interface Props { profile: any }

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending:       { label: 'Очікує',     color: '#fbbf24', bg: 'rgba(251,191,36,0.08)' },
  printing:      { label: 'Друкується', color: '#00d4ff', bg: 'rgba(0,212,255,0.08)' },
  quality_check: { label: 'Контроль',   color: '#a78bfa', bg: 'rgba(167,139,250,0.08)' },
  shipping:      { label: 'Доставка',   color: '#34d399', bg: 'rgba(52,211,153,0.08)' },
  delivered:     { label: 'Доставлено', color: '#00ff88', bg: 'rgba(0,255,136,0.08)' },
  cancelled:     { label: 'Скасовано',  color: '#ff4455', bg: 'rgba(255,68,85,0.08)' },
}

const NEXT_STATUS: Record<string, string> = {
  pending: 'printing',
  printing: 'quality_check',
  quality_check: 'shipping',
  shipping: 'delivered',
}

export function MasterDashboard({ profile }: Props) {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllOrders().then(setOrders).finally(() => setLoading(false))
  }, [])

  const advance = async (orderId: number, status: string) => {
    const next = NEXT_STATUS[status]
    if (!next) return
    await updateOrderStatus({ data: { orderId, status: next } })
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: next } : o))
  }

  const active = orders.filter((o) => !['delivered', 'cancelled'].includes(o.status))
  const done = orders.filter((o) => o.status === 'delivered')

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="rounded-2xl p-6" style={{ background: 'rgba(56,189,248,0.05)', border: '1px solid rgba(56,189,248,0.12)' }}>
        <div className="flex items-center gap-3 mb-2">
          <Settings size={20} style={{ color: '#38bdf8' }} />
          <h2 className="text-xl font-bold">Кабінет майстра</h2>
        </div>
        <p className="text-sm" style={{ color: '#666' }}>Управляйте замовленнями та оновлюйте їх статус</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Активних', value: active.length, color: '#00d4ff' },
          { label: 'Виконано', value: done.length, color: '#00ff88' },
          { label: 'Всього', value: orders.length, color: '#a78bfa' },
        ].map((s) => (
          <div key={s.label} className="p-4 rounded-2xl text-center" style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
            <div className="text-2xl font-black" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs mt-1" style={{ color: '#555' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-3" style={{ color: '#888' }}>АКТИВНІ ЗАМОВЛЕННЯ</h3>
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 size={20} className="animate-spin" style={{ color: '#333' }} /></div>
        ) : active.length === 0 ? (
          <EmptyState text="Немає активних замовлень" />
        ) : (
          <div className="space-y-3">
            {active.map((order) => {
              const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.pending
              const next = NEXT_STATUS[order.status]
              return (
                <div key={order.id} className="p-4 rounded-2xl space-y-3" style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium text-sm">{order.title}</div>
                      <div className="text-xs mt-0.5" style={{ color: '#555' }}>{order.material} · {order.color} · {order.quantity}шт</div>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full flex-shrink-0" style={{ background: cfg.bg, color: cfg.color }}>
                      {cfg.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono" style={{ color: '#444' }}>#{order.trackingCode}</span>
                    {next && (
                      <button
                        onClick={() => advance(order.id, order.status)}
                        className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all hover:opacity-80"
                        style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.2)' }}
                      >
                        → {STATUS_CONFIG[next]?.label}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="text-center py-10 text-sm" style={{ color: '#333' }}>{text}</div>
  )
}
