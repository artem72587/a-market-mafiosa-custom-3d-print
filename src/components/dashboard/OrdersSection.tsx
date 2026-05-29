import { useState, useEffect } from 'react'
import { Package, Plus, Loader2, ChevronRight } from 'lucide-react'
import { getMyOrders, createOrder } from '../../lib/orders'
import { Modal } from './ClientDashboard'

interface Props { profile: any }

const MATERIALS = ['PLA', 'ABS', 'PETG', 'TPU', 'Resin', 'Nylon']
const COLORS = ['Білий', 'Чорний', 'Сірий', 'Червоний', 'Синій', 'Зелений', 'Жовтий', 'Прозорий']

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  pending:       { label: 'Очікує',     color: '#fbbf24', bg: 'rgba(251,191,36,0.08)',  icon: '🕐' },
  printing:      { label: 'Друкується', color: '#00d4ff', bg: 'rgba(0,212,255,0.08)',   icon: '🖨️' },
  quality_check: { label: 'Контроль',   color: '#a78bfa', bg: 'rgba(167,139,250,0.08)', icon: '🔍' },
  shipping:      { label: 'Доставка',   color: '#34d399', bg: 'rgba(52,211,153,0.08)',  icon: '🚚' },
  delivered:     { label: 'Доставлено', color: '#00ff88', bg: 'rgba(0,255,136,0.08)',   icon: '✅' },
  cancelled:     { label: 'Скасовано',  color: '#ff4455', bg: 'rgba(255,68,85,0.08)',   icon: '❌' },
}

const STEPS = ['pending', 'printing', 'quality_check', 'shipping', 'delivered']

export function OrdersSection({ profile }: Props) {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [form, setForm] = useState({ title: '', description: '', material: 'PLA', color: 'Білий', quantity: 1, price: 200 })
  const [submitting, setSubmitting] = useState(false)
  const [msg, setMsg] = useState('')

  const load = () => {
    setLoading(true)
    getMyOrders().then(setOrders).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const submit = async () => {
    setSubmitting(true)
    setMsg('')
    try {
      await createOrder({ data: form })
      setMsg('Замовлення успішно оформлено! +25 XP')
      setTimeout(() => { setShowModal(false); setMsg(''); load() }, 2000)
    } catch (e: any) {
      setMsg('Помилка: ' + e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Мої замовлення</h2>
          <p className="text-sm" style={{ color: '#555' }}>Відстежуйте статус ваших 3D-замовлень</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #00d4ff, #0088ff)', color: '#000' }}
        >
          <Plus size={15} />
          Нове
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 size={24} className="animate-spin" style={{ color: '#333' }} /></div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <Package size={40} className="mx-auto" style={{ color: '#222' }} />
          <p className="text-sm" style={{ color: '#444' }}>Замовлень ще немає</p>
          <button onClick={() => setShowModal(true)} className="text-sm px-4 py-2 rounded-xl" style={{ background: 'rgba(0,212,255,0.08)', color: '#00d4ff' }}>
            Оформити перше замовлення
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.pending
            const stepIdx = STEPS.indexOf(order.status)
            return (
              <div
                key={order.id}
                onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
                className="rounded-2xl cursor-pointer transition-all hover:scale-[1.005]"
                style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}
              >
                <div className="flex items-center gap-3 p-4">
                  <span className="text-xl">{cfg.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{order.title}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#555' }}>{order.material} · {order.color} · {order.quantity}шт · {order.price}₴</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2.5 py-1 rounded-full" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                    <ChevronRight size={14} style={{ color: '#333', transform: selectedOrder?.id === order.id ? 'rotate(90deg)' : '' }} />
                  </div>
                </div>

                {selectedOrder?.id === order.id && (
                  <div className="px-4 pb-4 space-y-4 border-t" style={{ borderColor: '#1a1a1a' }}>
                    {/* Progress steps */}
                    {order.status !== 'cancelled' && (
                      <div className="pt-4">
                        <div className="flex items-center justify-between relative">
                          {STEPS.map((step, i) => {
                            const done = stepIdx >= i
                            const stepCfg = STATUS_CONFIG[step]
                            return (
                              <div key={step} className="flex flex-col items-center flex-1">
                                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold z-10 relative" style={{ background: done ? '#00d4ff' : '#1a1a1a', color: done ? '#000' : '#444' }}>
                                  {done ? '✓' : i + 1}
                                </div>
                                <div className="text-xs mt-1 text-center hidden sm:block" style={{ color: done ? '#00d4ff' : '#333' }}>
                                  {stepCfg.label}
                                </div>
                                {i < STEPS.length - 1 && (
                                  <div className="absolute top-3.5 h-0.5 z-0" style={{ left: `${(100 / STEPS.length) * (i + 0.5)}%`, width: `${100 / STEPS.length}%`, background: done && stepIdx > i ? '#00d4ff' : '#1a1a1a' }} />
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-3 rounded-xl" style={{ background: '#111', border: '1px solid #1a1a1a' }}>
                        <div style={{ color: '#555' }}>Трекінг</div>
                        <div className="font-mono mt-0.5">{order.trackingCode}</div>
                      </div>
                      <div className="p-3 rounded-xl" style={{ background: '#111', border: '1px solid #1a1a1a' }}>
                        <div style={{ color: '#555' }}>Дата</div>
                        <div className="mt-0.5">{new Date(order.createdAt).toLocaleDateString('uk-UA')}</div>
                      </div>
                    </div>
                    {order.description && (
                      <div className="p-3 rounded-xl text-xs" style={{ background: '#111', border: '1px solid #1a1a1a', color: '#888' }}>
                        {order.description}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <Modal title="📦 Нове замовлення" onClose={() => { setShowModal(false); setMsg('') }}>
          {msg ? (
            <div className="text-center py-4 text-sm" style={{ color: msg.startsWith('Помилка') ? '#ff4455' : '#00ff88' }}>{msg}</div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Назва моделі</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Напр. Вазон для квітів" className="w-full px-4 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }} />
              </div>
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Опис</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Деталі, розміри..." rows={2} className="w-full px-4 py-2.5 rounded-xl text-sm resize-none" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Матеріал</label>
                  <select value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className="w-full px-3 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }}>
                    {MATERIALS.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Колір</label>
                  <select value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="w-full px-3 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }}>
                    {COLORS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Кількість</label>
                  <input type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: +e.target.value })} className="w-full px-4 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }} />
                </div>
                <div>
                  <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Ціна (грн)</label>
                  <input type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: +e.target.value })} className="w-full px-4 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }} />
                </div>
              </div>
              <button onClick={submit} disabled={submitting || !form.title} className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90 disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #00d4ff, #0088ff)', color: '#000' }}>
                {submitting ? 'Відправка...' : 'Оформити замовлення (+25 XP)'}
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
