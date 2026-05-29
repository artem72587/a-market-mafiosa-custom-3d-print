import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useIdentity } from '../lib/identity-context'
import { useEffect, useState } from 'react'
import {
  Printer, LayoutDashboard, Package, ShoppingBag, MessageSquare,
  Trophy, LogOut, Star, Coins, Zap, Crown, User, Settings,
  ChevronRight, TrendingUp, Bell, Menu, X, Phone
} from 'lucide-react'
import { getMyProfile, updateMyProfile } from '../lib/profile'
import { ClientDashboard } from '../components/dashboard/ClientDashboard'
import { VipDashboard } from '../components/dashboard/VipDashboard'
import { MasterDashboard } from '../components/dashboard/MasterDashboard'
import { CourierDashboard } from '../components/dashboard/CourierDashboard'
import { AdminDashboard } from '../components/dashboard/AdminDashboard'
import { MarketplaceSection } from '../components/dashboard/MarketplaceSection'
import { QuestsSection } from '../components/dashboard/QuestsSection'
import { VipChatSection } from '../components/dashboard/VipChatSection'
import { OrdersSection } from '../components/dashboard/OrdersSection'

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})

const RANK_COLORS: Record<string, string> = {
  'Новачок': '#888',
  'Учень': '#60a5fa',
  'Майстер': '#a78bfa',
  'Експерт': '#f59e0b',
  'Легенда': '#f97316',
  'Титан': '#ff4455',
}

const RANK_XP: Record<string, number> = {
  'Новачок': 100,
  'Учень': 500,
  'Майстер': 1500,
  'Експерт': 5000,
  'Легенда': 15000,
  'Титан': 999999,
}

const ROLE_LABELS: Record<string, string> = {
  client: 'Клієнт',
  vip: 'VIP',
  master: 'Майстер',
  courier: 'Кур\'єр',
  admin: 'Адмін',
}

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  client: { bg: 'rgba(148,163,184,0.1)', text: '#94a3b8' },
  vip: { bg: 'rgba(196,181,253,0.1)', text: '#c4b5fd' },
  master: { bg: 'rgba(56,189,248,0.1)', text: '#38bdf8' },
  courier: { bg: 'rgba(74,222,128,0.1)', text: '#4ade80' },
  admin: { bg: 'rgba(248,113,113,0.1)', text: '#f87171' },
}

type TabId = 'home' | 'orders' | 'marketplace' | 'quests' | 'vipchat'

