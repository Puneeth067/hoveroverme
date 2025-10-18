'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

// Generate deterministic patterns based on row and col (no randomness)
const generatePalettePattern = (row, col) => {
  const patterns = [
    // Diagonal stripes
    `repeating-linear-gradient(45deg, #FFB6C1, #FFB6C1 10px, #FFFFFF 10px, #FFFFFF 20px, #FFD700 20px, #FFD700 30px)`,
    // Horizontal stripes
    `repeating-linear-gradient(0deg, #FFB6C1, #FFB6C1 8px, #FFFFFF 8px, #FFFFFF 16px, #FFD700 16px, #FFD700 24px)`,
    // Vertical stripes
    `repeating-linear-gradient(90deg, #FFB6C1, #FFB6C1 12px, #FFFFFF 12px, #FFFFFF 24px, #FFD700 24px, #FFD700 36px)`,
    // Radial pattern
    `radial-gradient(circle at 30% 30%, #FFB6C1, #FFB6C1 15%, #FFFFFF 15%, #FFFFFF 30%, #FFD700 30%, #FFD700 45%)`,
    // Checkerboard
    `linear-gradient(45deg, #FFB6C1 25%, transparent 25%), 
     linear-gradient(-45deg, #FFB6C1 25%, transparent 25%), 
     linear-gradient(45deg, transparent 75%, #FFB6C1 75%), 
     linear-gradient(-45deg, transparent 75%, #FFB6C1 75%),
     linear-gradient(45deg, transparent 25%, #FFD700 25%), 
     linear-gradient(-45deg, transparent 25%, #FFD700 25%), 
     linear-gradient(45deg, #FFFFFF 75%, #FFD700 75%), 
     linear-gradient(-45deg, #FFFFFF 75%, #FFD700 75%)`,
    // Wave pattern
    `repeating-linear-gradient(0deg, #FFB6C1, #FFFFFF 10px, #FFD700 20px, #FFB6C1 30px)`,
    // Zigzag pattern
    `repeating-linear-gradient(135deg, #FFB6C1 0px, #FFB6C1 5px, #FFFFFF 5px, #FFFFFF 10px, #FFD700 10px, #FFD700 15px)`,
    // Polka dots
    `radial-gradient(circle at 25% 25%, #FFB6C1 15%, transparent 15%),
     radial-gradient(circle at 75% 75%, #FFD700 15%, transparent 15%),
     radial-gradient(circle at 50% 50%, #FFFFFF 20%, transparent 20%),
     #FFB6C1`,
  ];

  const patternIndex = (row * 27 + col) % patterns.length;
  return patterns[patternIndex];
};

// Pre-defined particle configurations (deterministic)
const generateParticles = (row, col) => {
  const particles = [];
  const baseAngle = (row * 27 + col) * 45; // Deterministic base angle
  
  for (let i = 0; i < 6; i++) {
    particles.push({
      id: i,
      size: ((row * col + i) % 5) + 3, // Deterministic size
      delay: (i * 0.1) + (row % 3) * 0.05, // Deterministic delay
      duration: 1 + (i % 3) * 0.5, // Deterministic duration
      angle: (baseAngle + i * 60) % 360, // Deterministic angle
    });
  }
  return particles;
};

