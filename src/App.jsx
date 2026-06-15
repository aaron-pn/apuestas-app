import { useState } from 'react'
import { useGame } from './context/GameContext'
import SetupScreen from './components/SetupScreen'
import GameScreen from './components/GameScreen'
import SettingsModal from './components/SettingsModal'
import './App.css'

function App() {
  const { state } = useGame()
  const [showSettings, setShowSettings] = useState(false)

  return (
    <div className={`app ${state.settings.darkMode ? 'dark' : 'light'}`}>
      {state.screen === 'setup' && (
        <SetupScreen onSettings={() => setShowSettings(true)} />
      )}
      {state.screen === 'game' && <GameScreen />}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  )
}

export default App
