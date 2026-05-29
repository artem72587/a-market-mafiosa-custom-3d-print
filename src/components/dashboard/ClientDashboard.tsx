import { useState } from 'react'
import { Package, Plus, TrendingUp, Coins, Flame, ArrowRight, ShieldCheck } from 'lucide-react'
import { createOrder } from '../../lib/orders'
import { claimAdmin } from '../../lib/profile'

interface Props {
  profile: any
  onProfileUpdate: (p: any) => void
}

const MATERIALS = ['PLA', 'ABS', 'PETG', 'TPU', 'Resin', 'Nylon']
const COLORS = ['Білий', 'Чорний', 'Сірий', 'Червоний', 'Синій', 'Зелений', 'Жовтий', 'Прозорий']

export function ClientDashboard({ profile, onProfileUpdate }: Props) {
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [orderForm, setOrderForm] = useState({ title: '', description: '', material: 'PLA', color: 'Білий', quantity: 1, price: 200 })
  const [orderLoading, setOrderLoading] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState('')

  const [showAdminModal, setShowAdminModal] = useState(false)
  const [adminCode, setAdminCode] = useState('')
  const [adminLoading, setAdminLoading] = useState(false)
  const [adminMsg, setAdminMsg] = useState('')

  const handleCreateOrder = async () => {
    setOrderLoading(true)
    try {
      await createOrder({ data: orderForm })
      setOrderSuccess('Замовлення успішно створено!')
      setTimeout(() => { setShowOrderModal(false); setOrderSuccess('') }, 2000)
    } catch (e: any) {
      setOrderSuccess('Помилка: ' + e.message)
    } finally {
      setOrderLoading(false)
    }
  }

  const handleClaimAdmin = async () => {
    setAdminLoading(true)
    setAdminMsg('')
    try {
      const updated = await claimAdmin({ data: { code: adminCode } })
      setAdminMsg('Ви стали адміністратором!')
      onProfileUpdate(updated)
      setTimeout(() => setShowAdminModal(false), 1500)
    } catch (e: any) {
      setAdminMsg(e.message ?? 'Помилка')
    } finally {
      setAdminLoading(false)
    }
  }

  const streak = profile?.dailyLoginStreak ?? 0

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Welcome */}
      <div className="rounded-2xl p-6 relative overflow-hidden" style={{ background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.12)' }}>
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)', transform: 'translate(30%, -30%)' }} />
        <div className="relative">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h2 className="text-xl font-bold">Привіт, {profile?.name ?? 'Гість'}! 👋</h2>
              <p className="text-sm mt-1" style={{ color: '#666' }}>Ваш рівень: <span style={{ color: '#00d4ff' }}>{profile?.rank ?? 'Новачок'}</span></p>
            </div>
            {streak > 1 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold" style={{ background: 'rgba(255,165,0,0.1)', border: '1px solid rgba(255,165,0,0.2)', color: '#ffa500' }}>
                <Flame size={13} />
                {streak} день поспіль
              </div>
            )}
          </div>
          <p className="text-sm" style={{ color: '#555' }}>Ви отримали бонус за вхід сьогодні! +{Math.min(streak * 10, 100)} XP</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'XP', value: profile?.xp ?? 0, icon: '⚡', color: '#a78bfa' },
          { label: 'Монети', value: profile?.coins ?? 0, icon: '🪙', color: '#ffd700' },
          { label: 'Ранг', value: profile?.rank ?? '—', icon: '🏆', color: '#00d4ff' },
          { label: 'Серія', value: `${streak}д`, icon: '🔥', color: '#f97316' },
        ].map((s) => (
          <div key={s.label} className="p-4 rounded-2xl" style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
            <div className="text-xl mb-1">{s.icon}</div>
            <div className="text-lg font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs" style={{ color: '#555' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="grid md:grid-cols-2 gap-4">
        <button
          onClick={() => setShowOrderModal(true)}
          className="p-5 rounded-2xl text-left group transition-all hover:scale-[1.01]"
          style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.12)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(0,212,255,0.1)' }}>
              <Plus size={18} style={{ color: '#00d4ff' }} />
            </div>
            <ArrowRight size={16} style={{ color: '#333' }} className="group-hover:text-cyan-400 transition-colors" />
          </div>
          <div className="font-semibold text-sm">Нове замовлення</div>
          <div className="text-xs mt-1" style={{ color: '#555' }}>Замовте 3D-друк будь-якої моделі</div>
        </button>

        <button
          onClick={() => setShowAdminModal(true)}
          className="p-5 rounded-2xl text-left group transition-all hover:scale-[1.01]"
          style={{ background: 'rgba(248,113,113,0.04)', border: '1px solid rgba(248,113,113,0.1)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(248,113,113,0.1)' }}>
              <ShieldCheck size={18} style={{ color: '#f87171' }} />
            </div>
            <ArrowRight size={16} style={{ color: '#333' }} className="group-hover:text-red-400 transition-colors" />
          </div>
          <div className="font-semibold text-sm">Код активації</div>
          <div className="text-xs mt-1" style={{ color: '#555' }}>Введіть секретний код</div>
        </button>
      </div>

      {/* Admin Code Modal */}
      {showAdminModal && (
        <Modal title="🛡 Код активації адміна" onClose={() => { setShowAdminModal(false); setAdminCode(''); setAdminMsg('') }}>
          {adminMsg && adminMsg.includes('адміністратором') ? (
            <div className="text-center py-4" style={{ color: '#00ff88' }}>{adminMsg}</div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs" style={{ color: '#555' }}>Введіть секретний код для отримання прав адміністратора. Може бути лише один адмін.</p>
              <input
                type="password"
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                placeholder="Секретний код..."
                className="w-full px-4 py-2.5 rounded-xl text-sm"
                style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }}
                onKeyDown={(e) => e.key === 'Enter' && !adminLoading && adminCode && handleClaimAdmin()}
              />
              {adminMsg && (
                <div className="text-xs" style={{ color: '#ff4455' }}>{adminMsg}</div>
              )}
              <button
                onClick={handleClaimAdmin}
                disabled={adminLoading || !adminCode}
                className="w-full py-3 rounded-xl font-bold text-sm transition-all"
                style={{ background: adminLoading || !adminCode ? '#1a1a1a' : 'linear-gradient(135deg, #f87171, #dc2626)', color: adminLoading || !adminCode ? '#444' : '#fff' }}
              >
                {adminLoading ? 'Перевірка...' : 'Активувати'}
              </button>
            </div>
          )}
        </Modal>
      )}

      {/* Order Modal */}
      {showOrderModal && (
        <Modal title="📦 Нове замовлення" onClose={() => setShowOrderModal(false)}>
          {orderSuccess ? (
            <div className="text-center py-4" style={{ color: orderSuccess.startsWith('Помилка') ? '#ff4455' : '#00ff88' }}>
              {orderSuccess}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Назва моделі</label>
                <input value={orderForm.title} onChange={(e) => setOrderForm({ ...orderForm, title: e.target.value })} placeholder="Напр. Вазон для квітів" className="w-full px-4 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }} />
              </div>
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Опис</label>
                <textarea value={orderForm.description} onChange={(e) => setOrderForm({ ...orderForm, description: e.target.value })} placeholder="Деталі..." rows={3} className="w-full px-4 py-2.5 rounded-xl text-sm resize-none" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Матеріал</label>
                  <select value={orderForm.material} onChange={(e) => setOrderForm({ ...orderForm, material: e.target.value })} className="w-full px-3 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }}>
                    {MATERIALS.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Колір</label>
                  <select value={orderForm.color} onChange={(e) => setOrderForm({ ...orderForm, color: e.target.value })} className="w-full px-3 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }}>
                    {COLORS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Кількість</label>
                  <input type="number" min={1} value={orderForm.quantity} onChange={(e) => setOrderForm({ ...orderForm, quantity: +e.target.value })} className="w-full px-4 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }} />
                </div>
                <div>
                  <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Ціна (грн)</label>
                  <input type="number" min={0} value={orderForm.price} onChange={(e) => setOrderForm({ ...orderForm, price: +e.target.value })} className="w-full px-4 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }} />
                </div>
              </div>
              <button
                onClick={handleCreateOrder}
                disabled={orderLoading || !orderForm.title}
                className="w-full py-3 rounded-xl font-bold text-sm mt-2 transition-all"
                style={{ background: 'linear-gradient(135deg, #00d4ff, #0088ff)', color: '#000' }}
              >
                {orderLoading ? 'Відправка...' : 'Оформити замовлення'}
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}

export function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}>
      <div className="w-full max-w-md rounded-2xl p-6 space-y-4" style={{ background: '#0d0d0d', border: '1px solid #1e1e1e' }}>
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">{title}</h3>
          <button onClick={onClose} className="text-xs px-2 py-1 rounded-lg hover:bg-white/5 transition-all" style={{ color: '#555' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}