export default function MagicalColorGrid() {
  const [hoveredBoxes, setHoveredBoxes] = useState(new Set());
  const [instantGlowBoxes, setInstantGlowBoxes] = useState(new Set());
  const [rippleBoxes, setRippleBoxes] = useState(new Map());
  const [mounted, setMounted] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef(null);
  const timeoutsRef = useRef(new Map());

  // Set mounted state and calculate container size
  useEffect(() => {
    setMounted(true);
    updateContainerSize();
    
    const handleResize = () => {
      updateContainerSize();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const updateContainerSize = () => {
    if (containerRef.current) {
      const { width, height } = containerRef.current.getBoundingClientRect();
      setContainerSize({ width, height });
    }
  };

  // Calculate responsive box size (no gaps)
  const getResponsiveStyles = () => {
    if (!containerSize.width) return { boxSize: '20px' };

    // Calculate box size based on available space (no gaps)
    const boxWidth = containerSize.width / 27; // 27 columns
    const boxHeight = containerSize.height / 15; // 15 rows
    
    // Use the smaller dimension to maintain aspect ratio
    const boxSize = Math.min(boxWidth, boxHeight);

    return {
      boxSize: `${Math.max(8, boxSize)}px`, // Minimum box size of 8px
    };
  };

  const createRipple = (row, col) => {
    const boxId = `${row}-${col}`;
    setRippleBoxes(prev => new Map(prev.set(boxId, Date.now())));
    
    setTimeout(() => {
      setRippleBoxes(prev => {
        const newMap = new Map(prev);
        newMap.delete(boxId);
        return newMap;
      });
    }, 1000);
  };

  const handleMouseEnter = useCallback((row, col) => {
    const boxId = `${row}-${col}`;
    
    // Instant glow effect
    setInstantGlowBoxes(prev => {
      const newSet = new Set(prev);
      newSet.add(boxId);
      return newSet;
    });

    // Create ripple
    createRipple(row, col);

    // Clear existing timeout if any
    if (timeoutsRef.current.has(boxId)) {
      clearTimeout(timeoutsRef.current.get(boxId));
      timeoutsRef.current.delete(boxId);
    }

    // Add to hovered boxes for palette effect
    setHoveredBoxes(prev => {
      const newSet = new Set(prev);
      newSet.add(boxId);
      return newSet;
    });

    // Set timeout to remove after 5 seconds
    const timeoutId = setTimeout(() => {
      setHoveredBoxes(prev => {
        const newSet = new Set(prev);
        newSet.delete(boxId);
        return newSet;
      });
      timeoutsRef.current.delete(boxId);
    }, 5000);

    timeoutsRef.current.set(boxId, timeoutId);
  }, []);

  const handleMouseLeave = useCallback((row, col) => {
    const boxId = `${row}-${col}`;
    
    // Remove instant glow immediately
    setInstantGlowBoxes(prev => {
      const newSet = new Set(prev);
      newSet.delete(boxId);
      return newSet;
    });
  }, []);

  // Create 15x27 grid (reduced by 1 row and 1 column)
  const rows = 15;
  const cols = 27;

  // Pre-defined background particles (deterministic)
  const backgroundParticles = Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    width: (i * 7) % 5 + 2,
    height: (i * 11) % 5 + 2,
    left: (i * 13) % 100,
    top: (i * 17) % 100,
    delay: (i * 0.7) % 5,
    duration: 10 + (i % 10),
  }));

  const responsiveStyles = getResponsiveStyles();

  return (
    <div 
      ref={containerRef}
      className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center relative overflow-hidden w-full h-full p-0 m-0"
    >
      {/* Animated background particles - only render on client */}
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

      {/* Responsive grid container - no gaps, no padding */}
      <div 
        className="relative z-10 grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          gap: '0px', // No gaps between boxes
          width: '100vw', // Full viewport width
          height: '100vh', // Full viewport height
          aspectRatio: '27 / 15', // 27:15 aspect ratio
        }}
      >
        {Array.from({ length: rows }).map((_, rowIndex) =>
          Array.from({ length: cols }).map((_, colIndex) => {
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
                    ? 'scale-110 z-30 shadow-[0_0_30px_10px_rgba(255,255,255,0.8)]' 
                    : 'scale-100 z-0 shadow-none'
                  }
                  ${isHovered ? 'z-20' : 'z-0'}
                  cursor-pointer
                  transform-gpu
                  w-full h-full
                `}
                style={{
                  minWidth: '8px',
                  minHeight: '8px',
                }}
                onMouseEnter={() => handleMouseEnter(rowIndex, colIndex)}
                onMouseLeave={() => handleMouseLeave(rowIndex, colIndex)}
              >
                {/* Base box with subtle animation */}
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
                      ? 'translate-x-0 opacity-100 scale-100' 
                      : '-translate-x-full opacity-0 scale-95'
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
                  <div className="absolute inset-0 border-2 border-white/50 animate-ripple" />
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
                      transform: `translate(-50%, -50%) rotate(${particle.angle}deg) translateX(20px)`,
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
  );
}