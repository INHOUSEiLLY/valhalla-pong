import { useRef, useEffect, useState, forwardRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useAudio } from '@/lib/stores/useAudio';
import { useGame } from '@/lib/stores/useGame';
import { usePaddleControls } from '@/lib/stores/usePaddleControls';
import type { Difficulty } from '@/lib/stores/useGame';

enum Controls {
  leftUp = 'leftUp',
  leftDown = 'leftDown',
  rightUp = 'rightUp',
  rightDown = 'rightDown',
  pause = 'pause',
}

interface PaddleProps {
  position: [number, number, number];
  side: 'left' | 'right';
  isAI?: boolean;
  ballRef?: React.RefObject<THREE.Group>;
  difficulty?: Difficulty;
}

const Paddle = forwardRef<THREE.Mesh, PaddleProps>(({ position, side, isAI = false, ballRef, difficulty = 'medium' }, ref) => {
  const PADDLE_HEIGHT = 3;
  const PADDLE_WIDTH = 0.3;
  const PADDLE_DEPTH = 0.3;
  const MOVE_SPEED = 0.15;
  const BOUNDARY = 4.5;

  const { phase, mode } = useGame();
  const { left, right, setLeftUp, setLeftDown, setRightUp, setRightDown } = usePaddleControls();
  const initialPosition = useRef(position);
  
  const controls = side === 'left' ? left : right;
  const setUp = side === 'left' ? setLeftUp : setRightUp;
  const setDown = side === 'left' ? setLeftDown : setRightDown;

  useEffect(() => {
    if (phase === 'ready' && ref && typeof ref !== 'function' && ref.current) {
      ref.current.position.y = initialPosition.current[1];
    }
  }, [phase, ref]);

  useEffect(() => {
    if (isAI) return;
    
    let upKeys: string[];
    let downKeys: string[];
    
    if (mode === 'single' && side === 'left') {
      upKeys = ['w', 'W', 'KeyW', 'ArrowUp'];
      downKeys = ['s', 'S', 'KeyS', 'ArrowDown'];
    } else if (side === 'left') {
      upKeys = ['w', 'W', 'KeyW'];
      downKeys = ['s', 'S', 'KeyS'];
    } else {
      upKeys = ['ArrowUp'];
      downKeys = ['ArrowDown'];
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (upKeys.includes(e.key) || upKeys.includes(e.code)) {
        setUp(true);
      }
      if (downKeys.includes(e.key) || downKeys.includes(e.code)) {
        setDown(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (upKeys.includes(e.key) || upKeys.includes(e.code)) {
        setUp(false);
      }
      if (downKeys.includes(e.key) || downKeys.includes(e.code)) {
        setDown(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      setUp(false);
      setDown(false);
    };
  }, [side, isAI, mode, setUp, setDown]);

  useFrame(() => {
    if (!ref || typeof ref === 'function') return;
    if (!ref.current) return;
    if (phase !== 'playing') return;

    if (isAI && ballRef?.current) {
      const ballY = ballRef.current.position.y;
      const paddleY = ref.current.position.y;
      const diff = ballY - paddleY;
      
      const aiSpeed = difficulty === 'easy' ? 0.08 : difficulty === 'medium' ? 0.12 : 0.16;
      const reactionThreshold = difficulty === 'easy' ? 0.8 : difficulty === 'medium' ? 0.5 : 0.2;
      
      if (Math.abs(diff) > reactionThreshold) {
        if (diff > 0 && ref.current.position.y < BOUNDARY) {
          ref.current.position.y += aiSpeed;
        } else if (diff < 0 && ref.current.position.y > -BOUNDARY) {
          ref.current.position.y -= aiSpeed;
        }
      }
    } else if (!isAI) {
      if (controls.up && ref.current.position.y < BOUNDARY) {
        ref.current.position.y += MOVE_SPEED;
      }
      if (controls.down && ref.current.position.y > -BOUNDARY) {
        ref.current.position.y -= MOVE_SPEED;
      }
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

const Ball = forwardRef<THREE.Group, BallProps>(({ onScore, leftPaddleRef, rightPaddleRef, resetTrigger }, ref) => {
  const velocityRef = useRef({ x: 0.08, y: 0.05 });
  const isActiveRef = useRef(true);
  const { playHit } = useAudio();
  const { phase } = useGame();

  useEffect(() => {
    if (ref && typeof ref !== 'function' && ref.current) {
      isActiveRef.current = false;
      ref.current.position.set(0, 0, 0);
      const direction = Math.random() > 0.5 ? 1 : -1;
      velocityRef.current = {
        x: 0.08 * direction,
        y: (Math.random() - 0.5) * 0.1
      };
      setTimeout(() => {
        isActiveRef.current = true;
      }, 500);
    }
  }, [resetTrigger, ref]);

  useFrame(() => {
    if (!ref || typeof ref === 'function' || !ref.current || !isActiveRef.current || phase !== 'playing') return;

    const BALL_RADIUS = 0.25;
    const PADDLE_HALF_HEIGHT = 1.5;
    const PADDLE_HALF_WIDTH = 0.15;

    const prevX = ref.current.position.x;
    const prevY = ref.current.position.y;

    ref.current.position.x += velocityRef.current.x;
    ref.current.position.y += velocityRef.current.y;

    if (ref.current.position.y > 5.5 || ref.current.position.y < -5.5) {
      velocityRef.current.y *= -1;
      ref.current.position.y = ref.current.position.y > 0 ? 5.5 : -5.5;
      playHit();
    }

    if (leftPaddleRef.current && velocityRef.current.x < 0) {
      const paddleX = leftPaddleRef.current.position.x;
      const paddleY = leftPaddleRef.current.position.y;
      const ballX = ref.current.position.x;
      const ballY = ref.current.position.y;
      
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
        ref.current.position.x = paddleRight + BALL_RADIUS;
        playHit();
      }
    }

    if (rightPaddleRef.current && velocityRef.current.x > 0) {
      const paddleX = rightPaddleRef.current.position.x;
      const paddleY = rightPaddleRef.current.position.y;
      const ballX = ref.current.position.x;
      const ballY = ref.current.position.y;
      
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
        ref.current.position.x = paddleLeft - BALL_RADIUS;
        playHit();
      }
    }

    if (ref.current.position.x < -8) {
      isActiveRef.current = false;
      onScore('right');
    }
    if (ref.current.position.x > 8) {
      isActiveRef.current = false;
      onScore('left');
    }
  });

  return (
    <group ref={ref} position={[0, 0, 0]}>
      <mesh>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffff00" emissiveIntensity={1.2} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshBasicMaterial color="#ffff00" transparent opacity={0.15} />
      </mesh>
    </group>
  );
});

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
  onGameOver: (winner: 'left' | 'right') => void;
}

export function PongScene({ onScoreUpdate, onGameOver }: PongSceneProps) {
  const [score, setScore] = useState({ left: 0, right: 0 });
  const [resetTrigger, setResetTrigger] = useState(0);
  const leftPaddleRef = useRef<THREE.Mesh>(null);
  const rightPaddleRef = useRef<THREE.Mesh>(null);
  const ballRef = useRef<THREE.Group>(null);
  const { playSuccess } = useAudio();
  const { mode, difficulty, phase, restart: gameRestart } = useGame();
  const { reset: resetControls } = usePaddleControls();

  const WIN_SCORE = 10;

  useEffect(() => {
    if (phase === 'ready') {
      setScore({ left: 0, right: 0 });
      onScoreUpdate({ left: 0, right: 0 });
      setResetTrigger(prev => prev + 1);
      resetControls();
    }
  }, [phase, onScoreUpdate, resetControls]);

  useEffect(() => {
    console.log('Pong controls initialized:', mode === 'single' ? 'Single player mode' : 'Two player mode');
  }, [mode]);

  const handleScore = (player: 'left' | 'right') => {
    const newScore = {
      ...score,
      [player]: score[player] + 1
    };
    setScore(newScore);
    onScoreUpdate(newScore);
    playSuccess();
    
    if (newScore[player] >= WIN_SCORE) {
      onGameOver(player);
      setTimeout(() => {
        useGame.getState().end();
      }, 100);
    } else {
      setResetTrigger(prev => prev + 1);
    }
    
    console.log(`${player} player scored! Score: ${newScore.left} - ${newScore.right}`);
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
        isAI={false}
      />
      
      <Paddle 
        ref={rightPaddleRef}
        position={[7, 0, 0]} 
        side="right"
        isAI={mode === 'single'}
        ballRef={ballRef}
        difficulty={difficulty}
      />
      
      <Ball 
        ref={ballRef}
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
      top: 'clamp(15px, 3vh, 20px)',
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      gap: 'clamp(40px, 8vw, 60px)',
      fontSize: 'clamp(32px, 8vw, 48px)',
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
