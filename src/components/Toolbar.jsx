import { useRef, useState } from 'react'
import { useMedia } from '../context/MediaContext.jsx'

function ToolBtn({ onClick, children }) {
  const [hov, setHov] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 7,
        padding: '5px 14px',
        height: 32,
        borderRadius: 8,
        border: '1px solid rgba(255,255,255,0.09)',
        background: hov ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.04)',
        color: hov ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.5)',
        fontSize: 13,
        fontWeight: 500,
        cursor: 'pointer',
        transition: 'background 0.15s, color 0.15s',
      }}
    >
      {children}
    </button>
  )
}

export default function Toolbar() {
  const { exportLibrary, importLibrary, tmdbApiKey, setTmdbApiKey } = useMedia()
  const fileRef = useRef(null)
  const [msg, setMsg] = useState('')
  const [showTmdb, setShowTmdb] = useState(false)
  const [keyInput, setKeyInput] = useState(tmdbApiKey)

  const handleImport = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      const count = await importLibrary(file)
      setMsg(`✓ ${count} entrées importées`)
    } catch {
      setMsg('⚠ Format invalide')
    }
    e.target.value = ''
    setTimeout(() => setMsg(''), 4000)
  }

  const handleSaveKey = () => {
    setTmdbApiKey(keyInput.trim())
    setShowTmdb(false)
  }

  return (
    <div>
      {/* Toolbar row */}
      <div
        style={{
          background: 'rgba(255,255,255,0.02)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            padding: '0 32px',
            height: 48,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {/* Download icon */}
          <ToolBtn onClick={exportLibrary}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Exporter
          </ToolBtn>

          {/* Upload icon */}
          <ToolBtn onClick={() => fileRef.current?.click()}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            Importer
          </ToolBtn>

          <input
            ref={fileRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={handleImport}
          />

          {msg && (
            <span style={{ fontSize: 12, color: '#a5b4fc', marginLeft: 4 }}>
              {msg}
            </span>
          )}

          {/* TMDB settings — tucked at the far right */}
          <div style={{ marginLeft: 'auto' }}>
            <ToolBtn onClick={() => { setKeyInput(tmdbApiKey); setShowTmdb(!showTmdb) }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
              <span style={{ color: tmdbApiKey ? '#6ee7b7' : undefined }}>
                TMDB{tmdbApiKey ? ' ✓' : ''}
              </span>
            </ToolBtn>
          </div>
        </div>
      </div>

      {/* TMDB settings row — inline, not a dropdown */}
      {showTmdb && (
        <div
          style={{
            background: '#0a0a1a',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div
            style={{
              maxWidth: 1280,
              margin: '0 auto',
              padding: '12px 32px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap' }}>
              Clé API TMDB
            </span>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveKey()}
              placeholder="Collez votre clé ici…"
              style={{
                flex: '1 1 200px',
                maxWidth: 360,
                height: 34,
                padding: '0 12px',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.05)',
                color: '#fff',
                fontSize: 13,
                outline: 'none',
              }}
            />
            <button
              onClick={handleSaveKey}
              style={{
                height: 34,
                padding: '0 16px',
                borderRadius: 8,
                border: 'none',
                background: 'rgba(99,102,241,0.7)',
                color: '#fff',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Enregistrer
            </button>
            {tmdbApiKey && (
              <button
                onClick={() => { setTmdbApiKey(''); setKeyInput(''); setShowTmdb(false) }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(248,113,113,0.7)',
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                Supprimer la clé
              </button>
            )}
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', marginLeft: 'auto' }}>
              Requis pour les films et séries · themoviedb.org
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
