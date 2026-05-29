import { useState, useEffect } from 'react'
import { ShoppingBag, Plus, Loader2, Tag, Package } from 'lucide-react'
import { getMarketplaceItems, createMarketplaceItem } from '../../lib/marketplace'
import { Modal } from './ClientDashboard'

interface Props { profile: any }

const CATEGORIES = ['decoration', 'tools', 'toys', 'jewelry', 'art', 'functional']
const CATEGORY_LABELS: Record<string, string> = {
  decoration: '🏠 Декор',
  tools: '🔧 Інструменти',
  toys: '🎮 Іграшки',
  jewelry: '💍 Прикраси',
  art: '🎨 Мистецтво',
  functional: '⚙️ Функціональне',
}
const MATERIALS = ['PLA', 'ABS', 'PETG', 'TPU', 'Resin', 'Nylon']
const COLORS = ['Білий', 'Чорний', 'Сірий', 'Червоний', 'Синій', 'Зелений', 'Жовтий', 'Прозорий']

// Demo items for display when DB is empty
const DEMO_ITEMS = [
  { id: 'd1', title: 'Ваза "Геометрія"', description: 'Мінімалістична ваза в геометричному стилі', price: 350, material: 'PLA', color: 'Білий', category: 'decoration', inStock: true },
  { id: 'd2', title: 'Підставка для телефону', description: 'Ергономічна підставка для смартфона', price: 180, material: 'PETG', color: 'Чорний', category: 'functional', inStock: true },
  { id: 'd3', title: 'Квіткове кільце', description: 'Ніжне кільце у формі квітки', price: 220, material: 'Resin', color: 'Прозорий', category: 'jewelry', inStock: true },
  { id: 'd4', title: 'Мінітанк', description: 'Деталізована модель танку М1 Абрамс', price: 650, material: 'ABS', color: 'Сірий', category: 'toys', inStock: true },
  { id: 'd5', title: 'Органайзер для кабелів', description: 'Компактний тримач для кабелів', price: 120, material: 'PLA', color: 'Чорний', category: 'functional', inStock: true },
  { id: 'd6', title: 'Абстрактна скульптура', description: 'Оригінальний настільний декор', price: 480, material: 'PLA', color: 'Білий', category: 'art', inStock: true },
]

export function MarketplaceSection({ profile }: Props) {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [filter, setFilter] = useState('all')
  const [form, setForm] = useState({ title: '', description: '', price: 200, material: 'PLA', color: 'Білий', category: 'decoration', quantity: 1 })
  const [submitting, setSubmitting] = useState(false)
  const [msg, setMsg] = useState('')

  const isMasterOrAdmin = profile?.role === 'admin' || profile?.role === 'master'

  useEffect(() => {
    getMarketplaceItems()
      .then((data) => setItems(data.length > 0 ? data : DEMO_ITEMS as any))
      .catch(() => setItems(DEMO_ITEMS as any))
      .finally(() => setLoading(false))
  }, [])

  const submit = async () => {
    setSubmitting(true)
    try {
      const item = await createMarketplaceItem({ data: form })
      setItems((prev) => [item, ...prev])
      setMsg('Товар додано до маркетплейсу!')
      setTimeout(() => { setShowModal(false); setMsg('') }, 2000)
    } catch (e: any) {
      setMsg('Помилка: ' + e.message)
    } finally {
      setSubmitting(false)
    }
  }

  const filtered = filter === 'all' ? items : items.filter((i) => i.category === filter)

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Маркетплейс</h2>
          <p className="text-sm" style={{ color: '#555' }}>Готові до відправки 3D-моделі</p>
        </div>
        {isMasterOrAdmin && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #00d4ff, #0088ff)', color: '#000' }}
          >
            <Plus size={15} />
            Додати
          </button>
        )}
      </div>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter('all')}
          className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
          style={filter === 'all' ? { background: '#00d4ff', color: '#000' } : { background: '#111', color: '#666', border: '1px solid #1a1a1a' }}
        >
          Всі
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
            style={filter === cat ? { background: '#00d4ff', color: '#000' } : { background: '#111', color: '#666', border: '1px solid #1a1a1a' }}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 size={24} className="animate-spin" style={{ color: '#333' }} /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div key={item.id} className="rounded-2xl overflow-hidden transition-all hover:scale-[1.02]" style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
              {/* Image placeholder */}
              <div className="h-40 flex items-center justify-center relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0d0d0d, #111)' }}>
                <div className="text-5xl opacity-30">🖨️</div>
                <div className="absolute top-3 right-3 flex gap-1.5">
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#111', color: '#555', border: '1px solid #1a1a1a' }}>{item.material}</span>
                </div>
                <div className="absolute top-3 left-3 text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,255,136,0.1)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.2)' }}>
                  В наявності
                </div>
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <div className="font-semibold text-sm">{item.title}</div>
                  <div className="text-xs mt-1 line-clamp-2" style={{ color: '#555' }}>{item.description}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="font-bold" style={{ color: '#00d4ff' }}>{item.price}₴</div>
                  <div className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#111', color: '#666', border: '1px solid #1a1a1a' }}>{item.color}</div>
                </div>
                <button className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-80" style={{ background: 'rgba(0,212,255,0.08)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.15)' }}>
                  Купити
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="➕ Додати товар" onClose={() => { setShowModal(false); setMsg('') }}>
          {msg ? (
            <div className="text-center py-4 text-sm" style={{ color: msg.startsWith('Помилка') ? '#ff4455' : '#00ff88' }}>{msg}</div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Назва</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }} />
              </div>
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Опис</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full px-4 py-2.5 rounded-xl text-sm resize-none" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Матеріал', field: 'material' as const, opts: MATERIALS },
                  { label: 'Колір', field: 'color' as const, opts: COLORS },
                ].map(({ label, field, opts }) => (
                  <div key={field}>
                    <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>{label}</label>
                    <select value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="w-full px-3 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }}>
                      {opts.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Ціна (грн)</label>
                  <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: +e.target.value })} className="w-full px-4 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }} />
                </div>
                <div>
                  <label className="text-xs mb-1.5 block" style={{ color: '#888' }}>Категорія</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2.5 rounded-xl text-sm" style={{ background: '#111', border: '1px solid #222', color: '#f0f0f0', outline: 'none' }}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
                  </select>
                </div>
              </div>
              <button onClick={submit} disabled={submitting || !form.title} className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90 disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #00d4ff, #0088ff)', color: '#000' }}>
                {submitting ? 'Збереження...' : 'Додати до маркетплейсу'}
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
