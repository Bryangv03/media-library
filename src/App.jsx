import { useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Toolbar from './components/Toolbar.jsx'
import Library from './components/Library.jsx'
import Stats from './components/Stats.jsx'
import Form from './components/Form.jsx'

export default function App() {
  const [view, setView] = useState('library')
  const [formOpen, setFormOpen] = useState(false)
  const [editEntry, setEditEntry] = useState(null)

  const handleEdit  = (entry) => { setEditEntry(entry); setFormOpen(true) }
  const handleAdd   = ()      => { setEditEntry(null);  setFormOpen(true) }
  const handleClose = ()      => { setFormOpen(false);  setEditEntry(null) }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: '#070710',
      }}
    >
      <Navbar view={view} setView={setView} onAdd={handleAdd} />
      <Toolbar />

      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          maxWidth: 1280,
          margin: '0 auto',
          padding: '40px 32px',
          boxSizing: 'border-box',
        }}
      >
        {view === 'library' && <Library onEdit={handleEdit} onAdd={handleAdd} />}
        {view === 'stats'   && <Stats />}
      </main>

      {formOpen && <Form entry={editEntry} onClose={handleClose} />}
    </div>
  )
}
