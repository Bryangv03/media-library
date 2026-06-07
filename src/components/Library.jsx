import { useState, useMemo } from 'react'
import { useMedia } from '../context/MediaContext.jsx'
import Card from './Card.jsx'
import Filters, { DEFAULT_FILTERS } from './Filters.jsx'
import Modal from './Modal.jsx'

const PlusLargeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5"  y1="12" x2="19" y2="12" />
  </svg>
)

const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)

export default function Library({ onEdit, onAdd }) {
  const { entries, deleteEntry, getAllTags } = useMedia()
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [showFilters, setShowFilters] = useState(false)
  const [toDelete, setToDelete] = useState(null)

  const allTags = getAllTags()

  const filtered = useMemo(() => {
    let result = [...entries]

    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.tags?.some((t) => t.toLowerCase().includes(q))
      )
    }

    if (filters.types.length    > 0) result = result.filter((e) => filters.types.includes(e.type))
    if (filters.statuses.length > 0) result = result.filter((e) => filters.statuses.includes(e.status))
    if (filters.tags.length     > 0) result = result.filter((e) => filters.tags.every((t) => e.tags?.includes(t)))
    if (filters.favoritesOnly)        result = result.filter((e) => e.favorite)

    result.sort((a, b) => {
      if (filters.sortBy === 'title')       return a.title.localeCompare(b.title, 'fr')
      if (filters.sortBy === 'status')      return a.status.localeCompare(b.status, 'fr')
      if (filters.sortBy === 'dateUpdated') return new Date(b.dateUpdated) - new Date(a.dateUpdated)
      return new Date(b.dateAdded) - new Date(a.dateAdded)
    })

    return result
  }, [entries, search, filters])

  const activeFilterCount =
    filters.types.length + filters.statuses.length + filters.tags.length + (filters.favoritesOnly ? 1 : 0)

  /* ─── Empty state ─────────────────────────────────────── */
  if (entries.length === 0) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 32, textAlign: 'center' }}>
        {/* Icon */}
        <div
          className="flex items-center justify-center text-7xl rounded-3xl"
          style={{
            width: 120, height: 120,
            background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.12))',
            border: '1px solid rgba(99,102,241,0.2)',
            boxShadow: '0 0 60px rgba(99,102,241,0.1)',
          }}
        >
          🎬
        </div>

        {/* Text */}
        <div className="space-y-3">
          <h2 className="text-2xl font-bold" style={{ color: 'rgba(255,255,255,0.88)' }}>
            Votre médiathèque est vide
          </h2>
          <p className="text-base max-w-sm mx-auto leading-relaxed" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Suivez vos mangas, manhwas, animes, films et séries en un seul endroit.
          </p>
        </div>

        {/* CTA */}
        <button
          onClick={onAdd}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 32px',
            fontSize: 15,
            fontWeight: 600,
            color: '#fff',
            borderRadius: 14,
            border: 'none',
            cursor: 'pointer',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            boxShadow: '0 8px 32px rgba(99,102,241,0.45)',
            transition: 'box-shadow 0.15s, transform 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 12px 40px rgba(99,102,241,0.6)'
            e.currentTarget.style.transform = 'translateY(-2px)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 8px 32px rgba(99,102,241,0.45)'
            e.currentTarget.style.transform = 'translateY(0)'
          }}
        >
          <PlusLargeIcon />
          Ajouter votre premier titre
        </button>
      </div>
    )
  }

  /* ─── Library with entries ────────────────────────────── */
  return (
    <div className="space-y-6">

      {/* Search + filter toggle */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <span
            className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'rgba(255,255,255,0.22)' }}
          >
            <SearchIcon />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un titre, un tag…"
            className="w-full pl-11 pr-10 text-sm rounded-xl outline-none input-glow transition"
            style={{
              height: 44,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#fff',
            }}
            onFocus={(e)  => (e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)')}
            onBlur={(e)   => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xl leading-none transition"
              style={{ color: 'rgba(255,255,255,0.22)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.22)')}
            >
              ×
            </button>
          )}
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2.5 text-sm font-medium rounded-xl transition-all duration-150"
          style={{
            height: 44, padding: '0 20px',
            background: showFilters || activeFilterCount > 0
              ? 'rgba(99,102,241,0.18)' : 'rgba(255,255,255,0.05)',
            border: showFilters || activeFilterCount > 0
              ? '1px solid rgba(99,102,241,0.4)' : '1px solid rgba(255,255,255,0.08)',
            color: showFilters || activeFilterCount > 0
              ? '#a5b4fc' : 'rgba(255,255,255,0.45)',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/>
            <line x1="11" y1="18" x2="13" y2="18"/>
          </svg>
          Filtres
          {activeFilterCount > 0 && (
            <span
              className="flex items-center justify-center text-xs font-bold text-white rounded-full"
              style={{ width: 20, height: 20, background: 'rgba(99,102,241,0.7)' }}
            >
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="slide-down">
          <Filters filters={filters} setFilters={setFilters} allTags={allTags} />
        </div>
      )}

      {/* Entry count */}
      <p className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.22)' }}>
        {filtered.length} {filtered.length === 1 ? 'entrée' : 'entrées'}
        {entries.length !== filtered.length && ` sur ${entries.length}`}
      </p>

      {/* No-results */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-24">
          <span className="text-5xl opacity-40">🔍</span>
          <div className="text-center space-y-1.5">
            <p className="text-base font-semibold" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Aucun résultat
            </p>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.22)' }}>
              Essayez d'autres termes ou réinitialisez les filtres
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
          {filtered.map((entry) => (
            <Card key={entry.id} entry={entry} onEdit={onEdit} onDelete={setToDelete} />
          ))}
        </div>
      )}

      {toDelete && (
        <Modal
          title="Supprimer l'entrée"
          message={`Voulez-vous vraiment supprimer "${toDelete.title}" ? Cette action est irréversible.`}
          confirmLabel="Supprimer"
          confirmClass="danger"
          onConfirm={() => { deleteEntry(toDelete.id); setToDelete(null) }}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  )
}
