import { useState, useEffect } from 'react'
import { Trophy, Star, Flower2, Loader2, CheckCircle2, Lock, Gift } from 'lucide-react'
import { getMyQuests, claimQuestReward } from '../../lib/quests'

interface Props {
  profile: any
  onProfileUpdate: (p: any) => void
}

const QUEST_ICONS: Record<string, string> = {
  flower_constructor: '🌸',
  daily_login_7: '🔥',
  first_order: '📦',
  vip_member: '👑',
}

const QUEST_COLORS: Record<string, { border: string; bg: string; accent: string }> = {
  flower_constructor: { border: 'rgba(244,114,182,0.2)', bg: 'rgba(244,114,182,0.05)', accent: '#f472b6' },
  daily_login_7: { border: 'rgba(251,146,60,0.2)', bg: 'rgba(251,146,60,0.05)', accent: '#fb923c' },
  first_order: { border: 'rgba(0,212,255,0.2)', bg: 'rgba(0,212,255,0.05)', accent: '#00d4ff' },
  vip_member: { border: 'rgba(251,191,36,0.2)', bg: 'rgba(251,191,36,0.05)', accent: '#fbbf24' },
}

export function QuestsSection({ profile, onProfileUpdate }: Props) {
  const [quests, setQuests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [claiming, setClaiming] = useState<number | null>(null)
  const [claimMsg, setClaimMsg] = useState('')

  useEffect(() => {
    getMyQuests().then(setQuests).finally(() => setLoading(false))
  }, [])

  const claim = async (questId: number) => {
    setClaiming(questId)
    try {
      await claimQuestReward({ data: { questId } })
      setQuests((prev) => prev.map((q) => q.id === questId ? { ...q, claimedAt: new Date() } : q))
      setClaimMsg('Нагороду отримано! 🎉')
      setTimeout(() => setClaimMsg(''), 3000)
    } catch (e: any) {
      setClaimMsg('Помилка: ' + e.message)
    } finally {
      setClaiming(null)
    }
  }

  const completed = quests.filter((q) => q.completed)
  const active = quests.filter((q) => !q.completed)

  return (
    <div className="space-y-6 animate-slide-in">
      <div>
        <h2 className="text-lg font-bold">Завдання</h2>
        <p className="text-sm" style={{ color: '#555' }}>Виконуйте квести та отримуйте нагороди</p>
      </div>

      {claimMsg && (
        <div className="px-4 py-3 rounded-xl text-sm text-center" style={{ background: claimMsg.startsWith('Помилка') ? 'rgba(255,68,85,0.08)' : 'rgba(0,255,136,0.08)', border: `1px solid ${claimMsg.startsWith('Помилка') ? 'rgba(255,68,85,0.2)' : 'rgba(0,255,136,0.2)'}`, color: claimMsg.startsWith('Помилка') ? '#ff4455' : '#00ff88' }}>
          {claimMsg}
        </div>
      )}

      {/* Stats */}
      <div className="flex gap-3">
        <div className="flex-1 p-4 rounded-2xl text-center" style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
          <div className="text-2xl font-black" style={{ color: '#00d4ff' }}>{active.length}</div>
          <div className="text-xs mt-1" style={{ color: '#555' }}>Активних</div>
        </div>
        <div className="flex-1 p-4 rounded-2xl text-center" style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
          <div className="text-2xl font-black" style={{ color: '#00ff88' }}>{completed.length}</div>
          <div className="text-xs mt-1" style={{ color: '#555' }}>Виконано</div>
        </div>
        <div className="flex-1 p-4 rounded-2xl text-center" style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
          <div className="text-2xl font-black" style={{ color: '#ffd700' }}>{quests.reduce((acc, q) => acc + (q.claimedAt ? q.rewardXp : 0), 0)}</div>
          <div className="text-xs mt-1" style={{ color: '#555' }}>Зароблено XP</div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 size={24} className="animate-spin" style={{ color: '#333' }} /></div>
      ) : (
        <div className="space-y-4">
          {quests.map((quest) => {
            const colors = QUEST_COLORS[quest.questType] ?? QUEST_COLORS.first_order
            const icon = QUEST_ICONS[quest.questType] ?? '🎯'
            const progressPct = Math.min((quest.progress / quest.maxProgress) * 100, 100)
            const canClaim = quest.completed && !quest.claimedAt
            const claimed = !!quest.claimedAt

            return (
              <div key={quest.id} className="p-5 rounded-2xl space-y-4" style={{ background: colors.bg, border: `1px solid ${colors.border}` }}>
                <div className="flex items-start gap-3">
                  <span className="text-3xl animate-float">{icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm">{quest.label}</span>
                      {claimed && (
                        <span className="text-xs px-2 py-0.5 rounded-full flex items-center gap-1" style={{ background: 'rgba(0,255,136,0.1)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.2)' }}>
                          <CheckCircle2 size={10} /> Виконано
                        </span>
                      )}
                      {quest.completed && !claimed && (
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.2)' }}>
                          Готово до отримання!
                        </span>
                      )}
                    </div>
                    <p className="text-xs mt-1" style={{ color: '#666' }}>{quest.description}</p>
                  </div>
                </div>

                {/* Progress */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs" style={{ color: '#555' }}>
                    <span>{quest.progress} / {quest.maxProgress}</span>
                    <span>{Math.round(progressPct)}%</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${progressPct}%`, background: `linear-gradient(90deg, ${colors.accent}, ${colors.accent}88)` }} />
                  </div>
                </div>

                {/* Rewards + Claim */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs" style={{ color: '#555' }}>
                    <span className="flex items-center gap-1">⚡ +{quest.rewardXp} XP</span>
                    <span className="flex items-center gap-1">🪙 +{quest.rewardCoins}</span>
                  </div>
                  {canClaim && (
                    <button
                      onClick={() => claim(quest.id)}
                      disabled={claiming === quest.id}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all hover:opacity-90"
                      style={{ background: `linear-gradient(135deg, ${colors.accent}, ${colors.accent}aa)`, color: '#000' }}
                    >
                      {claiming === quest.id ? <Loader2 size={12} className="animate-spin" /> : <Gift size={12} />}
                      Отримати нагороду
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Flower Constructor Feature Card */}
      <div className="p-5 rounded-2xl relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(244,114,182,0.08) 0%, rgba(168,85,247,0.05) 100%)', border: '1px solid rgba(244,114,182,0.15)' }}>
        <div className="absolute top-0 right-0 w-32 h-32 pointer-events-none text-7xl opacity-10" style={{ transform: 'translate(20%, -20%)' }}>🌸</div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">🌸</span>
            <span className="font-bold text-sm">Конструктор квітів — Спеціальний квест</span>
          </div>
          <p className="text-xs mb-3" style={{ color: '#888' }}>
            Замовте 5 квіткових 3D-моделей (ваза, горщик, підставка, кашпо або деко-квіти) і отримайте велику нагороду + ексклюзивний значок
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            {['Ваза', 'Горщик', 'Підставка', 'Кашпо', 'Квіти'].map((item) => (
              <span key={item} className="px-2.5 py-1 rounded-full" style={{ background: 'rgba(244,114,182,0.1)', color: '#f472b6', border: '1px solid rgba(244,114,182,0.2)' }}>
                {item}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs" style={{ color: '#777' }}>
            <span>⚡ +200 XP</span>
            <span>🪙 +100 монет</span>
            <span>🏆 Ексклюзивний значок</span>
          </div>
        </div>
      </div>
    </div>
  )
}
