import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { KeyboardControls } from "@react-three/drei";
import "@fontsource/inter";
import { PongScene, Scoreboard } from "./components/PongGame";
import { SoundManager } from "./components/SoundManager";
import { MainMenu, PauseMenu, GameOver } from "./components/GameUI";
import { TouchControls } from "./components/TouchControls";
import { useGame } from "./lib/stores/useGame";

enum Controls {
  leftUp = 'leftUp',
  leftDown = 'leftDown',
  rightUp = 'rightUp',
  rightDown = 'rightDown',
  pause = 'pause',
}

function App() {
  const [showCanvas, setShowCanvas] = useState(false);
  const [score, setScore] = useState({ left: 0, right: 0 });
  const [winner, setWinner] = useState<'left' | 'right' | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const { phase, mode, pause, resume } = useGame();

  useEffect(() => {
    setShowCanvas(true);
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (phase === 'playing') {
          pause();
        } else if (phase === 'paused') {
          resume();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [phase, pause, resume]);

  const handleGameOver = (winningPlayer: 'left' | 'right') => {
    setWinner(winningPlayer);
  };

  useEffect(() => {
    if (phase === 'ready') {
      setScore({ left: 0, right: 0 });
      setWinner(null);
    }
  }, [phase]);

  const keyMap = [
    { name: Controls.leftUp, keys: ['KeyW', 'w'] },
    { name: Controls.leftDown, keys: ['KeyS', 's'] },
    { name: Controls.rightUp, keys: ['ArrowUp'] },
    { name: Controls.rightDown, keys: ['ArrowDown'] },
    { name: Controls.pause, keys: ['Escape', 'KeyP', 'p'] },
  ];

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {showCanvas && (
        <KeyboardControls map={keyMap}>
          <Canvas
            camera={{
              position: [0, 0, 12],
              fov: 50,
              near: 0.1,
              far: 1000
            }}
            gl={{
              antialias: true,
              powerPreference: "default"
            }}
          >
            <Suspense fallback={null}>
              <PongScene onScoreUpdate={setScore} onGameOver={handleGameOver} />
            </Suspense>
          </Canvas>
          
          {phase === 'menu' && <MainMenu />}
          {phase === 'paused' && <PauseMenu />}
          {phase === 'ended' && winner && <GameOver winner={winner} score={score} />}
          
          {(phase === 'playing' || phase === 'paused') && <Scoreboard score={score} />}
          
          <SoundManager />
          
          {isTouchDevice && <TouchControls />}
          
          {(phase === 'playing' || phase === 'paused') && !isTouchDevice && (
            <div style={{
              position: 'absolute',
              bottom: '20px',
              left: '50%',
              transform: 'translateX(-50%)',
              color: '#ffffff',
              fontSize: '14px',
              textShadow: '0 0 5px #000',
              fontFamily: 'Inter, sans-serif',
              textAlign: 'center',
              zIndex: 100,
              pointerEvents: 'none'
            }}>
              {mode === 'single' ? 'Controls: W/S or ↑/↓' : 'Left Player: W/S | Right Player: ↑/↓'}
            </div>
          )}
        </KeyboardControls>
      )}
    </div>
  );
}

export default App;
