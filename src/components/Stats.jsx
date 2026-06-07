import { useMedia } from '../context/MediaContext.jsx'

const TYPES = ['Manga', 'Manhwa', 'Anime', 'Série', 'Film']
const STATUSES = ['À regarder', 'En cours', 'En pause', 'Abandonné', 'Terminé']

const TYPE_COLORS = {
  Manga:  { from: '#38bdf8', to: '#0ea5e9' },
  Manhwa: { from: '#a78bfa', to: '#8b5cf6' },
  Anime:  { from: '#f472b6', to: '#ec4899' },
  Série:  { from: '#fb923c', to: '#f97316' },
  Film:   { from: '#34d399', to: '#10b981' },
}

const STATUS_COLORS = {
  'À regarder': { from: '#9ca3af', to: '#6b7280' },
  'En cours':   { from: '#60a5fa', to: '#3b82f6' },
  'En pause':   { from: '#fcd34d', to: '#f59e0b' },
  'Abandonné':  { from: '#f87171', to: '#ef4444' },
  'Terminé':    { from: '#6ee7b7', to: '#10b981' },
}

const STATUS_ICONS = {
  'À regarder': '📋', 'En cours': '▶', 'En pause': '⏸', 'Abandonné': '✕', 'Terminé': '✓',
}

function StatCard({ value, label, color, icon }) {
  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-2"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-2xl">{icon}</span>
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: `${color}18`, color }}
        >
          {label}
        </span>
      </div>
      <div className="text-4xl font-bold tracking-tight" style={{ color }}>
        {value}
      </div>
    </div>
  )
}

function BarRow({ label, count, total, colors }) {
  const pct = total > 0 ? (count / total) * 100 : 0
  return (
    <div className="flex items-center gap-3">
      <div className="w-24 text-xs text-right flex-shrink-0" style={{ color: 'rgba(255,255,255,0.4)' }}>
        {label}
      </div>
      <div className="flex-1 rounded-full h-1.5 overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
        <div
          className="h-full rounded-full stat-bar"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${colors.from}, ${colors.to})`,
            boxShadow: `0 0 8px ${colors.from}55`,
          }}
        />
      </div>
      <div className="w-8 text-xs text-right font-semibold flex-shrink-0" style={{ color: 'rgba(255,255,255,0.55)' }}>
        {count}
      </div>
    </div>
  )
}

export default function Stats() {
  const { entries } = useMedia()

  const total = entries.length
  const favorites = entries.filter((e) => e.favorite)
  const inProgress = entries.filter((e) => e.status === 'En cours').length
  const completed = entries.filter((e) => e.status === 'Terminé').length

  if (total === 0) {
    return (
      <div className="flex flex-col items-center py-32 gap-4">
        <span className="text-5xl">📊</span>
        <p className="text-lg font-medium" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Aucune statistique disponible
        </p>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.2)' }}>
          Ajoutez du contenu à votre bibliothèque
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard value={total}           label="Total"     color="#818cf8" icon="📚" />
        <StatCard value={completed}       label="Terminés"  color="#6ee7b7" icon="✅" />
        <StatCard value={inProgress}      label="En cours"  color="#60a5fa" icon="▶️" />
        <StatCard value={favorites.length} label="Favoris"  color="#fbbf24" icon="⭐" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* By type */}
        <div
          className="rounded-2xl p-5"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'rgba(255,255,255,0.65)' }}>
            Par type
          </h3>
          <div className="space-y-3.5">
            {TYPES.map((type) => {
              const count = entries.filter((e) => e.type === type).length
              if (count === 0) return null
              return (
                <BarRow
                  key={type}
                  label={type}
                  count={count}
                  total={total}
                  colors={TYPE_COLORS[type] || { from: '#818cf8', to: '#6366f1' }}
                />
              )
            })}
          </div>
        </div>

        {/* By status */}
        <div
          className="rounded-2xl p-5"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'rgba(255,255,255,0.65)' }}>
            Par statut
          </h3>
          <div className="space-y-3.5">
            {STATUSES.map((status) => {
              const count = entries.filter((e) => e.status === status).length
              if (count === 0) return null
              return (
                <BarRow
                  key={status}
                  label={`${STATUS_ICONS[status]} ${status}`}
                  count={count}
                  total={total}
                  colors={STATUS_COLORS[status] || { from: '#818cf8', to: '#6366f1' }}
                />
              )
            })}
          </div>
        </div>
      </div>

      {/* Favorites */}
      {favorites.length > 0 && (
        <div
          className="rounded-2xl p-5"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2" style={{ color: 'rgba(255,255,255,0.65)' }}>
            <span className="text-yellow-400">★</span>
            Favoris
            <span
              className="text-xs px-1.5 py-0.5 rounded-full font-normal"
              style={{ background: 'rgba(251,191,36,0.12)', color: '#fbbf24' }}
            >
              {favorites.length}
            </span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {favorites.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-3 p-2.5 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
              >
                {entry.cover ? (
                  <img
                    src={entry.cover} alt={entry.title}
                    className="w-8 h-12 object-cover rounded-lg flex-shrink-0"
                    style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                    onError={(e) => { e.target.style.display = 'none' }}
                  />
                ) : (
                  <div
                    className="w-8 h-12 rounded-lg flex items-center justify-center text-xs flex-shrink-0"
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.2)' }}
                  >
                    🎬
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'rgba(255,255,255,0.8)' }}>
                    {entry.title}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>
                    {entry.type} · {entry.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
