const TMDB_BASE = 'https://api.themoviedb.org/3'
const TMDB_IMG  = 'https://image.tmdb.org/t/p/w185'
const JIKAN     = 'https://api.jikan.moe/v4'

function tmdbHeaders() {
  return {
    'Authorization': `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`,
    'Content-Type': 'application/json',
  }
}

/* ── searchMedia ──────────────────────────────────────────────
   Searches Jikan (anime + manga/manhwa) and TMDB (films + séries)
   in parallel. No API keys needed for Jikan.
   Each result: { id, title, cover, type, totalChapters, totalEpisodes, source }
──────────────────────────────────────────────────────────────── */
export async function searchMedia(query) {
  console.log('TMDB TOKEN value:', import.meta.env.VITE_TMDB_TOKEN?.substring(0, 20))
  if (!query.trim()) return []

  const q = encodeURIComponent(query)

  const tasks = [
    /* Jikan — Anime */
    fetch(`${JIKAN}/anime?q=${q}&limit=5`)
      .then(r => r.ok ? r.json() : { data: [] })
      .then(data =>
        (data.data || []).map(item => ({
          id:            `jikan-anime-${item.mal_id}`,
          title:         item.title,
          cover:         item.images?.jpg?.image_url || null,
          type:          'Anime',
          totalChapters: null,
          totalEpisodes: item.episodes || null,
          source:        'Jikan',
        }))
      )
      .catch(() => []),

    /* Jikan — Manga / Manhwa */
    fetch(`${JIKAN}/manga?q=${q}&limit=5`)
      .then(r => r.ok ? r.json() : { data: [] })
      .then(data =>
        (data.data || []).map(item => ({
          id:            `jikan-manga-${item.mal_id}`,
          title:         item.title,
          cover:         item.images?.jpg?.image_url || null,
          type:          item.type === 'Manhwa' ? 'Manhwa' : 'Manga',
          totalChapters: item.chapters || null,
          totalEpisodes: null,
          source:        'Jikan',
        }))
      )
      .catch(() => []),

    /* TMDB — Films */
    (async () => {
      try {
        const response = await fetch(`${TMDB_BASE}/search/movie?query=${q}&language=fr-FR`, {
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`,
            'Content-Type': 'application/json',
          },
        })
        const data = response.ok ? await response.json() : { results: [] }
        return (data.results || []).slice(0, 5).map(item => ({
          id:            `tmdb-movie-${item.id}`,
          title:         item.title,
          cover:         item.poster_path ? `${TMDB_IMG}${item.poster_path}` : null,
          type:          'Film',
          totalChapters: null,
          totalEpisodes: null,
          source:        'TMDB',
        }))
      } catch {
        return []
      }
    })(),

    /* TMDB — Séries */
    (async () => {
      try {
        const response = await fetch(`${TMDB_BASE}/search/tv?query=${q}&language=fr-FR`, {
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`,
            'Content-Type': 'application/json',
          },
        })
        const data = response.ok ? await response.json() : { results: [] }
        return (data.results || []).slice(0, 5).map(item => ({
          id:            `tmdb-tv-${item.id}`,
          title:         item.name,
          cover:         item.poster_path ? `${TMDB_IMG}${item.poster_path}` : null,
          type:          'Série',
          totalChapters: null,
          totalEpisodes: null,
          source:        'TMDB',
        }))
      } catch {
        return []
      }
    })(),
  ]

  const groups = await Promise.all(tasks)
  return groups.flat().filter(r => r.title)
}

/* ── fetchCover (legacy single-result helper) ──────────────── */
export async function fetchCover(title, type) {
  if (!title) return null
  try {
    if (type === 'Manga' || type === 'Manhwa') {
      const r    = await fetch(`${JIKAN}/manga?q=${encodeURIComponent(title)}&limit=1`)
      const data = await r.json()
      return data.data?.[0]?.images?.jpg?.large_image_url || null
    }
    if (type === 'Anime') {
      const r    = await fetch(`${JIKAN}/anime?q=${encodeURIComponent(title)}&limit=1`)
      const data = await r.json()
      return data.data?.[0]?.images?.jpg?.large_image_url || null
    }
    if (type === 'Film') {
      const response = await fetch(`${TMDB_BASE}/search/movie?query=${encodeURIComponent(title)}&language=fr-FR`, {
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`,
          'Content-Type': 'application/json',
        },
      })
      const data = await response.json()
      const path = data.results?.[0]?.poster_path
      return path ? `https://image.tmdb.org/t/p/w500${path}` : null
    }
    if (type === 'Série') {
      const response = await fetch(`${TMDB_BASE}/search/tv?query=${encodeURIComponent(title)}&language=fr-FR`, {
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`,
          'Content-Type': 'application/json',
        },
      })
      const data = await response.json()
      const path = data.results?.[0]?.poster_path
      return path ? `https://image.tmdb.org/t/p/w500${path}` : null
    }
  } catch {
    return null
  }
  return null
}
