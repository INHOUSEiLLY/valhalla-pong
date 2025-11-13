import { useGame } from '@/lib/stores/useGame';
import type { GameMode, Difficulty } from '@/lib/stores/useGame';

export function MainMenu() {
  const { setMode, setDifficulty, start, restart, mode, difficulty } = useGame();

  const handleModeSelect = (selectedMode: GameMode) => {
    setMode(selectedMode);
  };

  const handleDifficultySelect = (selectedDifficulty: Difficulty) => {
    setDifficulty(selectedDifficulty);
  };

  const handleStart = () => {
    restart();
    setTimeout(() => {
      start();
    }, 50);
  };

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(0, 0, 0, 0.85)',
      zIndex: 200,
      fontFamily: 'Inter, sans-serif'
    }}>
      <h1 style={{
        fontSize: '64px',
        fontWeight: 'bold',
        color: '#ffffff',
        textShadow: '0 0 20px #ff6600, 0 0 40px #ff6600',
        marginBottom: '40px'
      }}>
        VALHALLA PONG
      </h1>

      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '24px', color: '#ffffff', marginBottom: '15px', textAlign: 'center' }}>
          Game Mode
        </h2>
        <div style={{ display: 'flex', gap: '15px' }}>
          <button
            onClick={() => handleModeSelect('single')}
            style={{
              padding: '15px 30px',
              fontSize: '18px',
              fontWeight: 'bold',
              background: mode === 'single' ? '#ff6600' : '#333',
              color: '#ffffff',
              border: mode === 'single' ? '2px solid #ffaa00' : '2px solid #666',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'all 0.3s',
              boxShadow: mode === 'single' ? '0 0 15px #ff6600' : 'none'
            }}
          >
            Single Player
          </button>
          <button
            onClick={() => handleModeSelect('two-player')}
            style={{
              padding: '15px 30px',
              fontSize: '18px',
              fontWeight: 'bold',
              background: mode === 'two-player' ? '#ff6600' : '#333',
              color: '#ffffff',
              border: mode === 'two-player' ? '2px solid #ffaa00' : '2px solid #666',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'all 0.3s',
              boxShadow: mode === 'two-player' ? '0 0 15px #ff6600' : 'none'
            }}
          >
            Two Player
          </button>
        </div>
      </div>

      {mode === 'single' && (
        <div style={{ marginBottom: '30px' }}>
          <h2 style={{ fontSize: '24px', color: '#ffffff', marginBottom: '15px', textAlign: 'center' }}>
            Difficulty
          </h2>
          <div style={{ display: 'flex', gap: '15px' }}>
            <button
              onClick={() => handleDifficultySelect('easy')}
              style={{
                padding: '12px 25px',
                fontSize: '16px',
                fontWeight: 'bold',
                background: difficulty === 'easy' ? '#00cc00' : '#333',
                color: '#ffffff',
                border: difficulty === 'easy' ? '2px solid #00ff00' : '2px solid #666',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: difficulty === 'easy' ? '0 0 15px #00cc00' : 'none'
              }}
            >
              Easy
            </button>
            <button
              onClick={() => handleDifficultySelect('medium')}
              style={{
                padding: '12px 25px',
                fontSize: '16px',
                fontWeight: 'bold',
                background: difficulty === 'medium' ? '#ffaa00' : '#333',
                color: '#ffffff',
                border: difficulty === 'medium' ? '2px solid #ffdd00' : '2px solid #666',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: difficulty === 'medium' ? '0 0 15px #ffaa00' : 'none'
              }}
            >
              Medium
            </button>
            <button
              onClick={() => handleDifficultySelect('hard')}
              style={{
                padding: '12px 25px',
                fontSize: '16px',
                fontWeight: 'bold',
                background: difficulty === 'hard' ? '#cc0000' : '#333',
                color: '#ffffff',
                border: difficulty === 'hard' ? '2px solid #ff0000' : '2px solid #666',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: difficulty === 'hard' ? '0 0 15px #cc0000' : 'none'
              }}
            >
              Hard
            </button>
          </div>
        </div>
      )}

      <button
        onClick={handleStart}
        style={{
          padding: '20px 50px',
          fontSize: '24px',
          fontWeight: 'bold',
          background: '#ff6600',
          color: '#ffffff',
          border: '3px solid #ffaa00',
          borderRadius: '12px',
          cursor: 'pointer',
          marginTop: '20px',
          boxShadow: '0 0 20px #ff6600',
          transition: 'all 0.3s'
        }}
      >
        START GAME
      </button>

      <div style={{
        marginTop: '50px',
        fontSize: '16px',
        color: '#aaa',
        textAlign: 'center',
        lineHeight: '1.6'
      }}>
        <p>Press P or ESC to pause during gameplay</p>
        <p style={{ marginTop: '10px' }}>
          {mode === 'single' ? 'Controls: W/S or ↑/↓' : 'Left Player: W/S | Right Player: ↑/↓'}
        </p>
      </div>
    </div>
  );
}

