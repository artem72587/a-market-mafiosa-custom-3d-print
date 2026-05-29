import { useState, useEffect, useRef } from 'react'
import { Send, Crown, MessageSquare, Loader2 } from 'lucide-react'
import { getVipMessages, sendVipMessage } from '../../lib/chat'

interface Props { profile: any }

export function VipChatSection({ profile }: Props) {
  const [messages, setMessages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const load = async () => {
    try {
      const msgs = await getVipMessages()
      setMessages(msgs.reverse())
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(load, 5000)
    return () => clearInterval(interval)
  }, [])

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setSending(true)
    try {
      const msg = await sendVipMessage({ data: { content: text.trim() } })
      setMessages((prev) => [...prev, msg])
      setText('')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="h-full flex flex-col space-y-4 animate-slide-in" style={{ maxHeight: 'calc(100vh - 100px)' }}>
      {/* Header */}
      <div className="rounded-2xl p-5 flex items-center gap-3" style={{ background: 'linear-gradient(135deg, rgba(196,181,253,0.08) 0%, rgba(168,85,247,0.04) 100%)', border: '1px solid rgba(196,181,253,0.15)' }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(196,181,253,0.15)' }}>
          <Crown size={18} style={{ color: '#ffd700' }} />
        </div>
        <div>
          <h2 className="font-bold text-sm">VIP Чат</h2>
          <p className="text-xs" style={{ color: '#888' }}>Приватна зона спілкування для VIP-учасників</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full" style={{ background: 'rgba(0,255,136,0.08)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.15)' }}>
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Онлайн
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl text-sm" style={{ background: 'rgba(255,68,85,0.06)', border: '1px solid rgba(255,68,85,0.15)', color: '#ff4455' }}>
          {error}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 p-1 min-h-64 max-h-[50vh]" style={{ scrollbarWidth: 'thin', scrollbarColor: '#1a1a1a #000' }}>
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 size={20} className="animate-spin" style={{ color: '#333' }} /></div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <MessageSquare size={32} style={{ color: '#222' }} />
            <p className="text-sm" style={{ color: '#444' }}>Поки що немає повідомлень</p>
            <p className="text-xs" style={{ color: '#333' }}>Будьте першим!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.userId === profile?.id
            return (
              <div key={msg.id} className={`flex items-end gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: 'rgba(196,181,253,0.15)', color: '#c4b5fd' }}>
                  {msg.userName?.[0]?.toUpperCase() ?? '?'}
                </div>
                <div className="max-w-[75%] space-y-1">
                  {!isMe && <div className="text-xs px-1" style={{ color: '#666' }}>{msg.userName}</div>}
                  <div className="px-4 py-2.5 rounded-2xl text-sm" style={isMe
                    ? { background: 'linear-gradient(135deg, rgba(196,181,253,0.2), rgba(168,85,247,0.15))', borderBottomRightRadius: 4, border: '1px solid rgba(196,181,253,0.15)' }
                    : { background: '#111', borderBottomLeftRadius: 4, border: '1px solid #1a1a1a' }
                  }>
                    {msg.content}
                  </div>
                  <div className="text-xs px-1" style={{ color: '#333' }}>
                    {new Date(msg.createdAt).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={send} className="flex gap-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Написати повідомлення..."
          className="flex-1 px-4 py-3 rounded-2xl text-sm outline-none"
          style={{ background: '#111', border: '1px solid #1a1a1a', color: '#f0f0f0' }}
          onFocus={(e) => e.target.style.borderColor = 'rgba(196,181,253,0.3)'}
          onBlur={(e) => e.target.style.borderColor = '#1a1a1a'}
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all hover:opacity-80 disabled:opacity-40"
          style={{ background: 'linear-gradient(135deg, #c4b5fd, #a855f7)', color: '#000' }}
        >
          {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        </button>
      </form>
    </div>
  )
}
