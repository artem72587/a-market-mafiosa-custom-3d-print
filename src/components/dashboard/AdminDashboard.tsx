import { useState, useEffect } from 'react'
import { Shield, Users, Package, Loader2, ChevronDown, BarChart2 } from 'lucide-react'
import { getAllUsers, updateUserRole } from '../../lib/profile'
import { getAllOrders } from '../../lib/orders'

interface Props { profile: any }

const ROLES = ['client', 'vip', 'master', 'courier', 'admin']
const ROLE_LABELS: Record<string, string> = { client: 'Клієнт', vip: 'VIP', master: 'Майстер', courier: 'Кур\'єр', admin: 'Адмін' }
const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  client: { bg: 'rgba(148,163,184,0.1)', text: '#94a3b8' },
  vip: { bg: 'rgba(196,181,253,0.1)', text: '#c4b5fd' },
  master: { bg: 'rgba(56,189,248,0.1)', text: '#38bdf8' },
  courier: { bg: 'rgba(74,222,128,0.1)', text: '#4ade80' },
  admin: { bg: 'rgba(248,113,113,0.1)', text: '#f87171' },
}

export function AdminDashboard({ profile }: Props) {
  const [users, setUsers] = useState<any[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  useEffect(() => {
    Promise.all([getAllUsers(), getAllOrders()])
      .then(([u, o]) => { setUsers(u); setOrders(o) })
      .finally(() => setLoading(false))
  }, [])

  const changeRole = async (userId: number, role: string) => {
    setUpdatingId(userId)
    try {
      const updated = await updateUserRole({ data: { userId, role } })
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role } : u))
    } finally {
      setUpdatingId(null)
    }
  }

  const statusCounts = orders.reduce((acc: Record<string, number>, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Admin Banner */}
      <div className="rounded-2xl p-6 relative overflow-hidden" style={{ background: 'rgba(248,113,113,0.05)', border: '1px solid rgba(248,113,113,0.15)' }}>
        <div className="absolute top-0 right-0 w-48 h-48 pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(248,113,113,0.08) 0%, transparent 70%)', transform: 'translate(30%, -30%)' }} />
        <div className="relative flex items-center gap-3">
          <Shield size={22} style={{ color: '#f87171' }} />
          <div>
            <h2 className="text-xl font-bold">Адмін-панель</h2>
            <p className="text-sm" style={{ color: '#666' }}>Повний контроль над платформою</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Всього користувачів', value: users.length, icon: '👥', color: '#00d4ff' },
          { label: 'VIP учасників', value: users.filter((u) => u.role === 'vip').length, icon: '👑', color: '#ffd700' },
          { label: 'Всього замовлень', value: orders.length, icon: '📦', color: '#a78bfa' },
          { label: 'Активних замовлень', value: orders.filter((o) => !['delivered','cancelled'].includes(o.status)).length, icon: '🔄', color: '#00ff88' },
        ].map((s) => (
          <div key={s.label} className="p-4 rounded-2xl" style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
            <div className="text-xl mb-1">{s.icon}</div>
            <div className="text-2xl font-black" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs mt-1" style={{ color: '#555' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Order Status Chart */}
      <div className="p-4 rounded-2xl" style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: '#888' }}>
          <BarChart2 size={14} />
          СТАТУСИ ЗАМОВЛЕНЬ
        </h3>
        <div className="space-y-2">
          {Object.entries(statusCounts).map(([status, count]) => {
            const total = orders.length || 1
            const pct = Math.round(((count as number) / total) * 100)
            return (
              <div key={status} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#888' }}>{status}</span>
                  <span style={{ color: '#555' }}>{count as number}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#1a1a1a' }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #00d4ff, #0088ff)' }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Users Table */}
      <div>
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: '#888' }}>
          <Users size={14} /> УПРАВЛІННЯ КОРИСТУВАЧАМИ
        </h3>
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 size={20} className="animate-spin" style={{ color: '#333' }} /></div>
        ) : (
          <div className="space-y-2">
            {users.map((u) => {
              const rc = ROLE_COLORS[u.role] ?? ROLE_COLORS.client
              return (
                <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0" style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff' }}>
                    {u.name?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{u.name}</div>
                    <div className="text-xs truncate" style={{ color: '#555' }}>{u.email}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs hidden sm:block" style={{ color: '#444' }}>{u.xp} XP</span>
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u.id, e.target.value)}
                      disabled={updatingId === u.id}
                      className="text-xs px-2.5 py-1.5 rounded-lg outline-none"
                      style={{ background: rc.bg, color: rc.text, border: `1px solid ${rc.text}30` }}
                    >
                      {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                    </select>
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
