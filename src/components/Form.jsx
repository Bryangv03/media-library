import { useState, useEffect, useRef } from 'react'
import { useMedia } from '../context/MediaContext.jsx'
import { searchMedia } from '../utils/api.js'

/* ── Constants ───────────────────────────────────────────────── */
const TYPES    = ['Manga', 'Manhwa', 'Anime', 'Série', 'Film']
const STATUSES = ['À regarder', 'En cours', 'En pause', 'Abandonné', 'Terminé']

const TYPE_BADGE = {
  Manga:  { background: 'rgba(56,189,248,0.15)',  color: '#38bdf8' },
  Manhwa: { background: 'rgba(167,139,250,0.15)', color: '#a78bfa' },
  Anime:  { background: 'rgba(244,114,182,0.15)', color: '#f472b6' },
  Série:  { background: 'rgba(251,146,60,0.15)',  color: '#fb923c' },
  Film:   { background: 'rgba(52,211,153,0.15)',  color: '#34d399' },
}

function initProgress(type) {
  if (type === 'Manga' || type === 'Manhwa') return { chapter: 0, totalChapters: '' }
  if (type === 'Anime' || type === 'Série')  return { episode: 0, season: 1 }
  return {}
}

const DEFAULT_FORM = {
  title: '', type: 'Manga', status: 'À regarder',
  progress: { chapter: 0, totalChapters: '' },
  tags: [], favorite: false, cover: '',
}

/* ── Style tokens ────────────────────────────────────────────── */
const INPUT = {
  display: 'block', width: '100%', boxSizing: 'border-box',
  padding: '10px 14px', fontSize: 14, color: '#f1f0ff',
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 10, transition: 'border-color 0.15s',
}
const SELECT = {
  ...INPUT, cursor: 'pointer',
  appearance: 'none', WebkitAppearance: 'none',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.35)' stroke-width='2.5' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center',
  paddingRight: 38,
}
const LABEL = { display: 'block', fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.5)', marginBottom: 8 }
const FIELD = { marginBottom: 20 }

/* ── Small shared components ─────────────────────────────────── */
function Field({ label, children }) {
  return (
    <div style={FIELD}>
      <label style={LABEL}>{label}</label>
      {children}
    </div>
  )
}

function NumInput({ value, onChange, min = 0, placeholder, width = 72 }) {
  return (
    <input type="number" min={min} value={value} onChange={onChange}
      placeholder={placeholder} className="form-input"
      style={{ ...INPUT, width, textAlign: 'center', padding: '8px 10px' }}
    />
  )
}

function ResultItem({ result, onSelect }) {
  const [hov, setHov] = useState(false)
  const badge = TYPE_BADGE[result.type] || {}
  const sub = result.totalEpisodes
    ? `${result.totalEpisodes} épisodes`
    : result.totalChapters
      ? `${result.totalChapters} chapitres`
      : result.source

  return (
    <div
      onClick={() => onSelect(result)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 14px', cursor: 'pointer',
        background: hov ? 'rgba(255,255,255,0.07)' : 'transparent',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        transition: 'background 0.12s',
      }}
    >
      {/* Thumbnail */}
      {result.cover ? (
        <img src={result.cover} alt="" style={{ width: 36, height: 52, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} />
      ) : (
        <div style={{
          width: 36, height: 52, borderRadius: 6, flexShrink: 0,
          background: 'rgba(255,255,255,0.07)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
        }}>🎬</div>
      )}

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: 500, color: '#f1f0ff',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {result.title}
        </div>
        {sub && (
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 3 }}>
            {sub}
          </div>
        )}
      </div>

      {/* Type badge */}
      <span style={{
        flexShrink: 0, fontSize: 11, fontWeight: 600,
        padding: '3px 9px', borderRadius: 20, ...badge,
      }}>
        {result.type}
      </span>
    </div>
  )
}

function CancelButton({ onClick }) {
  const [hov, setHov] = useState(false)
  return (
    <button type="button" onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        padding: '10px 20px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.12)',
        background: hov ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)',
        color: 'rgba(255,255,255,0.6)', fontSize: 14, fontWeight: 500,
        cursor: 'pointer', transition: 'background 0.15s',
      }}>
      Annuler
    </button>
  )
}

