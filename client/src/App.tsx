import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { KeyboardControls } from "@react-three/drei";
import "@fontsource/inter";
import { PongScene, Scoreboard } from "./components/PongGame";
import { SoundManager } from "./components/SoundManager";

enum Controls {
  leftUp = 'leftUp',
  leftDown = 'leftDown',
  rightUp = 'rightUp',
  rightDown = 'rightDown',
}

function App() {
  const [showCanvas, setShowCanvas] = useState(false);
  const [score, setScore] = useState({ left: 0, right: 0 });

  useEffect(() => {
    setShowCanvas(true);
  }, []);

  const keyMap = [
    { name: Controls.leftUp, keys: ['KeyW', 'w'] },
    { name: Controls.leftDown, keys: ['KeyS', 's'] },
    { name: Controls.rightUp, keys: ['ArrowUp'] },
    { name: Controls.rightDown, keys: ['ArrowDown'] },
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
              <PongScene onScoreUpdate={setScore} />
            </Suspense>
          </Canvas>
          <Scoreboard score={score} />
          <SoundManager />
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
            Left Player: W/S | Right Player: ↑/↓
          </div>
        </KeyboardControls>
      )}
    </div>
  );
}

export default App;
