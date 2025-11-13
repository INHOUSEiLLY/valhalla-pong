import { useRef, useEffect, useState, forwardRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useKeyboardControls } from '@react-three/drei';
import { useAudio } from '@/lib/stores/useAudio';

enum Controls {
  leftUp = 'leftUp',
  leftDown = 'leftDown',
  rightUp = 'rightUp',
  rightDown = 'rightDown',
}

interface PaddleProps {
  position: [number, number, number];
  side: 'left' | 'right';
}

const Paddle = forwardRef<THREE.Mesh, PaddleProps>(({ position, side }, ref) => {
  const PADDLE_HEIGHT = 3;
  const PADDLE_WIDTH = 0.3;
  const PADDLE_DEPTH = 0.3;
  const MOVE_SPEED = 0.15;
  const BOUNDARY = 4.5;

  const [subscribe, getControls] = useKeyboardControls<Controls>();
  const controlsRef = useRef({ up: false, down: false });

  useEffect(() => {
    const upKey = side === 'left' ? 'leftUp' : 'rightUp';
    const downKey = side === 'left' ? 'leftDown' : 'rightDown';

    const unsubscribeUp = subscribe(
      (state) => state[upKey as keyof typeof state],
      (pressed) => { controlsRef.current.up = pressed; }
    );
    
    const unsubscribeDown = subscribe(
      (state) => state[downKey as keyof typeof state],
      (pressed) => { controlsRef.current.down = pressed; }
    );

    return () => {
      unsubscribeUp();
      unsubscribeDown();
    };
  }, [subscribe, side]);

  useFrame(() => {
    if (!ref || typeof ref === 'function') return;
    if (!ref.current) return;

    if (controlsRef.current.up && ref.current.position.y < BOUNDARY) {
      ref.current.position.y += MOVE_SPEED;
    }
    if (controlsRef.current.down && ref.current.position.y > -BOUNDARY) {
      ref.current.position.y -= MOVE_SPEED;
    }
  });

  return (
    <mesh ref={ref} position={position} castShadow>
      <boxGeometry args={[PADDLE_WIDTH, PADDLE_HEIGHT, PADDLE_DEPTH]} />
      <meshStandardMaterial color="#ffaa00" emissive="#ff6600" emissiveIntensity={0.5} />
    </mesh>
  );
});

interface BallProps {
  onScore: (player: 'left' | 'right') => void;
  leftPaddleRef: React.RefObject<THREE.Mesh>;
  rightPaddleRef: React.RefObject<THREE.Mesh>;
  resetTrigger: number;
}

