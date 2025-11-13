import { useEffect, useRef } from 'react';
import { useGame } from '@/lib/stores/useGame';
import { usePaddleControls } from '@/lib/stores/usePaddleControls';

export function TouchControls() {
  const { phase, mode } = useGame();
  const { setLeftUp, setLeftDown, setRightUp, setRightDown } = usePaddleControls();
  const touchesRef = useRef(new Map<number, string>());

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      if (phase !== 'playing') return;
      e.preventDefault();

      Array.from(e.changedTouches).forEach(touch => {
        const x = touch.clientX;
        const y = touch.clientY;
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        
        const isLeftSide = x < screenWidth / 2;
        const isTopHalf = y < screenHeight / 2;

        if (mode === 'single') {
          if (isTopHalf) {
            touchesRef.current.set(touch.identifier, 'left-up');
            setLeftUp(true);
          } else {
            touchesRef.current.set(touch.identifier, 'left-down');
            setLeftDown(true);
          }
        } else {
          if (isLeftSide) {
            if (isTopHalf) {
              touchesRef.current.set(touch.identifier, 'left-up');
              setLeftUp(true);
            } else {
              touchesRef.current.set(touch.identifier, 'left-down');
              setLeftDown(true);
            }
          } else {
            if (isTopHalf) {
              touchesRef.current.set(touch.identifier, 'right-up');
              setRightUp(true);
            } else {
              touchesRef.current.set(touch.identifier, 'right-down');
              setRightDown(true);
            }
          }
        }
      });
    };

    const handleTouchEnd = (e: TouchEvent) => {
      Array.from(e.changedTouches).forEach(touch => {
        const control = touchesRef.current.get(touch.identifier);
        if (control) {
          switch (control) {
            case 'left-up':
              setLeftUp(false);
              break;
            case 'left-down':
              setLeftDown(false);
              break;
            case 'right-up':
              setRightUp(false);
              break;
            case 'right-down':
              setRightDown(false);
              break;
          }
          touchesRef.current.delete(touch.identifier);
        }
      });
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);
    window.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [phase, mode, setLeftUp, setLeftDown, setRightUp, setRightDown]);

  if (phase !== 'playing') return null;

  return (
    <div style={{
      position: 'absolute',
      top: '80px',
      left: 0,
      width: '100%',
      height: 'calc(100% - 140px)',
      zIndex: 50,
    }}
    aria-hidden="true">
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: mode === 'single' ? '100%' : '50%',
        height: '50%',
        border: '2px solid rgba(255, 170, 0, 0.2)',
        boxSizing: 'border-box',
        touchAction: 'none',
      }}>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: 'rgba(255, 170, 0, 0.4)',
          fontSize: '32px',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 'bold',
          textShadow: '0 0 10px rgba(0, 0, 0, 0.9)',
          pointerEvents: 'none',
        }}>
          ↑
        </div>
      </div>

      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: mode === 'single' ? '100%' : '50%',
        height: '50%',
        border: '2px solid rgba(255, 170, 0, 0.2)',
        boxSizing: 'border-box',
        touchAction: 'none',
      }}>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: 'rgba(255, 170, 0, 0.4)',
          fontSize: '32px',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 'bold',
          textShadow: '0 0 10px rgba(0, 0, 0, 0.9)',
          pointerEvents: 'none',
        }}>
          ↓
        </div>
      </div>

      {mode === 'two-player' && (
        <>
          <div style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '50%',
            height: '50%',
            border: '2px solid rgba(255, 170, 0, 0.2)',
            boxSizing: 'border-box',
            touchAction: 'none',
          }}>
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: 'rgba(255, 170, 0, 0.4)',
              fontSize: '32px',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 'bold',
              textShadow: '0 0 10px rgba(0, 0, 0, 0.9)',
              pointerEvents: 'none',
            }}>
              ↑
            </div>
          </div>

          <div style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: '50%',
            height: '50%',
            border: '2px solid rgba(255, 170, 0, 0.2)',
            boxSizing: 'border-box',
            touchAction: 'none',
          }}>
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: 'rgba(255, 170, 0, 0.4)',
              fontSize: '32px',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 'bold',
              textShadow: '0 0 10px rgba(0, 0, 0, 0.9)',
              pointerEvents: 'none',
            }}>
              ↓
            </div>
          </div>
        </>
      )}
    </div>
  );
}
