import { useEffect } from 'react';
import { useAudio } from '@/lib/stores/useAudio';

export function SoundManager() {
  const { setHitSound, setSuccessSound, toggleMute, isMuted } = useAudio();

  useEffect(() => {
    const hitAudio = new Audio('/sounds/hit.mp3');
    hitAudio.volume = 0.3;
    setHitSound(hitAudio);

    const successAudio = new Audio('/sounds/success.mp3');
    successAudio.volume = 0.5;
    setSuccessSound(successAudio);

    console.log('Sound manager initialized');
  }, [setHitSound, setSuccessSound]);

  return (
    <button
      onClick={toggleMute}
      style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        padding: '10px 20px',
        fontSize: '16px',
        fontWeight: 'bold',
        backgroundColor: 'rgba(255, 102, 0, 0.8)',
        color: '#ffffff',
        border: '2px solid #ffffff',
        borderRadius: '8px',
        cursor: 'pointer',
        zIndex: 100,
        fontFamily: 'Inter, sans-serif',
        textShadow: '0 0 5px #000',
        boxShadow: '0 0 10px rgba(255, 102, 0, 0.5)'
      }}
    >
      {isMuted ? '🔇 Unmute' : '🔊 Mute'}
    </button>
  );
}
