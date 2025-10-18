'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import MagicalCursor from '@/components/MagicalCursor';

const generatePalettePattern = (row: number, col: number): string => {
  const patterns: string[] = [
    // Enhanced diagonal stripes with cursor colors
    `repeating-linear-gradient(45deg, 
      rgba(255,182,193,0.9) 0px, 
      rgba(255,182,193,0.9) 8px, 
      rgba(255,255,255,0.8) 8px, 
      rgba(255,255,255,0.8) 16px, 
      rgba(255,215,0,0.8) 16px, 
      rgba(255,215,0,0.8) 24px)`,
    
    // Soft radial gradient matching cursor
    `radial-gradient(circle at 30% 30%, 
      rgba(255,182,193,0.8) 0%, 
      rgba(255,182,193,0.6) 20%, 
      rgba(255,255,255,0.7) 40%, 
      rgba(255,215,0,0.6) 60%, 
      rgba(255,182,193,0.4) 80%)`,
    
    // Sparkle pattern
    `radial-gradient(circle at 20% 20%, rgba(255,182,193,0.9) 0%, transparent 15%),
     radial-gradient(circle at 80% 20%, rgba(255,255,255,0.9) 0%, transparent 15%),
     radial-gradient(circle at 40% 80%, rgba(255,215,0,0.9) 0%, transparent 15%),
     radial-gradient(circle at 80% 80%, rgba(255,182,193,0.7) 0%, transparent 15%),
     linear-gradient(135deg, rgba(255,182,193,0.2) 0%, rgba(255,215,0,0.2) 100%)`,
    
    // Wave pattern with matching colors
    `repeating-linear-gradient(90deg, 
      rgba(255,182,193,0.8) 0px, 
      rgba(255,182,193,0.8) 10px, 
      rgba(255,255,255,0.9) 10px, 
      rgba(255,255,255,0.9) 20px, 
      rgba(255,215,0,0.7) 20px, 
      rgba(255,215,0,0.7) 30px)`,
    
    // Diamond pattern
    `linear-gradient(45deg, rgba(255,182,193,0.6) 25%, transparent 25%), 
     linear-gradient(-45deg, rgba(255,182,193,0.6) 25%, transparent 25%), 
     linear-gradient(45deg, transparent 75%, rgba(255,215,0,0.6) 75%), 
     linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.8) 75%)`,
    
    // Bubble pattern
    `radial-gradient(circle at 25% 25%, rgba(255,182,193,0.7) 0%, transparent 20%),
     radial-gradient(circle at 75% 25%, rgba(255,255,255,0.8) 0%, transparent 20%),
     radial-gradient(circle at 25% 75%, rgba(255,215,0,0.7) 0%, transparent 20%),
     radial-gradient(circle at 75% 75%, rgba(255,182,193,0.5) 0%, transparent 20%),
     linear-gradient(45deg, rgba(255,182,193,0.1) 0%, rgba(255,215,0,0.1) 100%)`,
    
    // Concentric circles
    `radial-gradient(circle at center, 
      rgba(255,182,193,0.9) 0%, 
      rgba(255,182,193,0.9) 15%, 
      rgba(255,255,255,0.8) 15%, 
      rgba(255,255,255,0.8) 30%, 
      rgba(255,215,0,0.7) 30%, 
      rgba(255,215,0,0.7) 45%, 
      rgba(255,182,193,0.4) 45%, 
      rgba(255,182,193,0.4) 60%)`,
    
    // Modern stripes
    `repeating-linear-gradient(0deg, 
      transparent, 
      transparent 5px, 
      rgba(255,182,193,0.6) 5px, 
      rgba(255,182,193,0.6) 10px,
      transparent 10px,
      transparent 15px,
      rgba(255,215,0,0.5) 15px,
      rgba(255,215,0,0.5) 20px)`
  ];

  const patternIndex: number = (row * 27 + col) % patterns.length;
  return patterns[patternIndex];
};

