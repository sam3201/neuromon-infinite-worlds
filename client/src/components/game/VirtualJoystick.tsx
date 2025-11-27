import React, { useRef, useState, useCallback, useEffect } from 'react';

interface VirtualJoystickProps {
  onMove: (dx: number, dy: number) => void;
  size?: number;
}

export function VirtualJoystick({ onMove, size = 120 }: VirtualJoystickProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [knobPosition, setKnobPosition] = useState({ x: 0, y: 0 });
  const animationRef = useRef<number | null>(null);
  const moveRef = useRef({ dx: 0, dy: 0 });

  const handleStart = useCallback((_clientX: number, _clientY: number) => {
    setIsDragging(true);
  }, []);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = clientX - centerX;
    let dy = clientY - centerY;

    const maxRadius = size / 2 - 20;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > maxRadius) {
      dx = (dx / distance) * maxRadius;
      dy = (dy / distance) * maxRadius;
    }

    setKnobPosition({ x: dx, y: dy });
    
    const normalizedDx = dx / maxRadius;
    const normalizedDy = dy / maxRadius;
    moveRef.current = { dx: normalizedDx, dy: normalizedDy };
  }, [isDragging, size]);

  const handleEnd = useCallback(() => {
    setIsDragging(false);
    setKnobPosition({ x: 0, y: 0 });
    moveRef.current = { dx: 0, dy: 0 };
  }, []);

  useEffect(() => {
    const tick = () => {
      const { dx, dy } = moveRef.current;
      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        onMove(dx, dy);
      }
      animationRef.current = requestAnimationFrame(tick);
    };
    
    animationRef.current = requestAnimationFrame(tick);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [onMove]);

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleStart(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleMove(touch.clientX, touch.clientY);
  };

  return (
    <div
      ref={containerRef}
      data-testid="virtual-joystick"
      className="relative rounded-full bg-gray-800/60 border-2 border-cyan-500/30 backdrop-blur-sm"
      style={{ width: size, height: size }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleEnd}
      onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
      onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
    >
      <div
        className="absolute rounded-full bg-cyan-500/80 border-2 border-cyan-300 shadow-lg shadow-cyan-500/50 transition-transform duration-75"
        style={{
          width: 40,
          height: 40,
          left: '50%',
          top: '50%',
          transform: `translate(calc(-50% + ${knobPosition.x}px), calc(-50% + ${knobPosition.y}px))`,
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-2 h-2 rounded-full bg-gray-600/50" />
      </div>
    </div>
  );
}

interface ActionButtonProps {
  onPress: () => void;
  icon: React.ReactNode;
  label: string;
  color?: string;
}

export function ActionButton({ onPress, icon, label, color = 'cyan' }: ActionButtonProps) {
  return (
    <button
      data-testid={`button-action-${label.toLowerCase()}`}
      className={`w-14 h-14 rounded-full bg-gray-800/60 border-2 border-${color}-500/30 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-transform`}
      onTouchStart={(e) => {
        e.preventDefault();
        onPress();
      }}
      onClick={onPress}
    >
      {icon}
    </button>
  );
}

export function MobileControls({ 
  onMove, 
  onAction,
  showAction = true 
}: { 
  onMove: (dx: number, dy: number) => void;
  onAction?: () => void;
  showAction?: boolean;
}) {
  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 flex justify-between items-end pointer-events-none z-50">
      <div className="pointer-events-auto">
        <VirtualJoystick onMove={onMove} size={100} />
      </div>
      {showAction && onAction && (
        <div className="pointer-events-auto flex gap-2">
          <ActionButton 
            onPress={onAction} 
            icon={<span className="text-cyan-400 text-xl font-bold">A</span>}
            label="Action"
          />
        </div>
      )}
    </div>
  );
}
