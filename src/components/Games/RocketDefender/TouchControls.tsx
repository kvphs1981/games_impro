
'use client';
import React, { useRef } from 'react';

interface TouchControlsProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onStopMoving: () => void;
  onShoot: () => void;
  gameWidth?: number;
  gameHeight?: number;
}

const TouchControls: React.FC<TouchControlsProps> = ({
  onMoveLeft,
  onMoveRight,
  onStopMoving,
  onShoot,
  gameWidth = 1000,
  gameHeight = 700,
}) => {
  const playerY = gameHeight - 50; 
  const lastShotTime = useRef<number>(0);
  const shotCooldown = 200; 

  const handleTouchStart = (direction: 'left' | 'right') => {
    if (direction === 'left') {
      onMoveLeft();
    } else {
      onMoveRight();
    }
  };

  const handleTouchEnd = () => {
    onStopMoving();
  };

  const handleShoot = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const now = Date.now();
    if (now - lastShotTime.current < shotCooldown) {
      return; 
    }
    
    lastShotTime.current = now;
    onShoot();
  };

  const handleCanvasTouch = (e: React.TouchEvent) => {
    //  if the touch is on a control button
    const touch = e.touches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    
    //  touch is on a button, don't shoot
    if (target && target.closest('button')) {
      return;
    }
    
    handleShoot(e);
  };

  const handleButtonTouch = (e: React.TouchEvent, direction: 'left' | 'right') => {
    e.preventDefault();
    e.stopPropagation();
    handleTouchStart(direction);
  };

  const handleButtonTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleTouchEnd();
  };

  const handleButtonMouseDown = (e: React.MouseEvent, direction: 'left' | 'right') => {
    e.preventDefault();
    e.stopPropagation();
    handleTouchStart(direction);
  };

  const handleButtonMouseUp = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleTouchEnd();
  };

  return (
    <>
      {/* Invisible overlay for shooting - only touch events, no click */}
      <div
        className="absolute inset-0 z-[40]"
        onTouchStart={handleCanvasTouch}
        style={{ touchAction: 'none' }}
      />
     
      {/* Left movement */}
      <button
        className="absolute bg-blue-500/70 hover:bg-blue-600/80 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold select-none z-[150] active:bg-blue-700/90 transition-colors"
        style={{
          left: '50px',
          top: `${playerY}px`,
          transform: 'translateY(-50%)',
          touchAction: 'none'
        }}
        onTouchStart={(e) => handleButtonTouch(e, 'left')}
        onTouchEnd={handleButtonTouchEnd}
        onMouseDown={(e) => handleButtonMouseDown(e, 'left')}
        onMouseUp={handleButtonMouseUp}
        onMouseLeave={handleButtonMouseUp}
      >
        ←
      </button>

      {/* Right movement  */}
      <button
        className="absolute bg-blue-500/70 hover:bg-blue-600/80 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold select-none z-[150] active:bg-blue-700/90 transition-colors"
        style={{
          right: '50px',
          top: `${playerY}px`,
          transform: 'translateY(-50%)',
          touchAction: 'none'
        }}
        onTouchStart={(e) => handleButtonTouch(e, 'right')}
        onTouchEnd={handleButtonTouchEnd}
        onMouseDown={(e) => handleButtonMouseDown(e, 'right')}
        onMouseUp={handleButtonMouseUp}
        onMouseLeave={handleButtonMouseUp}
      >
        →
      </button>

      {/* Instructions text
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white/80 text-sm text-center z-[150] pointer-events-none">
        <div>Use ← → buttons to move</div>
        <div>Touch anywhere to shoot</div>
      </div> */}
    </>
  );
};

export default TouchControls;