interface Particle {
  id: number;
  size: number;
  delay: number;
  duration: number;
  angle: number;
}

// Pre-defined particle configurations (deterministic)
const generateParticles = (row: number, col: number): Particle[] => {
  const particles: Particle[] = [];
  const baseAngle: number = (row * 27 + col) * 45;
  
  for (let i = 0; i < 4; i++) {
    particles.push({
      id: i,
      size: ((row * col + i) % 4) + 2,
      delay: (i * 0.1) + (row % 3) * 0.05,
      duration: 1 + (i % 3) * 0.5,
      angle: (baseAngle + i * 90) % 360,
    });
  }
  return particles;
};

export default function MagicalColorGrid() {
  const [hoveredBoxes, setHoveredBoxes] = useState<Set<string>>(new Set());
  const [instantGlowBoxes, setInstantGlowBoxes] = useState<Set<string>>(new Set());
  const [rippleBoxes, setRippleBoxes] = useState<Map<string, number>>(new Map());
  const [mounted, setMounted] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutsRef = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const touchActiveRef = useRef<boolean>(false);

  useEffect(() => {
    setMounted(true);
    checkMobile();
    updateContainerSize();
    
    const handleResize = () => {
      checkMobile();
      updateContainerSize();
    };

    window.addEventListener('resize', handleResize);
    
    // Add passive: false to touch events on the container
    const container = containerRef.current;
    if (container) {
      container.addEventListener('touchstart', handleContainerTouchStart, { passive: false });
      container.addEventListener('touchmove', handleContainerTouchMove, { passive: false });
      container.addEventListener('touchend', handleContainerTouchEnd, { passive: false });
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (container) {
        container.removeEventListener('touchstart', handleContainerTouchStart);
        container.removeEventListener('touchmove', handleContainerTouchMove);
        container.removeEventListener('touchend', handleContainerTouchEnd);
      }
    };
  }, []);

  useEffect(() => {
    // Reduce animations when tab is not visible
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Pause or reduce heavy animations
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Container-level touch handlers to prevent scroll
  const handleContainerTouchStart = (e: TouchEvent) => {
    if (isMobile) {
      e.preventDefault();
      touchActiveRef.current = true;
    }
  };

  const handleContainerTouchMove = (e: TouchEvent) => {
    if (isMobile && touchActiveRef.current) {
      e.preventDefault();
    }
  };

  const handleContainerTouchEnd = (e: TouchEvent) => {
    if (isMobile) {
      e.preventDefault();
      touchActiveRef.current = false;
    }
  };

  const checkMobile = () => {
    setIsMobile(window.innerWidth < 768);
  };

  const updateContainerSize = () => {
    if (containerRef.current) {
      const { width, height } = containerRef.current.getBoundingClientRect();
      setContainerSize({ width, height });
    }
  };

  const getGridConfig = () => {
    if (typeof window === 'undefined') return { rows: 15, cols: 27 };
    
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    if (width < 480) {
      return { rows: 8, cols: 14 };
    } else if (width < 768) {
      return { rows: 10, cols: 18 };
    } else if (width < 1024) {
      return { rows: 12, cols: 22 };
    } else {
      return { rows: 15, cols: 27 };
    }
  };

  const gridConfig = getGridConfig();

  const getResponsiveStyles = () => {
    if (!containerSize.width) return { boxSize: '20px' };

    const boxWidth = containerSize.width / gridConfig.cols;
    const boxHeight = containerSize.height / gridConfig.rows;
    
    const boxSize = Math.min(boxWidth, boxHeight);
    const minSize = isMobile ? 12 : 8;

    return {
      boxSize: `${Math.max(minSize, boxSize)}px`,
    };
  };

  const createRipple = (row: number, col: number): void => {
    const boxId: string = `${row}-${col}`;
    setRippleBoxes(prev => new Map(prev.set(boxId, Date.now())));
    
    setTimeout((): void => {
      setRippleBoxes(prev => {
        const newMap = new Map(prev);
        newMap.delete(boxId);
        return newMap;
      });
    }, 1000);
  };

  const handleBoxInteraction = useCallback((row: number, col: number): void => {
    const boxId: string = `${row}-${col}`;
    
    setInstantGlowBoxes(prev => {
      const newSet = new Set(prev);
      newSet.add(boxId);
      return newSet;
    });

    createRipple(row, col);

    if (timeoutsRef.current.has(boxId)) {
      clearTimeout(timeoutsRef.current.get(boxId));
      timeoutsRef.current.delete(boxId);
    }

    setHoveredBoxes(prev => {
      const newSet = new Set(prev);
      newSet.add(boxId);
      return newSet;
    });

    const timeoutId: NodeJS.Timeout = setTimeout((): void => {
      setHoveredBoxes(prev => {
        const newSet = new Set(prev);
        newSet.delete(boxId);
        return newSet;
      });
      timeoutsRef.current.delete(boxId);
    }, 5000);

    timeoutsRef.current.set(boxId, timeoutId);
  }, []);

  const handleBoxEnd = useCallback((row: number, col: number): void => {
    const boxId: string = `${row}-${col}`;
    
    setInstantGlowBoxes(prev => {
      const newSet = new Set(prev);
      newSet.delete(boxId);
      return newSet;
    });
  }, []);

  // Simplified touch handlers without preventDefault
  const handleTouchStart = useCallback((row: number, col: number) => {
    handleBoxInteraction(row, col);
  }, [handleBoxInteraction]);

  const handleTouchEnd = useCallback((row: number, col: number) => {
    handleBoxEnd(row, col);
  }, [handleBoxEnd]);

  const handleMouseEnter = useCallback((row: number, col: number): void => {
    if (!isMobile) {
      handleBoxInteraction(row, col);
    }
  }, [handleBoxInteraction, isMobile]);

  const handleMouseLeave = useCallback((row: number, col: number): void => {
    if (!isMobile) {
      handleBoxEnd(row, col);
    }
  }, [handleBoxEnd, isMobile]);

  const backgroundParticles = Array.from({ length: isMobile ? 15 : 30 }).map((_, i) => ({
    id: i,
    width: (i * 7) % (isMobile ? 3 : 5) + (isMobile ? 1 : 2),
    height: (i * 11) % (isMobile ? 3 : 5) + (isMobile ? 1 : 2),
    left: (i * 13) % 100,
    top: (i * 17) % 100,
    delay: (i * 0.7) % 5,
    duration: 10 + (i % 10),
  }));

  const responsiveStyles = getResponsiveStyles();

  return (
    <>
      {/* Custom cursor - only show on desktop */}
      {!isMobile && <MagicalCursor />}
      
      <div 
        ref={containerRef}
        className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center relative overflow-hidden w-full h-full p-0 m-0"
        style={{
          // Use CSS instead of JS for touch action
          touchAction: isMobile ? 'none' : 'auto',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          // Prevent elastic scrolling on iOS
          overscrollBehavior: 'none',
          WebkitOverflowScrolling: 'touch',
          // Hide default cursor when custom cursor is active
          cursor: isMobile ? 'auto' : 'none',
        }}
      >
        {/* Animated background particles */}
        {mounted && (
          <div className="absolute inset-0 pointer-events-none">
            {backgroundParticles.map((particle) => (
              <div
                key={particle.id}
                className="absolute rounded-full bg-white/10 animate-float"
                style={{
                  width: `${particle.width}px`,
                  height: `${particle.height}px`,
                  left: `${particle.left}%`,
                  top: `${particle.top}%`,
                  animationDelay: `${particle.delay}s`,
                  animationDuration: `${particle.duration}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* Grid container */}
        <div 
          className="relative z-10 grid"
          style={{
            gridTemplateColumns: `repeat(${gridConfig.cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${gridConfig.rows}, minmax(0, 1fr))`,
            gap: '0px',
            width: '100vw',
            height: '100vh',
            aspectRatio: `${gridConfig.cols} / ${gridConfig.rows}`,
            touchAction: 'none',
            // Performance optimizations
            willChange: 'transform',
            transform: 'translateZ(0)',
            backfaceVisibility: 'hidden',
          }}
        >
          {Array.from({ length: gridConfig.rows }).map((_, rowIndex) =>
            Array.from({ length: gridConfig.cols }).map((_, colIndex) => {
              const boxId = `${rowIndex}-${colIndex}`;
              const isHovered = hoveredBoxes.has(boxId);
              const hasGlow = instantGlowBoxes.has(boxId);
              const hasRipple = rippleBoxes.has(boxId);
              const patternStyle = generatePalettePattern(rowIndex, colIndex);
              const particles = generateParticles(rowIndex, colIndex);

              return (
                <div
                  key={boxId}
                  className={`
                    relative overflow-hidden transition-all duration-300
                    ${hasGlow 
                      ? `z-30 ${isMobile ? 'shadow-[0_0_15px_5px_rgba(255,255,255,0.8)]' : 'shadow-[0_0_30px_10px_rgba(255,255,255,0.8)]'}` 
                      : 'z-0 shadow-none'
                    }
                    ${isHovered ? 'z-20' : 'z-0'}
                    ${isMobile ? 'cursor-default' : 'cursor-none'}
                    transform-gpu
                    w-full h-full
                    select-none
                  `}
                  style={{
                    minWidth: isMobile ? '12px' : '8px',
                    minHeight: isMobile ? '12px' : '8px',
                    WebkitTapHighlightColor: 'transparent',
                  }}
                  // Mouse events
                  onMouseEnter={() => handleMouseEnter(rowIndex, colIndex)}
                  onMouseLeave={() => handleMouseLeave(rowIndex, colIndex)}
                  // Touch events without preventDefault
                  onTouchStart={() => isMobile && handleTouchStart(rowIndex, colIndex)}
                  onTouchEnd={() => isMobile && handleTouchEnd(rowIndex, colIndex)}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  {/* Base box */}
                  <div className={`
                    w-full h-full bg-gradient-to-br from-gray-700 to-gray-800
                    transition-all duration-1000 ease-in-out
                    ${isHovered ? 'opacity-0' : 'opacity-100'}
                  `} />
                  
                  {/* Color palette overlay */}
                  <div
                    className={`
                      absolute inset-0 transition-all duration-1000 ease-out
                      ${isHovered 
                        ? 'translate-x-0 opacity-100' 
                        : '-translate-x-full opacity-0'
                      }
                      backdrop-blur-sm
                    `}
                    style={{ 
                      background: patternStyle,
                      backgroundSize: 'cover',
                    }}
                  />
                  
                  {/* Ripple effect */}
                  {hasRipple && (
                    <div className="absolute inset-0 border border-white/50 animate-ripple" />
                  )}

                  {/* Floating particles */}
                  {isHovered && particles.map(particle => (
                    <div
                      key={particle.id}
                      className="absolute bg-white animate-float"
                      style={{
                        width: `${particle.size}px`,
                        height: `${particle.size}px`,
                        left: '50%',
                        top: '50%',
                        animationDelay: `${particle.delay}s`,
                        animationDuration: `${particle.duration}s`,
                        transform: `translate(-50%, -50%) rotate(${particle.angle}deg) translateX(${isMobile ? 15 : 20}px)`,
                      }}
                    />
                  ))}

                  {/* Shimmer effect */}
                  {isHovered && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
                  )}

                  {/* Inner glow */}
                  {isHovered && (
                    <div className="absolute inset-0 border border-white/30 shadow-inner-lg" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Ambient light effect */}
        <div className="absolute inset-0 pointer-events-none bg-radial-gradient(at_50%_50%, rgba(255,255,255,0.1) 0%, transparent 50%)" />
      </div>
    </>
  );
}