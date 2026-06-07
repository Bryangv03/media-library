import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const MediaContext = createContext()

const STORAGE_KEY = 'mediaLibrary_v1'
const TMDB_KEY_STORAGE = 'mediaLibrary_tmdbKey'

export function MediaProvider({ children }) {
  const [entries, setEntries] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  const [tmdbApiKey, setTmdbApiKeyState] = useState(
    () => localStorage.getItem(TMDB_KEY_STORAGE) || ''
  )

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  }, [entries])

  const setTmdbApiKey = (key) => {
    setTmdbApiKeyState(key)
    localStorage.setItem(TMDB_KEY_STORAGE, key)
  }

  const addEntry = useCallback((entry) => {
    const newEntry = {
      ...entry,
      id: crypto.randomUUID(),
      dateAdded: new Date().toISOString(),
      dateUpdated: new Date().toISOString(),
    }
    setEntries((prev) => [newEntry, ...prev])
    return newEntry
  }, [])

  const updateEntry = useCallback((id, updates) => {
    setEntries((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, ...updates, dateUpdated: new Date().toISOString() } : e
      )
    )
  }, [])

  const deleteEntry = useCallback((id) => {
    setEntries((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const toggleFavorite = useCallback((id) => {
    setEntries((prev) =>
      prev.map((e) =>
        e.id === id
          ? { ...e, favorite: !e.favorite, dateUpdated: new Date().toISOString() }
          : e
      )
    )
  }, [])

  const exportLibrary = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mediatheque-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importLibrary = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result)
          if (!Array.isArray(data)) throw new Error('Format invalide')
          setEntries(data)
          resolve(data.length)
        } catch (err) {
          reject(err)
        }
      }
      reader.readAsText(file)
    })

  const getAllTags = useCallback(() => {
    const tagSet = new Set()
    entries.forEach((e) => e.tags?.forEach((t) => tagSet.add(t)))
    return Array.from(tagSet).sort()
  }, [entries])

  return (
    <MediaContext.Provider
      value={{
        entries,
        addEntry,
        updateEntry,
        deleteEntry,
        toggleFavorite,
        exportLibrary,
        importLibrary,
        getAllTags,
        tmdbApiKey,
        setTmdbApiKey,
      }}
    >
      {children}
    </MediaContext.Provider>
  )
}

export const useMedia = () => {
  const ctx = useContext(MediaContext)
  if (!ctx) throw new Error('useMedia must be used within MediaProvider')
  return ctx
}
