import { useState } from 'react'
import { Crown, MessageSquare, Star, Zap, Gift, ArrowRight, Flame } from 'lucide-react'
import { Modal } from './ClientDashboard'
import { upgradeToVip } from '../../lib/profile'

interface Props {
  profile: any
  onProfileUpdate: (p: any) => void
}

export function VipDashboard({ profile, onProfileUpdate }: Props) {
  return (
    <div className="space-y-6 animate-slide-in">
      {/* VIP Banner */}
      <div className="rounded-2xl p-6 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(196,181,253,0.08) 0%, rgba(168,85,247,0.04) 100%)', border: '1px solid rgba(196,181,253,0.15)' }}>
        <div className="absolute top-0 right-0 w-48 h-48 pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)', transform: 'translate(30%, -30%)' }} />
        <div className="relative flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Crown size={20} style={{ color: '#ffd700' }} />
              <span className="text-sm font-bold" style={{ color: '#ffd700' }}>VIP УЧАСНИК</span>
            </div>
            <h2 className="text-xl font-bold">Привіт, {profile?.name}! 👑</h2>
            <p className="text-sm mt-1" style={{ color: '#888' }}>Вам доступні всі привілеї VIP-статусу</p>
          </div>
          <div className="text-3xl animate-float">👑</div>
        </div>
      </div>

      {/* VIP Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'XP', value: profile?.xp ?? 0, icon: '⚡', color: '#a78bfa' },
          { label: 'Монети', value: profile?.coins ?? 0, icon: '🪙', color: '#ffd700' },
          { label: 'Ранг', value: profile?.rank ?? '—', icon: '🏆', color: '#c4b5fd' },
          { label: 'Серія', value: `${profile?.dailyLoginStreak ?? 0}д`, icon: '🔥', color: '#f97316' },
        ].map((s) => (
          <div key={s.label} className="p-4 rounded-2xl" style={{ background: 'rgba(196,181,253,0.04)', border: '1px solid rgba(196,181,253,0.1)' }}>
            <div className="text-xl mb-1">{s.icon}</div>
            <div className="text-lg font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs" style={{ color: '#555' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* VIP Perks */}
      <div>
        <h3 className="text-sm font-semibold mb-3" style={{ color: '#888' }}>VIP ПРИВІЛЕЇ</h3>
        <div className="space-y-2">
          {[
            { icon: '💬', title: 'Приватний VIP чат', desc: 'Спілкуйтесь з іншими VIP-учасниками', tab: 'vipchat' },
            { icon: '⚡', title: 'Пріоритетне замовлення', desc: 'Ваші замовлення обробляються першими' },
            { icon: '💰', title: 'Знижка 15%', desc: 'На всі замовлення та маркетплейс' },
            { icon: '🎁', title: 'Щомісячний бонус', desc: '+200 монет та +100 XP щомісяця' },
          ].map((p) => (
            <div key={p.title} className="flex items-center gap-3 p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid #1a1a1a' }}>
              <span className="text-xl">{p.icon}</span>
              <div className="flex-1">
                <div className="text-sm font-medium">{p.title}</div>
                <div className="text-xs" style={{ color: '#555' }}>{p.desc}</div>
              </div>
              <div className="w-2 h-2 rounded-full" style={{ background: '#00ff88' }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
