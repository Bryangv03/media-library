export default function Modal({ title, message, confirmLabel, confirmClass, onConfirm, onCancel }) {
  const isDanger = confirmClass === 'danger'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(5,5,18,0.8)', backdropFilter: 'blur(8px)' }}
        onClick={onCancel}
      />
      <div
        className="relative rounded-2xl shadow-2xl p-6 max-w-sm w-full modal-enter"
        style={{
          background: '#0f0f23',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 40px 80px rgba(0,0,0,0.6)',
        }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-4"
          style={{
            background: isDanger ? 'rgba(220,38,38,0.15)' : 'rgba(99,102,241,0.15)',
            border: isDanger ? '1px solid rgba(220,38,38,0.25)' : '1px solid rgba(99,102,241,0.25)',
          }}
        >
          {isDanger ? '🗑' : '✦'}
        </div>

        <h3 className="text-base font-semibold mb-2" style={{ color: '#f1f0ff' }}>
          {title}
        </h3>
        <p className="text-sm leading-relaxed mb-6" style={{ color: 'rgba(255,255,255,0.45)' }}>
          {message}
        </p>

        <div className="flex gap-2.5">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 text-sm font-medium rounded-xl transition"
            style={{
              background: 'rgba(255,255,255,0.05)',
              color: 'rgba(255,255,255,0.55)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 text-sm font-semibold rounded-xl text-white transition"
            style={{
              background: isDanger
                ? 'linear-gradient(135deg, rgba(220,38,38,0.8), rgba(185,28,28,0.8))'
                : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              boxShadow: isDanger
                ? '0 4px 16px rgba(220,38,38,0.25)'
                : '0 4px 16px rgba(99,102,241,0.3)',
            }}
          >
            {confirmLabel || 'Confirmer'}
          </button>
        </div>
      </div>
    </div>
  )
}
