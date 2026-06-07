import { useState } from 'react'
import { useMedia } from '../context/MediaContext.jsx'

function NavLink({ active, onClick, children }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: '6px 16px',
        borderRadius: 8,
        border: 'none',
        background: active ? 'rgba(99,102,241,0.18)' : hovered ? 'rgba(255,255,255,0.06)' : 'transparent',
        color: active ? '#fff' : 'rgba(255,255,255,0.5)',
        fontSize: 14,
        fontWeight: 500,
        cursor: 'pointer',
        transition: 'background 0.15s, color 0.15s',
      }}
    >
      {children}
    </button>
  )
}

export default function Navbar({ view, setView, onAdd }) {
  const [addHovered, setAddHovered] = useState(false)

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        width: '100%',
        background: '#0d0d1f',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: '0 auto',
          padding: '0 32px',
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Left — title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>🎬</span>
          <span
            style={{
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              background: 'linear-gradient(135deg, #818cf8, #c084fc)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Médiathèque
          </span>
        </div>

        {/* Right — nav + add */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <NavLink active={view === 'library'} onClick={() => setView('library')}>
            Bibliothèque
          </NavLink>
          <NavLink active={view === 'stats'} onClick={() => setView('stats')}>
            Statistiques
          </NavLink>

          <div
            style={{
              width: 1,
              height: 20,
              background: 'rgba(255,255,255,0.1)',
              margin: '0 10px',
            }}
          />

          <button
            onClick={onAdd}
            onMouseEnter={() => setAddHovered(true)}
            onMouseLeave={() => setAddHovered(false)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              padding: '8px 18px',
              borderRadius: 10,
              border: 'none',
              background: addHovered
                ? 'linear-gradient(135deg, #4f52e0, #7c3aed)'
                : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: '#fff',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: addHovered
                ? '0 0 24px rgba(99,102,241,0.55)'
                : '0 0 14px rgba(99,102,241,0.3)',
              transition: 'box-shadow 0.15s, background 0.15s',
            }}
          >
            <span style={{ fontSize: 18, lineHeight: 1 }}>+</span>
            Ajouter
          </button>
        </div>
      </div>
    </nav>
  )
}
