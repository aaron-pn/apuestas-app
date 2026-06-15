import { useGame } from '../context/GameContext'
import { X } from 'lucide-react'

export default function SettingsModal({ onClose }) {
  const { state, dispatch } = useGame()
  const { settings } = state

  const set = (key, value) =>
    dispatch({ type: 'UPDATE_SETTINGS', settings: { [key]: value } })

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal settings-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <p className="modal-title">Ajustes</p>
          <button className="icon-btn" onClick={onClose}><X size={18}/></button>
        </div>

        <div className="settings-row">
          <div>
            <p className="setting-label">Vidas por defecto</p>
            <p className="setting-sub">Para nuevos jugadores en el setup</p>
          </div>
          <div className="lives-control">
            <button className="lives-btn" onClick={() => set('defaultLives', Math.max(1, settings.defaultLives - 1))}>−</button>
            <span className="lives-val">{settings.defaultLives}</span>
            <button className="lives-btn" onClick={() => set('defaultLives', Math.min(10, settings.defaultLives + 1))}>+</button>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <p className="setting-label">Modo oscuro</p>
            <p className="setting-sub">Cambia el tema de la app</p>
          </div>
          <button
            className={`toggle ${settings.darkMode ? 'on' : ''}`}
            onClick={() => set('darkMode', !settings.darkMode)}
          >
            <span className="toggle-knob"/>
          </button>
        </div>

        <div className="settings-row danger-row">
          <div>
            <p className="setting-label">Borrar todos los datos</p>
            <p className="setting-sub">Resetea jugadores y partida guardada</p>
          </div>
          <button className="btn-danger sm" onClick={() => {
            if (confirm('¿Borrar todo? Esta acción no se puede deshacer.')) {
              localStorage.removeItem('apuestas_v2')
              window.location.reload()
            }
          }}>Borrar</button>
        </div>
      </div>
    </div>
  )
}
