import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { login, signup, oauthLogin, AuthError } from '@netlify/identity'
import { useIdentity } from '../lib/identity-context'
import { useState, useEffect } from 'react'
import { Printer, Zap, Shield, Star, Eye, EyeOff, Loader2, Package, Trophy } from 'lucide-react'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  const { user, ready } = useIdentity()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (ready && user) navigate({ to: '/dashboard' })
  }, [ready, user, navigate])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(email, password)
      navigate({ to: '/dashboard' })
    } catch (err) {
      if (err instanceof AuthError) {
        setError(err.status === 401 ? 'Невірний email або пароль' : err.message)
      } else {
        setError('Помилка входу. Спробуйте ще раз.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await signup(email, password, { full_name: name, last_name: lastName, phone })
      setSuccess('Перевірте email для підтвердження акаунту!')
    } catch (err) {
      if (err instanceof AuthError) {
        setError(err.status === 403 ? 'Реєстрація недоступна' : err.message)
      } else {
        setError('Помилка реєстрації. Спробуйте ще раз.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex flex-col overflow-hidden">
      {/* Background grid */}
      <div className="fixed inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }} />
      {/* Glow orbs */}
      <div className="fixed top-20 left-1/4 w-96 h-96 rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 70%)' }} />
      <div className="fixed bottom-20 right-1/4 w-96 h-96 rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.06) 0%, transparent 70%)' }} />

      {/* Header */}
      <header className="relative z-10 px-8 py-5 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.25)' }}>
            <Printer size={18} style={{ color: '#00d4ff' }} />
          </div>
          <span className="text-lg font-black tracking-tight">Xas<span style={{ color: '#00d4ff' }}>Print</span></span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm" style={{ color: '#555' }}>
          {['Маркетплейс', 'Про нас', 'Ціни'].map((l) => (
            <a key={l} href="#" className="hover:text-white transition-colors">{l}</a>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-full" style={{ background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.15)', color: '#00ff88' }}>
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Онлайн
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-5xl grid md:grid-cols-2 gap-16 items-center">
          {/* Left: Hero */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold" style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.18)', color: '#00d4ff' }}>
              <Zap size={11} />
              Преміум 3D-друк в Україні
            </div>
            <h1 className="text-5xl font-black leading-tight tracking-tight">
              Майбутнє<br />
              <span style={{ color: '#00d4ff' }}>3D-друку</span><br />
              вже тут
            </h1>
            <p className="text-base leading-relaxed" style={{ color: '#666' }}>
              Замовляйте 3D-моделі з будь-яких матеріалів, відстежуйте прогрес у реальному часі та отримуйте нагороди за кожну взаємодію.
            </p>

            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: <Package size={15} />, label: 'Маркетплейс', desc: 'Готові моделі' },
                { icon: <Shield size={15} />, label: 'VIP Доступ', desc: 'Привілеї' },
                { icon: <Trophy size={15} />, label: 'Нагороди', desc: 'XP та монети' },
              ].map((f) => (
                <div key={f.label} className="p-4 rounded-2xl space-y-2 transition-all hover:scale-105" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ color: '#00d4ff' }}>{f.icon}</div>
                  <div className="text-sm font-semibold">{f.label}</div>
                  <div className="text-xs" style={{ color: '#555' }}>{f.desc}</div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <div className="flex -space-x-2">
                {['bg-blue-500', 'bg-purple-500', 'bg-cyan-500', 'bg-pink-500'].map((c, i) => (
                  <div key={i} className={`w-8 h-8 rounded-full border-2 border-black ${c}`} />
                ))}
              </div>
              <p className="text-xs" style={{ color: '#666' }}>
                <span style={{ color: '#f0f0f0' }}>1,200+</span> клієнтів вже довіряють нам
              </p>
            </div>
          </div>

          {/* Right: Auth form */}
          <div className="rounded-3xl p-8 space-y-6" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)' }}>
            <div className="text-center space-y-1">
              <h2 className="text-xl font-bold">
                {mode === 'login' ? 'Ласкаво просимо назад' : 'Приєднатися безкоштовно'}
              </h2>
              <p className="text-sm" style={{ color: '#555' }}>
                {mode === 'login' ? 'Увійдіть до вашого акаунту' : 'Створіть новий акаунт'}
              </p>
            </div>

            <div className="flex rounded-xl p-1" style={{ background: 'rgba(255,255,255,0.04)' }}>
              {(['login', 'signup'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setError(''); setSuccess('') }}
                  className="flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all"
                  style={mode === m
                    ? { background: '#00d4ff', color: '#000' }
                    : { color: '#666' }}
                >
                  {m === 'login' ? 'Увійти' : 'Реєстрація'}
                </button>
              ))}
            </div>

            {success ? (
              <div className="p-5 rounded-2xl text-sm text-center space-y-3" style={{ background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.18)', color: '#00ff88' }}>
                <Star size={24} className="mx-auto" />
                <div className="font-semibold">{success}</div>
                <button onClick={() => { setSuccess(''); setMode('login') }} className="text-xs underline opacity-70 hover:opacity-100">
                  Повернутись до входу
                </button>
              </div>
            ) : (
              <>
                <form onSubmit={mode === 'login' ? handleLogin : handleSignup} className="space-y-4">
                  {mode === 'signup' && (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium" style={{ color: '#888' }}>Ім'я</label>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ваше ім'я"
                            required
                            className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-1"
                            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f0f0' }}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium" style={{ color: '#888' }}>Прізвище</label>
                          <input
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="Ваше прізвище"
                            required
                            className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-1"
                            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f0f0' }}
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium" style={{ color: '#888' }}>Номер телефону</label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+380 XX XXX XX XX"
                          required
                          className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-1"
                          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f0f0' }}
                        />
                      </div>
                    </>
                  )}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium" style={{ color: '#888' }}>Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      required
                      className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f0f0' }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium" style={{ color: '#888' }}>Пароль</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="w-full px-4 py-3 pr-12 rounded-xl text-sm outline-none"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f0f0' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors hover:text-white"
                        style={{ color: '#555' }}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="px-4 py-3 rounded-xl text-sm flex items-center gap-2" style={{ background: 'rgba(255,68,85,0.06)', border: '1px solid rgba(255,68,85,0.18)', color: '#ff4455' }}>
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90"
                    style={{ background: 'linear-gradient(135deg, #00d4ff, #0088ff)', color: '#000' }}
                  >
                    {loading && <Loader2 size={15} className="animate-spin" />}
                    {mode === 'login' ? 'Увійти до платформи' : 'Створити акаунт'}
                  </button>
                </form>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
                  <span className="text-xs" style={{ color: '#444' }}>або</span>
                  <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    try { oauthLogin('google') } catch { setError('Google авторизація недоступна') }
                  }}
                  className="w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-3 transition-all hover:opacity-90"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#e0e0e0' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  {mode === 'login' ? 'Увійти через Google' : 'Зареєструватись через Google'}
                </button>
              </>
            )}

            <p className="text-center text-xs" style={{ color: '#444' }}>
              Маєте VIP-код? Активуйте в особистому кабінеті після входу.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