function DashboardPage() {
  const { user, ready, logout } = useIdentity()
  const navigate = useNavigate()
  const [profile, setProfile] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<TabId>('home')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showCompleteProfile, setShowCompleteProfile] = useState(false)

  useEffect(() => {
    if (ready && !user) navigate({ to: '/' })
  }, [ready, user, navigate])

  useEffect(() => {
    if (user) {
      getMyProfile().then((p) => {
        setProfile(p)
        if (p && (!p.lastName || !p.phone)) setShowCompleteProfile(true)
      })
    }
  }, [user])

  if (!ready || !user) return <LoadingScreen />

  const role = profile?.role ?? 'client'
  const roleColors = ROLE_COLORS[role] ?? ROLE_COLORS.client
  const rankColor = RANK_COLORS[profile?.rank ?? 'Новачок'] ?? '#888'
  const xpProgress = profile ? Math.min((profile.xp / (RANK_XP[profile.rank] ?? 100)) * 100, 100) : 0

  const navItems = [
    { id: 'home' as TabId, icon: <LayoutDashboard size={17} />, label: 'Головна' },
    { id: 'orders' as TabId, icon: <Package size={17} />, label: 'Замовлення' },
    { id: 'marketplace' as TabId, icon: <ShoppingBag size={17} />, label: 'Маркетплейс' },
    { id: 'quests' as TabId, icon: <Trophy size={17} />, label: 'Завдання' },
    ...(role === 'vip' || role === 'admin' ? [{ id: 'vipchat' as TabId, icon: <MessageSquare size={17} />, label: 'VIP Чат' }] : []),
  ]

  const handleLogout = async () => {
    await logout()
    navigate({ to: '/' })
  }

  const renderContent = () => {
    if (activeTab === 'orders') return <OrdersSection profile={profile} />
    if (activeTab === 'marketplace') return <MarketplaceSection profile={profile} />
    if (activeTab === 'quests') return <QuestsSection profile={profile} onProfileUpdate={setProfile} />
    if (activeTab === 'vipchat' && (role === 'vip' || role === 'admin')) return <VipChatSection profile={profile} />
    switch (role) {
      case 'vip': return <VipDashboard profile={profile} onProfileUpdate={setProfile} />
      case 'master': return <MasterDashboard profile={profile} />
      case 'courier': return <CourierDashboard profile={profile} />
      case 'admin': return <AdminDashboard profile={profile} />
      default: return <ClientDashboard profile={profile} onProfileUpdate={setProfile} />
    }
  }

  return (
    <div className="flex h-screen bg-black overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${sidebarOpen ? 'w-60' : 'w-16'} hidden md:flex flex-col transition-all duration-300 flex-shrink-0`}
        style={{ background: '#080808', borderRight: '1px solid #111' }}
      >
        {/* Logo */}
        <div className="h-14 flex items-center px-4 gap-3" style={{ borderBottom: '1px solid #111' }}>
          <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center" style={{ background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.2)' }}>
            <Printer size={15} style={{ color: '#00d4ff' }} />
          </div>
          {sidebarOpen && <span className="font-black text-sm">Xas<span style={{ color: '#00d4ff' }}>Print</span></span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={activeTab === item.id
                ? { background: 'rgba(0,212,255,0.1)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.15)' }
                : { color: '#555', border: '1px solid transparent' }}
            >
              {item.icon}
              {sidebarOpen && item.label}
            </button>
          ))}
        </nav>

        {/* User card */}
        {sidebarOpen && profile && (
          <div className="p-3 m-2 rounded-2xl space-y-2" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid #1a1a1a' }}>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0" style={{ background: 'rgba(0,212,255,0.15)', color: '#00d4ff' }}>
                {profile.name?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold truncate">{profile.name}</div>
                <div className="text-xs px-1.5 py-0.5 rounded-full inline-block mt-0.5" style={roleColors}>
                  {ROLE_LABELS[role]}
                </div>
              </div>
            </div>
            {/* XP bar */}
            <div>
              <div className="flex justify-between text-xs mb-1" style={{ color: '#555' }}>
                <span style={{ color: rankColor }}>{profile.rank}</span>
                <span>{profile.xp} XP</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#1a1a1a' }}>
                <div className="h-full rounded-full transition-all" style={{ width: `${xpProgress}%`, background: 'linear-gradient(90deg, #00d4ff, #0088ff)' }} />
              </div>
            </div>
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1" style={{ color: '#ffd700' }}>🪙 {profile.coins}</span>
              <span className="flex items-center gap-1" style={{ color: '#a78bfa' }}>⚡ {profile.xp} XP</span>
            </div>
          </div>
        )}

        {/* Collapse + logout */}
        <div className="p-2 space-y-1" style={{ borderTop: '1px solid #111' }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all"
            style={{ color: '#444' }}
          >
            <Menu size={17} />
            {sidebarOpen && 'Згорнути'}
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all hover:text-red-400"
            style={{ color: '#444' }}
          >
            <LogOut size={17} />
            {sidebarOpen && 'Вийти'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 flex items-center px-4 md:px-6 gap-4 flex-shrink-0" style={{ borderBottom: '1px solid #111', background: '#080808' }}>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden" style={{ color: '#555' }}>
            <Menu size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-sm font-bold">{navItems.find(n => n.id === activeTab)?.label ?? 'Головна'}</h1>
          </div>
          {profile && (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 text-sm">
                <span style={{ color: '#ffd700' }}>🪙 {profile.coins}</span>
                <span style={{ color: '#a78bfa', marginLeft: 8 }}>⚡ {profile.xp}</span>
              </div>
              <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm" style={{ background: 'rgba(0,212,255,0.15)', color: '#00d4ff' }}>
                {profile.name?.[0]?.toUpperCase() ?? 'U'}
              </div>
            </div>
          )}
        </header>

        {/* Mobile nav */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50" style={{ background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(10px)' }}>
            <div className="p-6 space-y-2">
              <button onClick={() => setMobileMenuOpen(false)} className="mb-4" style={{ color: '#555' }}><X size={20} /></button>
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false) }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium"
                  style={activeTab === item.id ? { background: 'rgba(0,212,255,0.1)', color: '#00d4ff' } : { color: '#888' }}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
              <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium mt-4" style={{ color: '#ff4455' }}>
                <LogOut size={17} />
                Вийти
              </button>
            </div>
          </div>
        )}

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {renderContent()}
        </main>
      </div>

      {showCompleteProfile && (
        <CompleteProfileModal
          profile={profile}
          onSave={(updated) => { setProfile(updated); setShowCompleteProfile(false) }}
        />
      )}
    </div>
  )
}

function LoadingScreen() {
  return (
    <div className="flex h-screen bg-black items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto" style={{ background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.2)' }}>
          <Printer size={20} style={{ color: '#00d4ff' }} className="animate-pulse" />
        </div>
        <p className="text-sm" style={{ color: '#444' }}>Завантаження...</p>
      </div>
    </div>
  )
}

function CompleteProfileModal({ profile, onSave }: { profile: any; onSave: (updated: any) => void }) {
  const [lastName, setLastName] = useState(profile?.lastName ?? '')
  const [phone, setPhone] = useState(profile?.phone ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lastName.trim() || !phone.trim()) { setError('Заповніть усі поля'); return }
    setLoading(true)
    setError('')
    try {
      const updated = await updateMyProfile({ lastName: lastName.trim(), phone: phone.trim() })
      onSave(updated)
    } catch {
      setError('Помилка збереження. Спробуйте ще раз.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)' }}>
      <div className="w-full max-w-md rounded-3xl p-8 space-y-6" style={{ background: '#0a0a0a', border: '1px solid #1e1e1e' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)' }}>
            <User size={18} style={{ color: '#00d4ff' }} />
          </div>
          <div>
            <h2 className="font-bold text-base">Завершіть профіль</h2>
            <p className="text-xs mt-0.5" style={{ color: '#555' }}>Вкажіть прізвище та номер телефону</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium" style={{ color: '#888' }}>Прізвище</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Ваше прізвище"
              required
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f0f0' }}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium" style={{ color: '#888' }}>Номер телефону</label>
            <div className="relative">
              <Phone size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#555' }} />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+380 XX XXX XX XX"
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f0f0' }}
              />
            </div>
          </div>

          {error && (
            <div className="px-4 py-3 rounded-xl text-sm" style={{ background: 'rgba(255,68,85,0.06)', border: '1px solid rgba(255,68,85,0.18)', color: '#ff4455' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #00d4ff, #0088ff)', color: '#000' }}
          >
            {loading && <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />}
            Зберегти
          </button>
        </form>
      </div>
    </div>
  )
}
