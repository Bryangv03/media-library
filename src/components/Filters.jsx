const TYPES = ['Manga', 'Manhwa', 'Anime', 'Série', 'Film']
const STATUSES = ['À regarder', 'En cours', 'En pause', 'Abandonné', 'Terminé']
const SORT_OPTIONS = [
  { value: 'dateAdded', label: "Date d'ajout" },
  { value: 'dateUpdated', label: 'Modifié récemment' },
  { value: 'title', label: 'Titre A → Z' },
  { value: 'status', label: 'Statut' },
]

export const DEFAULT_FILTERS = {
  types: [],
  statuses: [],
  tags: [],
  favoritesOnly: false,
  sortBy: 'dateAdded',
}

function Chip({ label, active, onClick, color }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1 text-xs font-medium rounded-full transition-all duration-150"
      style={{
        background: active
          ? color
            ? `${color}22`
            : 'rgba(99,102,241,0.2)'
          : 'rgba(255,255,255,0.05)',
        color: active
          ? color || 'rgba(165,180,252,1)'
          : 'rgba(255,255,255,0.4)',
        border: active
          ? `1px solid ${color ? color + '55' : 'rgba(99,102,241,0.4)'}`
          : '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {label}
    </button>
  )
}

const TYPE_COLORS = {
  Manga: '#38bdf8', Manhwa: '#a78bfa', Anime: '#f472b6', Série: '#fb923c', Film: '#34d399',
}

export default function Filters({ filters, setFilters, allTags }) {
  const toggle = (key, value) =>
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((v) => v !== value)
        : [...prev[key], value],
    }))

  const activeCount =
    filters.types.length + filters.statuses.length + filters.tags.length + (filters.favoritesOnly ? 1 : 0)

  return (
    <div
      className="rounded-2xl p-4 space-y-4"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Types */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-widest mb-2.5" style={{ color: 'rgba(255,255,255,0.25)' }}>
          Type
        </p>
        <div className="flex flex-wrap gap-1.5">
          {TYPES.map((t) => (
            <Chip key={t} label={t} active={filters.types.includes(t)} color={TYPE_COLORS[t]} onClick={() => toggle('types', t)} />
          ))}
        </div>
      </div>

      {/* Statuses */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-widest mb-2.5" style={{ color: 'rgba(255,255,255,0.25)' }}>
          Statut
        </p>
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((s) => (
            <Chip key={s} label={s} active={filters.statuses.includes(s)} onClick={() => toggle('statuses', s)} />
          ))}
        </div>
      </div>

      {/* Tags */}
      {allTags.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest mb-2.5" style={{ color: 'rgba(255,255,255,0.25)' }}>
            Tags
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
            {allTags.map((tag) => (
              <Chip key={tag} label={tag} active={filters.tags.includes(tag)} onClick={() => toggle('tags', tag)} />
            ))}
          </div>
        </div>
      )}

      {/* Bottom row */}
      <div
        className="flex items-center gap-4 flex-wrap pt-1 border-t"
        style={{ borderColor: 'rgba(255,255,255,0.06)' }}
      >
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <div
            onClick={() => setFilters((p) => ({ ...p, favoritesOnly: !p.favoritesOnly }))}
            className="w-4 h-4 rounded flex items-center justify-center transition"
            style={{
              background: filters.favoritesOnly ? 'rgba(99,102,241,0.6)' : 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            {filters.favoritesOnly && <span className="text-white text-[10px] leading-none">✓</span>}
          </div>
          <span className="text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Favoris uniquement
          </span>
        </label>

        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>Trier</span>
          <select
            value={filters.sortBy}
            onChange={(e) => setFilters((p) => ({ ...p, sortBy: e.target.value }))}
            className="h-7 px-2 text-xs rounded-lg outline-none"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.09)',
              color: 'rgba(255,255,255,0.65)',
            }}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value} style={{ background: '#141420' }}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {activeCount > 0 && (
          <button
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="text-xs transition"
            style={{ color: 'rgba(248,113,113,0.6)' }}
          >
            Réinitialiser ({activeCount})
          </button>
        )}
      </div>
    </div>
  )
}