function SubmitButton({ label }) {
  const [hov, setHov] = useState(false)
  return (
    <button type="submit" onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        padding: '10px 24px', borderRadius: 10, border: 'none',
        background: hov ? 'linear-gradient(135deg,#4f52e0,#7c3aed)' : 'linear-gradient(135deg,#6366f1,#8b5cf6)',
        color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer',
        boxShadow: hov ? '0 0 20px rgba(99,102,241,0.5)' : '0 0 12px rgba(99,102,241,0.3)',
        transition: 'background 0.15s, box-shadow 0.15s',
      }}>
      {label}
    </button>
  )
}

/* ── Main Form component ─────────────────────────────────────── */
export default function Form({ entry, onClose }) {
  const { addEntry, updateEntry, getAllTags } = useMedia()
  const allTags = getAllTags()

  const [form, setForm] = useState(() =>
    entry ? { ...DEFAULT_FORM, ...entry, cover: entry.cover || '' } : { ...DEFAULT_FORM }
  )

  /* Search state */
  const [searching, setSearching]       = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [searchError, setSearchError]   = useState('')
  const [searchRan, setSearchRan]       = useState(false)

  /* Tag state */
  const [tagInput, setTagInput]   = useState('')
  const [tagSuggs, setTagSuggs]   = useState([])
  const tagRef = useRef(null)

  /* Cover preview */
  const [imgError, setImgError] = useState(false)
  useEffect(() => { setImgError(false) }, [form.cover])

  /* Tag autocomplete */
  const allTagsKey  = allTags.join('\0')
  const formTagsKey = form.tags.join('\0')
  useEffect(() => {
    if (tagInput.trim()) {
      const q       = tagInput.toLowerCase()
      const current = new Set(formTagsKey ? formTagsKey.split('\0') : [])
      setTagSuggs(allTagsKey.split('\0').filter(t => t && t.toLowerCase().includes(q) && !current.has(t)))
    } else {
      setTagSuggs([])
    }
  }, [tagInput, allTagsKey, formTagsKey])

  /* Helpers */
  const set     = (key, val) => setForm(p => ({ ...p, [key]: val }))
  const setStep = (key, val) => setForm(p => ({ ...p, progress: { ...p.progress, [key]: val } }))

  const changeType = (type) => setForm(p => ({ ...p, type, progress: initProgress(type) }))

  const addTag = (tag) => {
    const t = tag.trim()
    if (t && !form.tags.includes(t)) set('tags', [...form.tags, t])
    setTagInput('')
    setTagSuggs([])
    tagRef.current?.focus()
  }
  const removeTag = (tag) => set('tags', form.tags.filter(t => t !== tag))
  const handleTagKey = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) { e.preventDefault(); addTag(tagInput) }
    if (e.key === 'Backspace' && !tagInput && form.tags.length > 0) removeTag(form.tags[form.tags.length - 1])
    if (e.key === 'Escape') setTagSuggs([])
  }

  /* ── Search ──────────────────────────────────────────────── */
  const handleSearch = async () => {
    if (!form.title.trim()) return
    setSearching(true)
    setSearchError('')
    setSearchResults([])
    setSearchRan(true)
    try {
      const results = await searchMedia(form.title)
      setSearchResults(results)
      if (results.length === 0) setSearchError('Aucun résultat trouvé.')
    } catch {
      setSearchError('Erreur lors de la recherche.')
    } finally {
      setSearching(false)
    }
  }

  /* ── Select a result ─────────────────────────────────────── */
  const handleSelect = (result) => {
    const newProgress = (result.type === 'Manga' || result.type === 'Manhwa')
      ? { chapter: 0, totalChapters: result.totalChapters || '' }
      : { episode: 0, season: 1 }

    setForm(p => ({
      ...p,
      title:    result.title,
      type:     result.type,
      cover:    result.cover || '',
      progress: newProgress,
    }))
    setSearchResults([])
    setSearchRan(false)
  }

  /* ── Submit ──────────────────────────────────────────────── */
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    const cleaned = { ...form, title: form.title.trim(), cover: form.cover || null }
    entry ? updateEntry(entry.id, cleaned) : addEntry(cleaned)
    onClose()
  }

  const showProgress = form.type !== 'Film'
  const isManga      = form.type === 'Manga' || form.type === 'Manhwa'

  /* ── Render ──────────────────────────────────────────────── */
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      {/* Overlay */}
      <div onClick={onClose} style={{
        position: 'absolute', inset: 0,
        background: 'rgba(4,4,14,0.82)', backdropFilter: 'blur(6px)',
      }} />

      {/* Modal */}
      <div style={{
        position: 'relative', zIndex: 1,
        width: '100%', maxWidth: 480, maxHeight: '90vh',
        display: 'flex', flexDirection: 'column',
        background: '#141422',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 16,
        boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
      }}>

        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)',
          flexShrink: 0,
        }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#fff' }}>
            {entry ? "Modifier l'entrée" : 'Nouvelle entrée'}
          </h2>
          <button onClick={onClose} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 32, height: 32, borderRadius: 8, border: 'none',
            background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)',
            fontSize: 20, lineHeight: 1, cursor: 'pointer',
          }}>×</button>
        </div>

        {/* Scrollable body */}
        <form onSubmit={handleSubmit} style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '24px 24px 8px' }}>

            {/* ── Titre + Chercher ── */}
            <Field label="Titre *">
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text" value={form.title} required autoFocus
                  placeholder="Titre de l'œuvre…"
                  onChange={e => { set('title', e.target.value); setSearchRan(false); setSearchResults([]) }}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleSearch() } }}
                  className="form-input"
                  style={{ ...INPUT, flex: 1 }}
                />
                <button
                  type="button"
                  onClick={handleSearch}
                  disabled={searching || !form.title.trim()}
                  style={{
                    padding: '0 16px', height: 42, borderRadius: 10, border: 'none',
                    background: searching ? 'rgba(99,102,241,0.4)' : 'rgba(99,102,241,0.75)',
                    color: '#fff', fontSize: 13, fontWeight: 600,
                    cursor: searching || !form.title.trim() ? 'not-allowed' : 'pointer',
                    opacity: !form.title.trim() ? 0.4 : 1,
                    whiteSpace: 'nowrap', flexShrink: 0,
                    transition: 'background 0.15s, opacity 0.15s',
                  }}
                >
                  {searching ? 'Recherche…' : '🔍 Chercher'}
                </button>
              </div>
            </Field>

            {/* ── Search results ── */}
            {(searchResults.length > 0 || searchError) && (
              <div style={{ marginBottom: 20, marginTop: -8 }}>
                {searchError ? (
                  <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', margin: 0, padding: '10px 14px' }}>
                    {searchError}
                  </p>
                ) : (
                  <div style={{
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12, overflow: 'hidden',
                    background: '#0f0f20',
                  }}>
                    {/* Results header */}
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '8px 14px',
                      borderBottom: '1px solid rgba(255,255,255,0.07)',
                    }}>
                      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        {searchResults.length} résultat{searchResults.length > 1 ? 's' : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => { setSearchResults([]); setSearchRan(false) }}
                        style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.35)', cursor: 'pointer', fontSize: 16, padding: 0, lineHeight: 1 }}
                      >
                        ×
                      </button>
                    </div>

                    {/* Scrollable list */}
                    <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                      {searchResults.map(r => (
                        <ResultItem key={r.id} result={r} onSelect={handleSelect} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── Type ── */}
            <Field label="Type">
              <select value={form.type} onChange={e => changeType(e.target.value)}
                className="form-input" style={SELECT}>
                {TYPES.map(t => <option key={t} value={t} style={{ background: '#1a1a2e' }}>{t}</option>)}
              </select>
            </Field>

            {/* ── Statut ── */}
            <Field label="Statut">
              <select value={form.status} onChange={e => set('status', e.target.value)}
                className="form-input" style={SELECT}>
                {STATUSES.map(s => <option key={s} value={s} style={{ background: '#1a1a2e' }}>{s}</option>)}
              </select>
            </Field>

            {/* ── Progression ── */}
            {showProgress && (
              <Field label="Progression">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {isManga ? (
                    <>
                      <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Chapitre</span>
                      <NumInput value={form.progress?.chapter ?? 0}
                        onChange={e => setStep('chapter', parseInt(e.target.value) || 0)} />
                      <span style={{ color: 'rgba(255,255,255,0.25)' }}>/</span>
                      <NumInput value={form.progress?.totalChapters ?? ''}
                        onChange={e => setStep('totalChapters', e.target.value ? parseInt(e.target.value) : '')}
                        placeholder="?" />
                      <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)' }}>chapitres</span>
                    </>
                  ) : (
                    <>
                      <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Épisode</span>
                      <NumInput value={form.progress?.episode ?? 0}
                        onChange={e => setStep('episode', parseInt(e.target.value) || 0)} />
                      <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginLeft: 8 }}>Saison</span>
                      <NumInput min={1} value={form.progress?.season ?? 1}
                        onChange={e => setStep('season', parseInt(e.target.value) || 1)} />
                    </>
                  )}
                </div>
              </Field>
            )}

            {/* ── Couverture (URL manuelle / auto-remplie) ── */}
            <Field label="Couverture">
              <input
                type="text" value={form.cover || ''}
                placeholder="URL de l'image (auto-remplie après sélection)…"
                onChange={e => set('cover', e.target.value)}
                className="form-input"
                style={INPUT}
              />
              {form.cover && !imgError && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginTop: 12 }}>
                  <img src={form.cover} alt="Aperçu" onError={() => setImgError(true)}
                    style={{ width: 48, height: 68, objectFit: 'cover', borderRadius: 8,
                      border: '1px solid rgba(255,255,255,0.1)', flexShrink: 0 }} />
                  <button type="button" onClick={() => set('cover', '')}
                    style={{ fontSize: 12, color: 'rgba(248,113,113,0.65)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginTop: 4 }}>
                    Supprimer
                  </button>
                </div>
              )}
              {imgError && (
                <p style={{ margin: '6px 0 0', fontSize: 12, color: 'rgba(248,113,113,0.7)' }}>
                  URL invalide ou inaccessible.
                </p>
              )}
            </Field>

            {/* ── Tags ── */}
            <Field label="Tags">
              <div onClick={() => tagRef.current?.focus()}
                style={{
                  display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center',
                  minHeight: 44, padding: '8px 10px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 10, cursor: 'text', boxSizing: 'border-box',
                }}>
                {form.tags.map(tag => (
                  <span key={tag} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '3px 10px', borderRadius: 6, fontSize: 12,
                    background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.3)',
                    color: 'rgba(165,180,252,0.9)',
                  }}>
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)}
                      style={{ background: 'none', border: 'none', color: 'inherit', opacity: 0.6, cursor: 'pointer', padding: 0, fontSize: 13, lineHeight: 1 }}>
                      ×
                    </button>
                  </span>
                ))}
                <input ref={tagRef} type="text" value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={handleTagKey}
                  placeholder={form.tags.length === 0 ? 'Ajouter des tags… (Entrée ou virgule)' : ''}
                  style={{ flex: 1, minWidth: 120, background: 'none', border: 'none', outline: 'none', color: '#f1f0ff', fontSize: 14 }} />
              </div>
              {tagSuggs.length > 0 && (
                <div style={{ marginTop: 4, background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, overflow: 'hidden' }}>
                  {tagSuggs.map(tag => <TagSugg key={tag} tag={tag} onAdd={addTag} />)}
                </div>
              )}
            </Field>

            {/* ── Favori ── */}
            <div style={{ marginBottom: 8 }}>
              <FavToggle active={form.favorite} onToggle={() => set('favorite', !form.favorite)} />
            </div>

          </div>

          {/* Footer */}
          <div style={{
            display: 'flex', justifyContent: 'flex-end', gap: 10,
            padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.08)',
            flexShrink: 0,
          }}>
            <CancelButton onClick={onClose} />
            <SubmitButton label={entry ? 'Mettre à jour' : 'Ajouter'} />
          </div>
        </form>
      </div>
    </div>
  )
}

