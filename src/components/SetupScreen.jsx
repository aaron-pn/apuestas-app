import { useState, useRef } from 'react'
import { useGame } from '../context/GameContext'
import { Plus, Trash2, GripVertical, ChevronUp, ChevronDown, Settings } from 'lucide-react'

export default function SetupScreen({ onSettings }) {
  const { state, dispatch } = useGame()
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const add = () => {
    const name = input.trim()
    if (!name) { setError('Escribí un nombre'); return }
    if (state.setupPlayers.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      setError('Ese nombre ya existe')
      return
    }
    dispatch({ type: 'ADD_PLAYER', name })
    setInput('')
    setError('')
    inputRef.current?.focus()
  }

  const move = (idx, dir) => {
    const to = idx + dir
    if (to < 0 || to >= state.setupPlayers.length) return
    dispatch({ type: 'REORDER_PLAYERS', from: idx, to })
  }

  const canStart = state.setupPlayers.length >= 2

  return (
    <div className="screen setup-screen">
      <div className="setup-header">
        <div>
          <h1 className="display-title">APUESTAS</h1>
          <p className="subtitle">Configurá la partida</p>
        </div>
        <button className="icon-btn" onClick={onSettings} title="Ajustes">
          <Settings size={20} />
        </button>
      </div>

      <div className="add-player-row">
        <input
          ref={inputRef}
          className="text-input"
          placeholder="Nombre del jugador..."
          value={input}
          onChange={e => { setInput(e.target.value); setError('') }}
          onKeyDown={e => e.key === 'Enter' && add()}
          maxLength={20}
        />
        <button className="btn-primary icon-only" onClick={add}>
          <Plus size={20} />
        </button>
      </div>
      {error && <p className="error-msg">{error}</p>}

      {state.setupPlayers.length === 0 && (
        <div className="empty-state">
          <span>♥ ♥ ♥</span>
          <p>Agregá al menos 2 jugadores para empezar</p>
        </div>
      )}

      <ul className="player-setup-list">
        {state.setupPlayers.map((player, idx) => (
          <li key={player.id} className="player-setup-item">
            <div className="drag-handle">
              <GripVertical size={16} />
            </div>
            <span className="setup-name">{player.name}</span>

            <div className="lives-control">
              <button
                className="lives-btn"
                onClick={() => dispatch({ type: 'SET_SETUP_PLAYER_LIVES', id: player.id, lives: Math.max(1, player.lives - 1) })}
              >−</button>
              <span className="lives-val">{player.lives}♥</span>
              <button
                className="lives-btn"
                onClick={() => dispatch({ type: 'SET_SETUP_PLAYER_LIVES', id: player.id, lives: Math.min(10, player.lives + 1) })}
              >+</button>
            </div>

            <div className="order-btns">
              <button className="icon-btn-sm" onClick={() => move(idx, -1)} disabled={idx === 0}><ChevronUp size={14}/></button>
              <button className="icon-btn-sm" onClick={() => move(idx, 1)} disabled={idx === state.setupPlayers.length - 1}><ChevronDown size={14}/></button>
            </div>

            <button
              className="icon-btn-sm danger"
              onClick={() => dispatch({ type: 'REMOVE_SETUP_PLAYER', id: player.id })}
            >
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>

      {state.setupPlayers.length > 0 && (
        <p className="player-count">{state.setupPlayers.length} jugador{state.setupPlayers.length !== 1 ? 'es' : ''}</p>
      )}

      <button
        className="btn-start"
        disabled={!canStart}
        onClick={() => dispatch({ type: 'START_GAME' })}
      >
        {canStart ? '▶ Iniciar partida' : 'Faltan jugadores (mín. 2)'}
      </button>
    </div>
  )
}
