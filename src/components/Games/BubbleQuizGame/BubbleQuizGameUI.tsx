"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { GameOverState } from "./BubbleQuizGameMain";

// Dynamic import to prevent SSR issues
const QuizUIOverlay = dynamic(() => import("./QuizUIOverlay"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "#001f3f",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        fontSize: "24px",
      }}
    >
      🌊 Loading Underwater Quiz... 🌊
    </div>
  ),
});

interface GameState {
  score: number;
  lives: number;
  currentQuestionIndex: number;
  gameRunning: boolean;
  bubbleRadius: number;
  textSize: number;
  textWrapWidth: number;
}

interface BubbleQuizGameUIProps {
  gameState: GameState;
  currentQuestion: string;
  gameOverState: GameOverState;
  gameLoaded: boolean;
  getHeartsDisplay: () => string;
  onRestart: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export default function BubbleQuizGameUI({
  gameState,
  currentQuestion,
  gameOverState,
  gameLoaded,
  getHeartsDisplay,
  onRestart,
  soundEnabled,
  onToggleSound,
}: BubbleQuizGameUIProps) {
  const swordCursorRef = useRef<HTMLDivElement>(null);
  const lastMouseRef = useRef({ x: 0, y: 0, speed: 0, time: Date.now() });
  const [isClient, setIsClient] = useState(false);

  // Client-side initialization
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Mobile viewport height fix and fullscreen setup
  useEffect(() => {
    if (!isClient) return;

    const setMobileViewportHeight = () => {
      if (typeof window !== "undefined") {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty("--vh", `${vh}px`);
      }
    };

    const handleResize = () => {
      setMobileViewportHeight();

      if (typeof document !== "undefined") {
        let viewport = document.querySelector("meta[name=viewport]");
        if (!viewport) {
          viewport = document.createElement("meta");
          viewport.setAttribute("name", "viewport");
          document.head.appendChild(viewport);
        }

        if (typeof window !== "undefined" && window.innerWidth <= 768) {
          viewport.setAttribute(
            "content",
            "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover, minimal-ui"
          );
        } else {
          viewport.setAttribute(
            "content",
            "width=device-width, initial-scale=1.0"
          );
        }
      }
    };

    setMobileViewportHeight();
    handleResize();

    if (typeof window !== "undefined") {
      window.addEventListener("resize", handleResize);
      window.addEventListener("orientationchange", () => {
        setTimeout(handleResize, 100);
      });

      return () => {
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("orientationchange", handleResize);
      };
    }
  }, [isClient]);

  // Cursor functionality
  const initializeCursor = useCallback(() => {
    if (!isClient) return;

    const swordCursor = swordCursorRef.current;
    if (!swordCursor) return;

    swordCursor.style.display = "block";
    swordCursor.style.opacity = "1";

    const createTrail = (x: number, y: number) => {
      const trail = document.createElement("div");
      trail.className = "cursor-trail";
      trail.style.left = x + "px";
      trail.style.top = y + "px";
      document.body.appendChild(trail);

      setTimeout(() => {
        if (trail.parentNode) {
          trail.parentNode.removeChild(trail);
        }
      }, 800);
    };

    const createMultipleTrails = (x: number, y: number) => {
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          const trail = document.createElement("div");
          trail.className = "cursor-trail";
          trail.style.left = x + Math.random() * 20 - 10 + "px";
          trail.style.top = y + Math.random() * 20 - 10 + "px";
          trail.style.background = `radial-gradient(circle, #7FDBFF 0%, #0074D9 50%, transparent 100%)`;
          document.body.appendChild(trail);

          setTimeout(() => {
            if (trail.parentNode) {
              trail.parentNode.removeChild(trail);
            }
          }, 800);
        }, i * 50);
      }
    };

    const createEnhancedSlashEffect = (x: number, y: number) => {
      const slash = document.createElement("div");
      slash.className = "slash-effect";
      slash.style.left = x - 125 + "px";
      slash.style.top = y - 6 + "px";

      const rotation = Math.random() * 80 - 40;
      slash.style.transform = `rotate(${rotation}deg)`;

      document.body.appendChild(slash);

      setTimeout(() => {
        if (slash.parentNode) {
          slash.parentNode.removeChild(slash);
        }
      }, 400);
    };

