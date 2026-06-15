import { createContext, useContext, useReducer, useEffect } from 'react'

const GameContext = createContext(null)

const DEFAULT_SETTINGS = {
  defaultLives: 5,
  darkMode: true,
}

function gameReducer(state, action) {
  switch (action.type) {

    case 'SET_SCREEN':
      return { ...state, screen: action.screen }

    case 'ADD_PLAYER': {
      const player = {
        id: Date.now().toString(),
        name: action.name.trim(),
        lives: state.settings.defaultLives,
        maxLives: state.settings.defaultLives,
      }
      return { ...state, setupPlayers: [...state.setupPlayers, player] }
    }

    case 'REMOVE_SETUP_PLAYER':
      return { ...state, setupPlayers: state.setupPlayers.filter(p => p.id !== action.id) }

    case 'RENAME_SETUP_PLAYER':
      return {
        ...state,
        setupPlayers: state.setupPlayers.map(p =>
          p.id === action.id ? { ...p, name: action.name } : p
        ),
      }

    case 'SET_SETUP_PLAYER_LIVES':
      return {
        ...state,
        setupPlayers: state.setupPlayers.map(p =>
          p.id === action.id ? { ...p, lives: action.lives, maxLives: action.lives } : p
        ),
      }

    case 'REORDER_PLAYERS': {
      const players = [...state.setupPlayers]
      const [moved] = players.splice(action.from, 1)
      players.splice(action.to, 0, moved)
      return { ...state, setupPlayers: players }
    }

    case 'START_GAME':
      return {
        ...state,
        screen: 'game',
        players: state.setupPlayers.map(p => ({ ...p })),
        history: [],
        winner: null,
      }

    case 'LOSE_LIFE': {
      const players = state.players.map(p =>
        p.id === action.id ? { ...p, lives: Math.max(0, p.lives - 1) } : p
      )
      const lost = state.players.find(p => p.id === action.id)
      const entry = { type: 'lose', player: lost.name, timestamp: Date.now() }
      const alive = players.filter(p => p.lives > 0)
      const winner = alive.length === 1 ? alive[0] : null
      return { ...state, players, history: [entry, ...state.history], winner }
    }

    case 'GAIN_LIFE': {
      const players = state.players.map(p =>
        p.id === action.id ? { ...p, lives: Math.min(p.maxLives, p.lives + 1) } : p
      )
      const gained = state.players.find(p => p.id === action.id)
      const entry = { type: 'gain', player: gained.name, timestamp: Date.now() }
      return { ...state, players, history: [entry, ...state.history] }
    }

    case 'UNDO': {
      if (!state.history.length) return state
      const [last, ...rest] = state.history
      const players = state.players.map(p => {
        if (p.name !== last.player) return p
        if (last.type === 'lose') return { ...p, lives: Math.min(p.maxLives, p.lives + 1) }
        if (last.type === 'gain') return { ...p, lives: Math.max(0, p.lives - 1) }
        return p
      })
      return { ...state, players, history: rest, winner: null }
    }

    case 'RESET_GAME':
      return {
        ...state,
        players: state.players.map(p => ({ ...p, lives: p.maxLives })),
        history: [],
        winner: null,
      }

    case 'BACK_TO_SETUP':
      return { ...state, screen: 'setup', players: [], history: [], winner: null }

    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.settings } }

    case 'LOAD':
      return action.state

    default:
      return state
  }
}

const initialState = {
  screen: 'setup',
  setupPlayers: [],
  players: [],
  history: [],
  winner: null,
  settings: DEFAULT_SETTINGS,
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState, (init) => {
    try {
      const saved = JSON.parse(localStorage.getItem('apuestas_v2'))
      return saved || init
    } catch {
      return init
    }
  })

  useEffect(() => {
    localStorage.setItem('apuestas_v2', JSON.stringify(state))
  }, [state])

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  return useContext(GameContext)
}