export function PauseMenu() {
  const { resume, backToMenu } = useGame();

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(0, 0, 0, 0.9)',
      zIndex: 200,
      fontFamily: 'Inter, sans-serif'
    }}>
      <h1 style={{
        fontSize: '48px',
        fontWeight: 'bold',
        color: '#ffffff',
        textShadow: '0 0 20px #ff6600',
        marginBottom: '40px'
      }}>
        PAUSED
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <button
          onClick={resume}
          style={{
            padding: '15px 40px',
            fontSize: '20px',
            fontWeight: 'bold',
            background: '#ff6600',
            color: '#ffffff',
            border: '2px solid #ffaa00',
            borderRadius: '8px',
            cursor: 'pointer',
            boxShadow: '0 0 15px #ff6600'
          }}
        >
          Resume Game
        </button>
        <button
          onClick={backToMenu}
          style={{
            padding: '15px 40px',
            fontSize: '20px',
            fontWeight: 'bold',
            background: '#333',
            color: '#ffffff',
            border: '2px solid #666',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          Back to Menu
        </button>
      </div>

      <p style={{
        marginTop: '40px',
        fontSize: '16px',
        color: '#aaa'
      }}>
        Press P or ESC to resume
      </p>
    </div>
  );
}

export function GameOver({ winner, score }: { winner: 'left' | 'right', score: { left: number; right: number } }) {
  const { restart, backToMenu, mode, start } = useGame();

  const handlePlayAgain = () => {
    restart();
    setTimeout(() => {
      start();
    }, 100);
  };

  const winnerText = mode === 'single' 
    ? (winner === 'left' ? 'YOU WIN!' : 'AI WINS!')
    : `${winner.toUpperCase()} PLAYER WINS!`;

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(0, 0, 0, 0.9)',
      zIndex: 200,
      fontFamily: 'Inter, sans-serif'
    }}>
      <h1 style={{
        fontSize: '56px',
        fontWeight: 'bold',
        color: winner === 'left' ? '#ffaa00' : '#ff6600',
        textShadow: `0 0 30px ${winner === 'left' ? '#ffaa00' : '#ff6600'}`,
        marginBottom: '20px'
      }}>
        {winnerText}
      </h1>

      <div style={{
        fontSize: '40px',
        fontWeight: 'bold',
        color: '#ffffff',
        textShadow: '0 0 10px #ff6600',
        marginBottom: '40px'
      }}>
        Final Score: {score.left} - {score.right}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <button
          onClick={handlePlayAgain}
          style={{
            padding: '15px 40px',
            fontSize: '20px',
            fontWeight: 'bold',
            background: '#ff6600',
            color: '#ffffff',
            border: '2px solid #ffaa00',
            borderRadius: '8px',
            cursor: 'pointer',
            boxShadow: '0 0 15px #ff6600'
          }}
        >
          Play Again
        </button>
        <button
          onClick={backToMenu}
          style={{
            padding: '15px 40px',
            fontSize: '20px',
            fontWeight: 'bold',
            background: '#333',
            color: '#ffffff',
            border: '2px solid #666',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          Main Menu
        </button>
      </div>
    </div>
  );
}
