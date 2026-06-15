import { useState } from 'react'
import { useGame } from '../context/GameContext'
import { Undo2, RotateCcw, ArrowLeft, Clock } from 'lucide-react'

function HeartRow({ lives, maxLives }) {
  return (
    <div className="hearts-row">
      {Array.from({ length: maxLives }, (_, i) => (
        <span key={i} className={`heart ${i < lives ? 'active' : 'lost'}`}>♥</span>
      ))}
    </div>
  )
}

export default function GameScreen() {
  const { state, dispatch } = useGame()
  const [showHistory, setShowHistory] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmBack, setConfirmBack] = useState(false)

  const alive = state.players.filter(p => p.lives > 0)
  const dead  = state.players.filter(p => p.lives === 0)

  const formatTime = (ts) => {
    const d = new Date(ts)
    return d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }

  if (state.winner) {
    return (
      <div className="screen winner-screen">
        <div className="winner-content">
          <p className="winner-eyebrow">GANADOR</p>
          <h1 className="winner-name">{state.winner.name.toUpperCase()}</h1>
          <div className="winner-hearts">
            <HeartRow lives={state.winner.lives} maxLives={state.winner.maxLives} />
          </div>
          <p className="winner-sub">Le quedaron {state.winner.lives} vida{state.winner.lives !== 1 ? 's' : ''}</p>
          <div className="winner-actions">
            <button className="btn-secondary" onClick={() => dispatch({ type: 'RESET_GAME' })}>
              ↺ Revancha
            </button>
            <button className="btn-secondary" onClick={() => dispatch({ type: 'BACK_TO_SETUP' })}>
              ← Volver al setup
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="screen game-screen">
      <div className="game-topbar">
        <button className="icon-btn" onClick={() => setConfirmBack(true)} title="Volver al setup">
          <ArrowLeft size={18} />
        </button>
        <span className="topbar-title">Apuestas · {alive.length} en juego</span>
        <div className="topbar-actions">
          <button className="icon-btn" onClick={() => setShowHistory(h => !h)} title="Historial">
            <Clock size={18} />
          </button>
          <button className="icon-btn" onClick={() => setConfirmReset(true)} title="Reiniciar">
            <RotateCcw size={18} />
          </button>
          <button
            className="icon-btn"
            onClick={() => dispatch({ type: 'UNDO' })}
            disabled={!state.history.length}
            title="Deshacer"
          >
            <Undo2 size={18} />
          </button>
        </div>
      </div>

      {showHistory && (
        <div className="history-panel">
          <p className="history-title">Historial</p>
          {state.history.length === 0 && <p className="history-empty">Sin acciones aún</p>}
          {state.history.map((h, i) => (
            <div key={i} className={`history-entry ${h.type}`}>
              <span>{h.type === 'lose' ? '−♥' : '+♥'} <strong>{h.player}</strong></span>
              <span className="history-time">{formatTime(h.timestamp)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="players-grid">
        {alive.map(player => (
          <div key={player.id} className="player-card">
            <p className="player-card-name">{player.name}</p>
            <HeartRow lives={player.lives} maxLives={player.maxLives} />
            <p className="player-lives-label">{player.lives} / {player.maxLives}</p>
            <div className="card-actions">
              <button
                className="btn-lose"
                onClick={() => dispatch({ type: 'LOSE_LIFE', id: player.id })}
              >
                − Vida
              </button>
              <button
                className="btn-gain"
                onClick={() => dispatch({ type: 'GAIN_LIFE', id: player.id })}
                disabled={player.lives >= player.maxLives}
              >
                + Vida
              </button>
            </div>
          </div>
        ))}
      </div>

      {dead.length > 0 && (
        <div className="eliminated-section">
          <p className="eliminated-label">Eliminados</p>
          <div className="eliminated-list">
            {dead.map(p => (
              <div key={p.id} className="eliminated-chip">{p.name}</div>
            ))}
          </div>
        </div>
      )}

      {confirmReset && (
        <div className="modal-overlay">
          <div className="modal">
            <p>¿Reiniciar la partida?<br/><span className="modal-sub">Todos vuelven a sus vidas iniciales.</span></p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setConfirmReset(false)}>Cancelar</button>
              <button className="btn-danger" onClick={() => { dispatch({ type: 'RESET_GAME' }); setConfirmReset(false) }}>Reiniciar</button>
            </div>
          </div>
        </div>
      )}

      {confirmBack && (
        <div className="modal-overlay">
          <div className="modal">
            <p>¿Volver al setup?<br/><span className="modal-sub">Se perderá la partida actual.</span></p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setConfirmBack(false)}>Cancelar</button>
              <button className="btn-danger" onClick={() => { dispatch({ type: 'BACK_TO_SETUP' }); setConfirmBack(false) }}>Volver</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
