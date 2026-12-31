import { useMemo } from 'react';
import { Heart } from 'lucide-react';

interface HeartParticle {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  drift: string;
  rotation: string;
  opacity: number;
}

export function FloatingHearts() {
  const particles = useMemo<HeartParticle[]>(() => {
    return Array.from({ length: 14 }, (_, idx) => {
      const seed = idx + 1;
      return {
        id: seed,
        left: `${(seed * 7.1 + (idx % 3) * 4) % 96}%`,
        size: 12 + (seed % 4) * 5,
        duration: `${16 + (seed % 6) * 3}s`,
        delay: `-${(seed * 2.7) % 18}s`,
        drift: `${(idx % 2 === 0 ? 1 : -1) * (16 + (seed % 5) * 9)}px`,
        rotation: `${(idx % 2 === 0 ? 1 : -1) * (10 + (seed % 4) * 8)}deg`,
        opacity: 0.14 + (seed % 3) * 0.06,
      };
    });
  }, []);

  return (
    <div className="floating-hearts-layer" aria-hidden="true">
      {particles.map((item) => (
        <span
          key={item.id}
          className="floating-heart"
          style={
            {
              left: item.left,
              animationDuration: item.duration,
              animationDelay: item.delay,
              '--heart-drift': item.drift,
              '--heart-rot': item.rotation,
              '--heart-opacity': item.opacity,
            } as React.CSSProperties
          }
        >
          <Heart size={item.size} fill="currentColor" strokeWidth={1.2} />
        </span>
      ))}
    </div>
  );
}
