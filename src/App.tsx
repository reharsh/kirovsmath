import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Menu,
  GameLayout,
  RapidFire,
  GridPuzzle,
  Essentials,
  GameOverScreen,
  SeizureWarning,
  Settings,
  BackgroundAudio,
} from './components';
import { useGameStore } from './store/gameStore';
import { useTimer } from './hooks/useTimer';

function App() {
  const [showSeizureWarning, setShowSeizureWarning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [lastPlayedMode, setLastPlayedMode] = useState<'rapid' | 'grid' | 'essentials'>('rapid');
  
  const { currentMode, startGame, resetGame } = useGameStore();

  // Check if user has seen seizure warning
  useEffect(() => {
    try {
      const hasSeenWarning = localStorage.getItem('hasSeenSeizureWarning');
      if (!hasSeenWarning) {
        setShowSeizureWarning(true);
      }
    } catch (e) {
      console.warn('localStorage unavailable');
    }
  }, []);

  // Handle seizure warning acceptance
  const handleAcceptWarning = () => {
    try {
      localStorage.setItem('hasSeenSeizureWarning', 'true');
    } catch (e) {
      console.warn('localStorage unavailable');
    }
    setShowSeizureWarning(false);
  };

  // Use timer hook
  useTimer();

  const handleSelectMode = (mode: 'rapid' | 'grid' | 'essentials') => {
    setLastPlayedMode(mode);
    startGame(mode);
  };

  const handleReturnToMenu = () => {
    resetGame();
  };

  const handleRestartLevel = () => {
    startGame(lastPlayedMode);
  };

  const renderGameMode = () => {
    switch (currentMode) {
      case 'menu':
        return <Menu onSelectMode={handleSelectMode} onOpenSettings={() => setShowSettings(true)} />;
      
      case 'rapid':
        return (
          <GameLayout onReturnToMenu={handleReturnToMenu}>
            <RapidFire />
          </GameLayout>
        );
      
      case 'grid':
        return (
          <GameLayout onReturnToMenu={handleReturnToMenu}>
            <GridPuzzle />
          </GameLayout>
        );
      
      case 'essentials':
        return (
          <GameLayout onReturnToMenu={handleReturnToMenu}>
            <Essentials />
          </GameLayout>
        );
      
      case 'gameover':
        return <GameOverScreen onPlayAgain={handleReturnToMenu} onRestart={handleRestartLevel} />;
      
      default:
        return <Menu onSelectMode={handleSelectMode} onOpenSettings={() => setShowSettings(true)} />;
    }
  };

  return (
    <>
      {/* Background Audio */}
      <BackgroundAudio />

      <AnimatePresence mode="wait">
        {renderGameMode()}
      </AnimatePresence>

      {showSeizureWarning && (
        <SeizureWarning onAccept={handleAcceptWarning} />
      )}

      {showSettings && (
        <Settings onClose={() => setShowSettings(false)} />
      )}
    </>
  );
}

export default App;