    const createScreenShake = () => {
      const gameContainer = document.querySelector(
        ".game-container"
      ) as HTMLElement;
      if (!gameContainer) return;

      gameContainer.style.transform = "translate(2px, 2px)";

      setTimeout(() => {
        gameContainer.style.transform = "translate(-2px, -2px)";
      }, 50);

      setTimeout(() => {
        gameContainer.style.transform = "translate(1px, -1px)";
      }, 100);

      setTimeout(() => {
        gameContainer.style.transform = "translate(0px, 0px)";
      }, 150);
    };

    const createTouchTrails = (touches: TouchList) => {
      for (let i = 0; i < touches.length; i++) {
        const t = touches[i];
        createTrail(t.clientX, t.clientY);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const touches = e.touches;
      if (touches.length > 0) {
        const touch = touches[0];
        swordCursor.style.left = touch.clientX - 40 + "px";
        swordCursor.style.top = touch.clientY - 40 + "px";
        swordCursor.style.display = "block";
        createTouchTrails(touches);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const touches = e.touches;
      if (touches.length > 0) {
        const touch = touches[0];
        swordCursor.style.left = touch.clientX - 40 + "px";
        swordCursor.style.top = touch.clientY - 40 + "px";
        swordCursor.style.display = "block";
        swordCursor.style.transform =
          "translate(0, 0) rotate(45deg) scale(1.4)";
        createEnhancedSlashEffect(touch.clientX, touch.clientY);
      }
    };

    const handleTouchEnd = () => {
      swordCursor.style.transform = "translate(0, 0) rotate(45deg) scale(1)";
    };

    const handleMouseMove = (e: MouseEvent) => {
      const currentTime = Date.now();
      const deltaTime = currentTime - lastMouseRef.current.time;
      const deltaX = e.clientX - lastMouseRef.current.x;
      const deltaY = e.clientY - lastMouseRef.current.y;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      const mouseSpeed = distance / (deltaTime || 1);

      swordCursor.style.left = e.clientX - 40 + "px";
      swordCursor.style.top = e.clientY - 40 + "px";
      swordCursor.style.display = "block";

      if (distance > 2) {
        const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
        swordCursor.style.transform = `translate(0, 0) rotate(${
          angle + 45
        }deg)`;
      }

      if (mouseSpeed > 8) {
        swordCursor.classList.add("fast-moving");
        createTrail(e.clientX, e.clientY);
      } else {
        swordCursor.classList.remove("fast-moving");
      }

      if (mouseSpeed > 15) {
        createMultipleTrails(e.clientX, e.clientY);
      }

      const scaleMultiplier = Math.min(1 + mouseSpeed * 0.01, 1.3);
      const currentTransform = swordCursor.style.transform;
      if (currentTransform.includes("scale")) {
        swordCursor.style.transform = currentTransform.replace(
          /scale\([^)]*\)/,
          `scale(${scaleMultiplier})`
        );
      } else {
        swordCursor.style.transform += ` scale(${scaleMultiplier})`;
      }

      lastMouseRef.current = {
        x: e.clientX,
        y: e.clientY,
        speed: mouseSpeed,
        time: currentTime,
      };
    };

    const handleMouseDown = (e: MouseEvent) => {
      swordCursor.style.transform += " scale(1.4)";
      createEnhancedSlashEffect(e.clientX, e.clientY);

      if (lastMouseRef.current.speed > 12) {
        createScreenShake();
      }
    };

    const handleMouseUp = () => {
      const currentTransform = swordCursor.style.transform;
      swordCursor.style.transform = currentTransform.replace(" scale(1.4)", "");
    };

    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchstart", handleTouchStart, {
      passive: false,
    });
    document.addEventListener("touchend", handleTouchEnd);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchend", handleTouchEnd);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isClient]);

  useEffect(() => {
    if (!isClient) return;

    const cleanupCursor = initializeCursor();

    return () => {
      if (cleanupCursor) {
        cleanupCursor();
      }
    };
  }, [isClient, initializeCursor]);

  if (!isClient) {
    return null;
  }

  return (
    <>
      {/* Enhanced Mobile Fullscreen Styles */}
      <style jsx global>{`
        /* Complete Mobile Fullscreen Reset */
        *,
        *::before,
        *::after {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        html {
          width: 100% !important;
          height: 100% !important;
          overflow: hidden !important;
          position: absolute !important;
          -webkit-text-size-adjust: 100% !important;
          -ms-text-size-adjust: 100% !important;
        }

        body {
          width: 100% !important;
          height: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
          position: absolute !important;
          background: #001f3f !important;
          font-family: "Arial", sans-serif;
          cursor: none !important;
          -webkit-user-select: none !important;
          -webkit-touch-callout: none !important;
          -webkit-tap-highlight-color: transparent !important;
          -webkit-overflow-scrolling: touch !important;
          overscroll-behavior: none !important;
          touch-action: manipulation !important;
        }

        /* Mobile viewport height fix using CSS custom properties */
        @supports (height: 100vh) {
          html,
          body {
            height: 100vh !important;
          }
        }

        @supports (height: calc(var(--vh, 1vh) * 100)) {
          html,
          body {
            height: calc(var(--vh, 1vh) * 100) !important;
          }
        }

        /* Game container - full screen */
        .game-container {
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
          height: calc(var(--vh, 1vh) * 100) !important;
          overflow: hidden !important;
          cursor: none !important;
          z-index: 1 !important;
        }

        /* Phaser canvas fullscreen */
        canvas {
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
          height: calc(var(--vh, 1vh) * 100) !important;
          display: block !important;
          cursor: none !important;
          touch-action: none !important;
        }

        /* Enhanced sword cursor */
        .sword-cursor {
          position: absolute !important;
          pointer-events: none !important;
          z-index: 99999 !important;
          width: 80px !important;
          height: 80px !important;
          transform: translate(0, 0) rotate(45deg) !important;
          transition: transform 0.1s ease-out !important;
          filter: drop-shadow(0 0 8px rgba(127, 219, 255, 0.6)) !important;
          display: block !important;
          opacity: 1 !important;
        }

        .sword-cursor.fast-moving {
          filter: drop-shadow(0 0 12px rgba(127, 219, 255, 0.9))
            drop-shadow(0 0 20px rgba(255, 255, 255, 0.3)) !important;
        }

        .cursor-trail {
          position: absolute;
          pointer-events: none;
          z-index: 10000;
          width: 6px;
          height: 6px;
          background: radial-gradient(
            circle,
            #7fdbff 0%,
            #0074d9 30%,
            #001f3f 60%,
            transparent 100%
          );
          border-radius: 50%;
          opacity: 0.9;
          box-shadow: 0 0 8px #7fdbff;
          animation: trailFade 0.8s ease-out forwards;
        }

        @keyframes trailFade {
          0% {
            transform: scale(1.2);
            opacity: 0.9;
          }
          100% {
            transform: scale(0.1);
            opacity: 0;
          }
        }

        .slash-effect {
          position: absolute;
          pointer-events: none;
          z-index: 9998;
          width: 250px;
          height: 12px;
          background: linear-gradient(
            90deg,
            transparent 0%,
            #7fdbff 10%,
            #ffffff 30%,
            #87ceeb 50%,
            #ffffff 70%,
            #7fdbff 90%,
            transparent 100%
          );
          border-radius: 6px;
          opacity: 0;
          animation: slashAnimation 0.4s ease-out;
          box-shadow: 0 0 15px rgba(127, 219, 255, 0.8);
        }

        @keyframes slashAnimation {
          0% {
            opacity: 0;
            transform: scale(0.3) rotate(0deg);
            filter: blur(2px);
          }
          30% {
            opacity: 1;
            transform: scale(1) rotate(0deg);
            filter: blur(0px);
          }
          70% {
            opacity: 0.8;
            transform: scale(1.2) rotate(0deg);
            filter: blur(1px);
          }
          100% {
            opacity: 0;
            transform: scale(1.8) rotate(0deg);
            filter: blur(3px);
          }
        }

        @media (max-width: 768px) {
          .sword-cursor {
            width: 60px !important;
            height: 60px !important;
          }
        }

        @media (max-width: 480px) {
          .sword-cursor {
            width: 50px !important;
            height: 50px !important;
          }
        }

        /* Force GPU acceleration for smooth performance */
        .game-container,
        canvas {
          transform: translateZ(0) !important;
          -webkit-transform: translateZ(0) !important;
          will-change: transform !important;
        }
      `}</style>

      {/* Enhanced UI Overlay Component */}
      <QuizUIOverlay
        score={gameState.score}
        lives={gameState.lives}
        currentQuestion={currentQuestion}
        gameOverState={gameOverState}
        gameLoaded={gameLoaded}
        getHeartsDisplay={getHeartsDisplay}
        onRestart={onRestart}
      />

      {/* Enhanced Sword Cursor */}
      <div
        ref={swordCursorRef}
        className="sword-cursor"
        style={{
          position: "absolute",
          pointerEvents: "none",
          zIndex: 99999,
          width: "80px",
          height: "80px",
          transform: "translate(0, 0) rotate(45deg)",
          transition: "transform 0.1s ease-out",
          filter: "drop-shadow(0 0 8px rgba(127, 219, 255, 0.6))",
          display: "block",
          opacity: 1,
        }}
      >
        <div
          className="sword-tip"
          style={{
            position: "absolute",
            width: 0,
            height: 0,
            borderLeft: "8px solid #E6E6FA",
            borderTop: "3px solid transparent",
            borderBottom: "3px solid transparent",
            top: "50%",
            left: "15px",
            transform: "translateY(-50%)",
            filter: "drop-shadow(0 0 4px rgba(255, 255, 255, 0.8))",
          }}
        />
        <div
          className="sword-blade"
          style={{
            position: "absolute",
            width: "65px",
            height: "6px",
            background: `linear-gradient(90deg, 
              #E6E6FA 0%, 
              #FFFFFF 20%, 
              #F0F8FF 40%, 
              #FFFFFF 60%, 
              #E6E6FA 80%, 
              #C0C0C0 100%)`,
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            borderRadius: "3px",
            boxShadow: `0 0 12px rgba(255, 255, 255, 0.8),
              inset 0 1px 2px rgba(255, 255, 255, 0.9),
              inset 0 -1px 2px rgba(0, 0, 0, 0.2)`,
          }}
        />
        <div
          className="sword-guard"
          style={{
            position: "absolute",
            width: "4px",
            height: "18px",
            background:
              "linear-gradient(180deg, #7FDBFF 0%, #0074D9 50%, #001f3f 100%)",
            top: "50%",
            right: "22px",
            transform: "translateY(-50%)",
            borderRadius: "2px",
            boxShadow: `0 0 6px rgba(127, 219, 255, 0.8),
              inset 0 1px 1px rgba(255, 255, 255, 0.6)`,
          }}
        />
        <div
          className="sword-handle"
          style={{
            position: "absolute",
            width: "20px",
            height: "10px",
            background: `linear-gradient(90deg, 
              #001f3f 0%, 
              #0074D9 25%, 
              #7FDBFF 50%, 
              #0074D9 75%, 
              #001f3f 100%)`,
            top: "50%",
            right: "2px",
            transform: "translateY(-50%)",
            borderRadius: "5px",
            boxShadow: `inset 0 1px 2px rgba(255, 255, 255, 0.3),
              inset 0 -1px 2px rgba(0, 0, 0, 0.4)`,
          }}
        />
        <div
          className="sword-pommel"
          style={{
            position: "absolute",
            width: "8px",
            height: "8px",
            background:
              "radial-gradient(circle, #7FDBFF 0%, #0074D9 70%, #001f3f 100%)",
            top: "50%",
            right: "-3px",
            transform: "translateY(-50%)",
            borderRadius: "50%",
            boxShadow: "0 0 4px rgba(127, 219, 255, 0.6)",
          }}
        />
      </div>
    </>
  );
}
