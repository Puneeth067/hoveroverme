// components/MagicalCursor.tsx
'use client';

import { useState, useEffect } from 'react';

export default function MagicalCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [trail, setTrail] = useState<Array<{x: number, y: number, id: number}>>([]);

  // Use requestAnimationFrame for smoother movement
  useEffect(() => {
    let rafId: number;
    
    const handleMouseMove = (e: MouseEvent) => {
      const updatePosition = () => {
        setPosition({ x: e.clientX, y: e.clientY });
        
        // Smoother trail with throttling
        setTrail(prev => {
          const newTrail = [...prev.slice(-4), { 
            x: e.clientX, 
            y: e.clientY, 
            id: Date.now() + Math.random() 
          }];
          return newTrail;
        });
      };
      
      rafId = requestAnimationFrame(updatePosition);
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);
    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    // Throttle mousemove events
    let ticking = false;
    const throttledMouseMove = (e: MouseEvent) => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          handleMouseMove(e);
          ticking = false;
        });
      }
    };

    window.addEventListener('mousemove', throttledMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('mousemove', throttledMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <>
      <style>{`
        * {
          cursor: none !important;
        }
        
        @keyframes pulse-ring {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.3);
            opacity: 0.5;
          }
        }
        
        @keyframes rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        
        @keyframes sparkle {
          0%, 100% {
            opacity: 0;
            transform: scale(0) rotate(0deg);
          }
          50% {
            opacity: 1;
            transform: scale(1) rotate(180deg);
          }
        }
        
        .cursor-main {
          transition: transform 0.1s ease-out;
          will-change: transform;
        }
        
        .cursor-trail {
          transition: opacity 0.4s ease-out, transform 0.4s ease-out;
          will-change: transform, opacity;
        }
      `}</style>

      {/* Trail effect - reduced for performance */}
      {trail.map((point, index) => (
        <div
          key={point.id}
          className="cursor-trail fixed pointer-events-none z-[9999]"
          style={{
            left: `${point.x}px`,
            top: `${point.y}px`,
            transform: 'translate(-50%, -50%)',
            opacity: (index / trail.length) * 0.4,
            transition: 'all 0.1s ease-out',
          }}
        >
          <div
            className="w-3 h-3 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(255,182,193,0.6) 0%, rgba(255,215,0,0.3) 50%, transparent 100%)',
              boxShadow: '0 0 8px rgba(255,182,193,0.4)',
            }}
          />
        </div>
      ))}

      {/* Main cursor */}
      <div
        className="cursor-main fixed pointer-events-none z-[10000]"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: `translate(-50%, -50%) scale(${isClicking ? 0.9 : 1})`,
          transition: 'transform 0.15s cubic-bezier(0.2, 0, 0.2, 1)',
        }}
      >
        {/* Outer pulsing ring - Pink/Yellow theme */}
        <div
          className="absolute inset-0"
          style={{
            width: '36px',
            height: '36px',
            margin: '-18px',
            borderRadius: '50%',
            border: '2px solid rgba(255,182,193,0.6)',
            animation: 'pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
          }}
        />

        {/* Rotating outer ring */}
        <div
          className="absolute"
          style={{
            width: '28px',
            height: '28px',
            margin: '-14px',
            borderRadius: '50%',
            border: '2px solid transparent',
            borderTopColor: 'rgba(255,182,193,0.8)',
            borderRightColor: 'rgba(255,215,0,0.8)',
            animation: 'rotate 3s linear infinite',
          }}
        />

        {/* Middle glow ring */}
        <div
          className="absolute"
          style={{
            width: '20px',
            height: '20px',
            margin: '-10px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,182,193,0.4) 0%, transparent 70%)',
            boxShadow: `
              0 0 15px rgba(255,182,193,0.5),
              0 0 30px rgba(255,215,0,0.3),
              inset 0 0 8px rgba(255,255,255,0.2)
            `,
          }}
        />

        {/* Core cursor dot */}
        <div
          className="absolute"
          style={{
            width: '6px',
            height: '6px',
            margin: '-3px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #FFB6C1 0%, #FFD700 100%)',
            boxShadow: `
              0 0 8px rgba(255,182,193,0.8),
              0 0 15px rgba(255,215,0,0.6),
              inset 0 0 3px rgba(255,255,255,0.8)
            `,
          }}
        />

        {/* Sparkle particles - matching palette colors */}
        {[0, 120, 240].map((angle, i) => (
          <div
            key={i}
            className="absolute"
            style={{
              width: '3px',
              height: '3px',
              margin: '-1.5px',
              borderRadius: '50%',
              background: i === 0 ? 'rgba(255,182,193,0.9)' : 
                         i === 1 ? 'rgba(255,255,255,0.9)' : 
                         'rgba(255,215,0,0.9)',
              boxShadow: `0 0 4px ${i === 0 ? 'rgba(255,182,193,1)' : 
                                  i === 1 ? 'rgba(255,255,255,1)' : 
                                  'rgba(255,215,0,1)'}`,
              transform: `rotate(${angle}deg) translateY(-16px)`,
              animation: `sparkle 2s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`,
            }}
          />
        ))}

        {/* Click ripple effect */}
        {isClicking && (
          <>
            <div
              className="absolute"
              style={{
                width: '45px',
                height: '45px',
                margin: '-22.5px',
                borderRadius: '50%',
                border: '2px solid rgba(255,182,193,0.5)',
                animation: 'pulse-ring 0.5s cubic-bezier(0.4, 0, 0.6, 1)',
              }}
            />
            <div
              className="absolute"
              style={{
                width: '55px',
                height: '55px',
                margin: '-27.5px',
                borderRadius: '50%',
                border: '1px solid rgba(255,215,0,0.3)',
                animation: 'pulse-ring 0.7s cubic-bezier(0.4, 0, 0.6, 1)',
              }}
            />
          </>
        )}
      </div>
    </>
  );
}