/* ── Tiny isolated components ────────────────────────────────── */
function TagSugg({ tag, onAdd }) {
  const [hov, setHov] = useState(false)
  return (
    <button type="button" onClick={() => onAdd(tag)}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'block', width: '100%', textAlign: 'left', padding: '9px 14px',
        background: hov ? 'rgba(99,102,241,0.12)' : 'transparent', border: 'none',
        color: hov ? '#fff' : 'rgba(255,255,255,0.6)', fontSize: 13, cursor: 'pointer',
        transition: 'background 0.12s, color 0.12s',
      }}>
      {tag}
    </button>
  )
}

function FavToggle({ active, onToggle }) {
  const [hov, setHov] = useState(false)
  return (
    <button type="button" onClick={onToggle}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10, width: '100%',
        padding: '11px 14px', borderRadius: 10,
        border: active ? '1px solid rgba(251,191,36,0.3)' : '1px solid rgba(255,255,255,0.09)',
        background: active ? 'rgba(251,191,36,0.08)' : hov ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.03)',
        cursor: 'pointer', transition: 'background 0.15s, border-color 0.15s', boxSizing: 'border-box',
      }}>
      <span style={{ fontSize: 18, color: active ? '#fbbf24' : 'rgba(255,255,255,0.2)' }}>★</span>
      <span style={{ fontSize: 14, fontWeight: 500, color: active ? '#fde68a' : 'rgba(255,255,255,0.4)' }}>
        {active ? 'Dans vos favoris' : 'Ajouter aux favoris'}
      </span>
    </button>
  )
}
