import React, { useRef, useEffect, useState, useCallback } from 'react';

interface JoystickProps {
  onMove: (deltaX: number, deltaY: number) => void;
  isVisible: boolean;
  size?: number;
}

const MobileJoystick: React.FC<JoystickProps> = ({ 
  onMove, 
  isVisible, 
  size = 120 
}) => {
  const joystickRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [knobPosition, setKnobPosition] = useState({ x: 0, y: 0 });

  const handleStart = useCallback((clientX: number, clientY: number) => {
    if (!joystickRef.current) return;
    
    setIsDragging(true);
    const rect = joystickRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    updateKnobPosition(clientX, clientY, centerX, centerY);
  }, []);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging || !joystickRef.current) return;
    
    const rect = joystickRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    updateKnobPosition(clientX, clientY, centerX, centerY);
  }, [isDragging]);

  // IMPROVED: Increased sensitivity and speed for better mobile control
  const updateKnobPosition = useCallback((clientX: number, clientY: number, centerX: number, centerY: number) => {
    const maxDistance = size / 2 - 15;
    const deltaX = clientX - centerX;
    const deltaY = clientY - centerY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    let finalX = deltaX;
    let finalY = deltaY;
    
    if (distance > maxDistance) {
      finalX = (deltaX / distance) * maxDistance;
      finalY = (deltaY / distance) * maxDistance;
    }
    
    setKnobPosition({ x: finalX, y: finalY });
    
    // IMPROVED: Enhanced sensitivity - increased multiplier for faster movement
    const sensitivityMultiplier = 1; // Increased from default to make movement faster
    const normalizedX = (finalX / maxDistance) * sensitivityMultiplier;
    const normalizedY = (finalY / maxDistance) * sensitivityMultiplier;
    
    // Apply non-linear scaling for better control at small movements
    const nonLinearX = Math.sign(normalizedX) * Math.pow(Math.abs(normalizedX), 0.8);
    const nonLinearY = Math.sign(normalizedY) * Math.pow(Math.abs(normalizedY), 0.8);
    
    onMove(nonLinearX, nonLinearY);
  }, [size, onMove]);

  const handleEnd = useCallback(() => {
    setIsDragging(false);
    setKnobPosition({ x: 0, y: 0 });
    onMove(0, 0);
  }, [onMove]);

  // FIXED: Enhanced mouse events
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleStart(e.clientX, e.clientY);
  }, [handleStart]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    e.preventDefault();
    handleMove(e.clientX, e.clientY);
  }, [handleMove]);

  const handleMouseUp = useCallback((e: MouseEvent) => {
    e.preventDefault();
    handleEnd();
  }, [handleEnd]);

  // FIXED: Enhanced touch events with better responsiveness
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const touch = e.touches[0];
    handleStart(touch.clientX, touch.clientY);
  }, [handleStart]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      handleMove(touch.clientX, touch.clientY);
    }
  }, [handleMove]);

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleEnd();
  }, [handleEnd]);

  // FIXED: Event listeners with proper cleanup and passive: false for preventDefault
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove, { passive: false });
      document.addEventListener('mouseup', handleMouseUp, { passive: false });
      document.addEventListener('touchmove', handleTouchMove, { passive: false });
      document.addEventListener('touchend', handleTouchEnd, { passive: false });
      document.addEventListener('touchcancel', handleTouchEnd, { passive: false });
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
      document.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  if (!isVisible) return null;

  return (
    <div
      ref={joystickRef}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        border: '3px solid rgba(0, 255, 255, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
        WebkitTapHighlightColor: 'transparent',
        boxShadow: isDragging 
          ? '0 6px 25px rgba(0, 255, 255, 0.5), inset 0 2px 0 rgba(255, 255, 255, 0.2)' 
          : '0 4px 20px rgba(0, 255, 255, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        cursor: isDragging ? 'grabbing' : 'grab',
        zIndex: 1002,
        position: 'relative',
        transform: isDragging ? 'scale(1.05)' : 'scale(1)',
        transition: isDragging ? 'none' : 'transform 0.2s ease, box-shadow 0.2s ease'
      }}
    >
      {/* IMPROVED: Enhanced Joystick Knob with better visibility */}
      <div
        ref={knobRef}
        style={{
          width: '35px',
          height: '35px',
          borderRadius: '50%',
          backgroundColor: isDragging ? '#00e6e6' : '#00ffff',
          border: `3px solid ${isDragging ? 'rgba(0, 230, 230, 0.9)' : 'rgba(0, 200, 200, 0.8)'}`,
          position: 'absolute',
          transform: `translate(${knobPosition.x}px, ${knobPosition.y}px)`,
          transition: isDragging ? 'none' : 'transform 0.2s ease',
          boxShadow: isDragging 
            ? '0 4px 15px rgba(0, 255, 255, 0.9), inset 0 2px 0 rgba(255, 255, 255, 0.4)' 
            : '0 2px 10px rgba(0, 255, 255, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
          pointerEvents: 'none',
          zIndex: 1003
        }}
      />
      
      {/* Enhanced center dot */}
      <div
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: 'rgba(0, 255, 255, 0.7)',
          position: 'absolute',
          pointerEvents: 'none',
          zIndex: 1001,
          boxShadow: '0 0 8px rgba(0, 255, 255, 0.6)'
        }}
      />
      
      {/* IMPROVED: Direction indicators for better visual feedback */}
      {isDragging && (
        <div
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            border: '2px dashed rgba(0, 255, 255, 0.4)',
            pointerEvents: 'none',
            zIndex: 1000
          }}
        />
      )}
    </div>
  );
};

export default MobileJoystick;