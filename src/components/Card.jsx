import { useState } from 'react'
import { useMedia } from '../context/MediaContext.jsx'

const TYPE_CONFIG = {
  Manga:  { color: '#38bdf8', bg: 'rgba(56,189,248,0.15)',  border: 'rgba(56,189,248,0.3)'  },
  Manhwa: { color: '#a78bfa', bg: 'rgba(167,139,250,0.15)', border: 'rgba(167,139,250,0.3)' },
  Anime:  { color: '#f472b6', bg: 'rgba(244,114,182,0.15)', border: 'rgba(244,114,182,0.3)' },
  Série:  { color: '#fb923c', bg: 'rgba(251,146,60,0.15)',  border: 'rgba(251,146,60,0.3)'  },
  Film:   { color: '#34d399', bg: 'rgba(52,211,153,0.15)',  border: 'rgba(52,211,153,0.3)'  },
}

const STATUS_CONFIG = {
  'À regarder': { color: '#9ca3af', bg: 'rgba(156,163,175,0.12)' },
  'En cours':   { color: '#93c5fd', bg: 'rgba(147,197,253,0.12)' },
  'En pause':   { color: '#fcd34d', bg: 'rgba(252,211,77,0.12)'  },
  'Abandonné':  { color: '#f87171', bg: 'rgba(248,113,113,0.12)' },
  'Terminé':    { color: '#6ee7b7', bg: 'rgba(110,231,183,0.12)' },
}

function formatProgress(entry) {
  const { type, progress } = entry
  if (!progress) return null
  if (type === 'Manga' || type === 'Manhwa') {
    const ch = progress.chapter ?? 0
    const total = progress.totalChapters
    return total ? `Ch. ${ch} / ${total}` : `Ch. ${ch}`
  }
  if (type === 'Anime' || type === 'Série') {
    const ep = progress.episode ?? 0
    const s = progress.season ?? 1
    return `Ép. ${ep} · S${s}`
  }
  return null
}

export default function Card({ entry, onEdit, onDelete }) {
  const { toggleFavorite } = useMedia()
  const [imgError, setImgError] = useState(false)
  const [hovered, setHovered] = useState(false)

  const progressText = formatProgress(entry)
  const type = TYPE_CONFIG[entry.type] || { color: '#9ca3af', bg: 'rgba(156,163,175,0.12)', border: 'rgba(156,163,175,0.25)' }
  const status = STATUS_CONFIG[entry.status] || { color: '#9ca3af', bg: 'rgba(156,163,175,0.12)' }

  return (
    <div
      className="media-card relative rounded-2xl overflow-hidden cursor-default"
      style={{
        background: '#0d0d1f',
        border: '1px solid rgba(255,255,255,0.06)',
        aspectRatio: '2/3',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Cover image */}
      {entry.cover && !imgError ? (
        <img
          src={entry.cover}
          alt={entry.title}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transition: 'transform 0.4s ease', transform: hovered ? 'scale(1.06)' : 'scale(1)' }}
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-3"
          style={{ background: 'linear-gradient(135deg, #0f0f22 0%, #16162e 100%)' }}
        >
          <span className="text-4xl opacity-20">🎬</span>
          <span
            className="text-xs text-center px-3 leading-snug font-medium"
            style={{ color: 'rgba(255,255,255,0.25)' }}
          >
            {entry.title}
          </span>
        </div>
      )}

      {/* Bottom gradient overlay — always visible */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(5,5,18,0.98) 0%, rgba(5,5,18,0.75) 35%, rgba(5,5,18,0.1) 65%, transparent 100%)',
        }}
      />

      {/* Top badges */}
      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-1 pointer-events-none">
        {/* Type badge */}
        <span
          className="text-[10px] font-semibold px-2 py-0.5 rounded-full leading-5 pointer-events-auto"
          style={{ background: type.bg, color: type.color, border: `1px solid ${type.border}` }}
        >
          {entry.type}
        </span>

        {/* Favorite star */}
        <button
          className="w-7 h-7 flex items-center justify-center rounded-full text-sm transition-all pointer-events-auto"
          style={{
            background: entry.favorite ? 'rgba(251,191,36,0.2)' : 'rgba(0,0,0,0.4)',
            color: entry.favorite ? '#fbbf24' : 'rgba(255,255,255,0.3)',
            border: entry.favorite ? '1px solid rgba(251,191,36,0.35)' : '1px solid rgba(255,255,255,0.07)',
            opacity: entry.favorite || hovered ? 1 : 0,
            transition: 'opacity 0.2s ease, background 0.2s ease',
          }}
          onClick={(e) => { e.stopPropagation(); toggleFavorite(entry.id) }}
        >
          ★
        </button>
      </div>

      {/* Bottom info overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <h3
          className="font-semibold text-sm leading-tight mb-1.5 line-clamp-2"
          style={{ color: '#f1f0ff' }}
        >
          {entry.title}
        </h3>

        <div className="flex items-center justify-between gap-1.5">
          <span
            className="text-[10px] font-medium px-1.5 py-0.5 rounded"
            style={{ background: status.bg, color: status.color }}
          >
            {entry.status}
          </span>
          {progressText && (
            <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.3)' }}>
              {progressText}
            </span>
          )}
        </div>

        {entry.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {entry.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="text-[9px] px-1.5 py-0.5 rounded"
                style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.3)' }}
              >
                {tag}
              </span>
            ))}
            {entry.tags.length > 2 && (
              <span className="text-[9px]" style={{ color: 'rgba(255,255,255,0.2)' }}>
                +{entry.tags.length - 2}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Hover action overlay */}
      <div
        className="absolute inset-0 flex items-center justify-center gap-2"
        style={{
          background: 'rgba(5,5,18,0.6)',
          opacity: hovered ? 1 : 0,
          transition: 'opacity 0.2s ease',
          backdropFilter: hovered ? 'blur(2px)' : 'none',
        }}
      >
        <button
          onClick={() => onEdit(entry)}
          className="px-3 py-2 text-xs font-semibold rounded-xl text-white transition-transform active:scale-95"
          style={{ background: 'rgba(99,102,241,0.85)', border: '1px solid rgba(129,140,248,0.4)' }}
        >
          Modifier
        </button>
        <button
          onClick={() => onDelete(entry)}
          className="px-3 py-2 text-xs font-semibold rounded-xl text-white transition-transform active:scale-95"
          style={{ background: 'rgba(220,38,38,0.7)', border: '1px solid rgba(248,113,113,0.3)' }}
        >
          Supprimer
        </button>
      </div>
    </div>
  )
}