function Ball({ onScore, leftPaddleRef, rightPaddleRef, resetTrigger }: BallProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const velocityRef = useRef({ x: 0.08, y: 0.05 });
  const isActiveRef = useRef(true);
  const { playHit } = useAudio();

  useEffect(() => {
    if (meshRef.current) {
      isActiveRef.current = false;
      meshRef.current.position.set(0, 0, 0);
      const direction = Math.random() > 0.5 ? 1 : -1;
      velocityRef.current = {
        x: 0.08 * direction,
        y: (Math.random() - 0.5) * 0.1
      };
      setTimeout(() => {
        isActiveRef.current = true;
      }, 500);
    }
  }, [resetTrigger]);

  useFrame(() => {
    if (!meshRef.current || !isActiveRef.current) return;

    const BALL_RADIUS = 0.25;
    const PADDLE_HALF_HEIGHT = 1.5;
    const PADDLE_HALF_WIDTH = 0.15;

    const prevX = meshRef.current.position.x;
    const prevY = meshRef.current.position.y;

    meshRef.current.position.x += velocityRef.current.x;
    meshRef.current.position.y += velocityRef.current.y;

    if (meshRef.current.position.y > 5.5 || meshRef.current.position.y < -5.5) {
      velocityRef.current.y *= -1;
      meshRef.current.position.y = meshRef.current.position.y > 0 ? 5.5 : -5.5;
      playHit();
    }

    if (leftPaddleRef.current && velocityRef.current.x < 0) {
      const paddleX = leftPaddleRef.current.position.x;
      const paddleY = leftPaddleRef.current.position.y;
      const ballX = meshRef.current.position.x;
      const ballY = meshRef.current.position.y;
      
      const paddleLeft = paddleX - PADDLE_HALF_WIDTH;
      const paddleRight = paddleX + PADDLE_HALF_WIDTH;
      const paddleTop = paddleY + PADDLE_HALF_HEIGHT;
      const paddleBottom = paddleY - PADDLE_HALF_HEIGHT;
      
      if (ballX - BALL_RADIUS <= paddleRight && 
          prevX - BALL_RADIUS > paddleRight &&
          ballY + BALL_RADIUS >= paddleBottom && 
          ballY - BALL_RADIUS <= paddleTop) {
        velocityRef.current.x *= -1.05;
        velocityRef.current.y += (ballY - paddleY) * 0.05;
        meshRef.current.position.x = paddleRight + BALL_RADIUS;
        playHit();
      }
    }

    if (rightPaddleRef.current && velocityRef.current.x > 0) {
      const paddleX = rightPaddleRef.current.position.x;
      const paddleY = rightPaddleRef.current.position.y;
      const ballX = meshRef.current.position.x;
      const ballY = meshRef.current.position.y;
      
      const paddleLeft = paddleX - PADDLE_HALF_WIDTH;
      const paddleRight = paddleX + PADDLE_HALF_WIDTH;
      const paddleTop = paddleY + PADDLE_HALF_HEIGHT;
      const paddleBottom = paddleY - PADDLE_HALF_HEIGHT;
      
      if (ballX + BALL_RADIUS >= paddleLeft && 
          prevX + BALL_RADIUS < paddleLeft &&
          ballY + BALL_RADIUS >= paddleBottom && 
          ballY - BALL_RADIUS <= paddleTop) {
        velocityRef.current.x *= -1.05;
        velocityRef.current.y += (ballY - paddleY) * 0.05;
        meshRef.current.position.x = paddleLeft - BALL_RADIUS;
        playHit();
      }
    }

    if (meshRef.current.position.x < -8) {
      isActiveRef.current = false;
      onScore('right');
    }
    if (meshRef.current.position.x > 8) {
      isActiveRef.current = false;
      onScore('left');
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <sphereGeometry args={[0.25, 16, 16]} />
      <meshStandardMaterial color="#ffffff" emissive="#ffff00" emissiveIntensity={0.8} />
    </mesh>
  );
}

function Background() {
  const { viewport } = useThree();
  const texture = new THREE.TextureLoader().load('/valhalla-bg.png');
  
  return (
    <mesh position={[0, 0, -5]}>
      <planeGeometry args={[viewport.width * 1.5, viewport.height * 1.5]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  );
}

function GameBoundary() {
  return (
    <>
      <mesh position={[0, 6, 0]}>
        <boxGeometry args={[20, 0.2, 0.2]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.3} />
      </mesh>
      <mesh position={[0, -6, 0]}>
        <boxGeometry args={[20, 0.2, 0.2]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.3} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.1, 12, 0.1]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.2} />
      </mesh>
    </>
  );
}

interface PongSceneProps {
  onScoreUpdate: (score: { left: number; right: number }) => void;
}

export function PongScene({ onScoreUpdate }: PongSceneProps) {
  const [score, setScore] = useState({ left: 0, right: 0 });
  const [resetTrigger, setResetTrigger] = useState(0);
  const leftPaddleRef = useRef<THREE.Mesh>(null);
  const rightPaddleRef = useRef<THREE.Mesh>(null);
  const { playSuccess } = useAudio();

  useEffect(() => {
    console.log('Pong controls initialized: Left paddle (W/S), Right paddle (Arrow Up/Down)');
  }, []);

  const handleScore = (player: 'left' | 'right') => {
    const newScore = {
      ...score,
      [player]: score[player] + 1
    };
    setScore(newScore);
    onScoreUpdate(newScore);
    playSuccess();
    setResetTrigger(prev => prev + 1);
    console.log(`${player} player scored!`);
  };

  return (
    <>
      <Background />
      
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      
      <GameBoundary />
      
      <Paddle 
        ref={leftPaddleRef}
        position={[-7, 0, 0]} 
        side="left"
      />
      
      <Paddle 
        ref={rightPaddleRef}
        position={[7, 0, 0]} 
        side="right"
      />
      
      <Ball 
        onScore={handleScore}
        leftPaddleRef={leftPaddleRef}
        rightPaddleRef={rightPaddleRef}
        resetTrigger={resetTrigger}
      />
    </>
  );
}

export function Scoreboard({ score }: { score: { left: number; right: number } }) {
  return (
    <div style={{
      position: 'absolute',
      top: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      gap: '60px',
      fontSize: '48px',
      fontWeight: 'bold',
      color: '#ffffff',
      textShadow: '0 0 10px #ff6600, 0 0 20px #ff6600, 0 0 30px #ff6600',
      fontFamily: 'Inter, sans-serif',
      zIndex: 100,
      pointerEvents: 'none'
    }}>
      <div>{score.left}</div>
      <div>-</div>
      <div>{score.right}</div>
    </div>
  );
}
