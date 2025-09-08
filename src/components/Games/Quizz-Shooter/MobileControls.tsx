import React, { useEffect, useRef, MutableRefObject } from "react";
import { GameState } from "./types/gameTypes";
import { Cannon } from "./classes/gameClasses";
import { soundManager } from "./utils/soundManager";
import { constrainToBoundary, isMobileDevice } from "./utils/gameUtils";
import MobileJoystick from "./MobileJoystick";
import GunShooterButton from "./GunShooterButton";

interface MobileControlsProps {
  gameStateRef: MutableRefObject<GameState>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

const MobileControls: React.FC<MobileControlsProps> = ({
  gameStateRef,
  canvasRef,
}) => {
  const joystickMovement = useRef({ x: 0, y: 0 });
  // FIXED: Use MutableRefObject<number | undefined> instead of RefObject<number>
  const animationFrameRef = useRef<number | undefined>(undefined);

  const gs = gameStateRef.current;
  const isMobileOrTablet = isMobileDevice(gs);

  const shouldShowControls =
    isMobileOrTablet &&
    gs.gameStarted &&
    !gs.showMenu &&
    !gs.isPaused &&
    !gs.gameover;

  const handleJoystickMove = (deltaX: number, deltaY: number) => {
    joystickMovement.current = { x: deltaX, y: deltaY };
  };

  const handleShoot = () => {
    const gs = gameStateRef.current;
    const canShoot =
      gs.gameStarted &&
      !gs.gameover &&
      !gs.questionAnswered &&
      gs.shots > 0 &&
      !gs.isPaused &&
      !gs.showMenu &&
      !gs.showingResult;

    if (canShoot) {
      gs.shots--;
      gs.fireTimer = 0;
      soundManager.playSound("shoot");

      const cannon1_startX = gs.pointer.x + (gs.stage.w - gs.pointer.x) / 2.5;
      const cannon1_startY = gs.pointer.y + (gs.stage.h - gs.pointer.y) / 2.5;
      const cannon2_startX = gs.pointer.x - gs.pointer.x / 2.5;
      const cannon2_startY = gs.pointer.y + (gs.stage.h - gs.pointer.y) / 2.5;

      gs.cannons.push(
        new Cannon(cannon1_startX, cannon1_startY, gs.pointer.x, gs.pointer.y)
      );
      gs.cannons.push(
        new Cannon(cannon2_startX, cannon2_startY, gs.pointer.x, gs.pointer.y)
      );
    }
  };

  // 🚀 Global tap anywhere to fire
  useEffect(() => {
    if (!shouldShowControls) return;

    const fireOnScreenTap = (e: TouchEvent | MouseEvent) => {
      const target = e.target as HTMLElement;

      // Ignore if tap is on joystick or gun button
      if (
        target.closest(".gun-shooter-button") ||
        target.closest(".joystick-container")
      ) {
        return;
      }

      handleShoot();
    };

    window.addEventListener("touchstart", fireOnScreenTap, { passive: false });
    window.addEventListener("click", fireOnScreenTap, { passive: false });

    return () => {
      window.removeEventListener("touchstart", fireOnScreenTap);
      window.removeEventListener("click", fireOnScreenTap);
    };
  }, [shouldShowControls]);

  // Pointer movement with joystick
  useEffect(() => {
    if (!shouldShowControls) {
      // FIXED: Check if animationFrameRef.current is defined before canceling
      if (animationFrameRef.current !== undefined) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = undefined;
      }
      return;
    }

    const updatePointerPosition = () => {
      const gs = gameStateRef.current;
      const movement = joystickMovement.current;

      if (Math.abs(movement.x) > 0.005 || Math.abs(movement.y) > 0.005) {
        const baseSpeed = gs.isMobile ? 12 : gs.isTablet ? 14 : 10;
        const scaledSpeed = baseSpeed * (gs.scaleFactor || 1);

        const accelerationFactor = Math.min(
          Math.sqrt(movement.x ** 2 + movement.y ** 2),
          1
        );
        const finalSpeed = scaledSpeed * (0.5 + 0.5 * accelerationFactor);

        const newX = gs.pointer.x + movement.x * finalSpeed;
        const newY = gs.pointer.y + movement.y * finalSpeed;

        const constrainedPos = constrainToBoundary(newX, newY, gs);
        gs.pointer.x = constrainedPos.x;
        gs.pointer.y = constrainedPos.y;
      }

      if (shouldShowControls) {
        animationFrameRef.current = requestAnimationFrame(
          updatePointerPosition
        );
      }
    };

    animationFrameRef.current = requestAnimationFrame(updatePointerPosition);

    return () => {
      // FIXED: Check if animationFrameRef.current is defined before canceling
      if (animationFrameRef.current !== undefined) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = undefined;
      }
    };
  }, [shouldShowControls, gameStateRef]);

  if (!shouldShowControls) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 1000,
      }}
    >
      {/* Joystick */}
      <div
        className="joystick-container"
        style={{
          pointerEvents: "auto",
          position: "absolute",
          bottom: "30px",
          left: "30px",
          zIndex: 1001,
        }}
      >
        <MobileJoystick
          onMove={handleJoystickMove}
          isVisible={true}
          size={gs.isMobile ? 110 : 130}
        />
      </div>

      {/* Gun shooter */}
      <div
        style={{
          pointerEvents: "auto",
          position: "absolute",
          bottom: "30px",
          right: "30px",
          zIndex: 1001,
        }}
      >
        <GunShooterButton
          onShoot={handleShoot}
          isVisible={shouldShowControls}
          disabled={gs.shots <= 0 || gs.questionAnswered || gs.showingResult}
          shots={gs.shots}
          size={gs.isMobile ? 80 : 90}
          gameStarted={gs.gameStarted}
          gameOver={gs.gameover}
          showMenu={gs.showMenu}
          isPaused={gs.isPaused}
          questionAnswered={gs.questionAnswered}
          currentQuestion={gs.currentQuestionIndex + 1}
          questionsCompleted={gs.currentQuestionIndex}
        />
      </div>
    </div>
  );
};

export default MobileControls;
