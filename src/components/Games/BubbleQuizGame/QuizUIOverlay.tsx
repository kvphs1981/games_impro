import React, { useEffect, useState } from "react";

export interface GameOverState {
  show: boolean;
  victory: boolean;
  finalScore: number;
}

export interface QuizUIOverlayProps {
  score: number;
  lives: number;
  currentQuestion: string;
  gameOverState: GameOverState;
  gameLoaded: boolean;
  getHeartsDisplay: () => string;
  onRestart: () => void;
}

const QuizUIOverlay: React.FC<QuizUIOverlayProps> = ({
  score,
  lives,
  currentQuestion,
  gameOverState,
  gameLoaded,
  getHeartsDisplay,
  onRestart,
}) => {
  // Client-side rendering guard for plants
  const [isClient, setIsClient] = useState(false);

  // Animation state for plants (deterministic initial values)
  const [plantAnimations, setPlantAnimations] = useState({
    seaweed1: 0,
    seaweed2: 0,
    kelp: 0,
    coral: 0,
  });

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Animate plants only after client-side mount
  useEffect(() => {
    if (!isClient) return;

    const animateInterval = setInterval(() => {
      setPlantAnimations((prev) => ({
        seaweed1: (prev.seaweed1 + 1) % 360,
        seaweed2: (prev.seaweed2 + 0.8) % 360,
        kelp: (prev.kelp + 0.6) % 360,
        coral: (prev.coral + 1.2) % 360,
      }));
    }, 100);

    return () => clearInterval(animateInterval);
  }, [isClient]);

  // Get responsive styles based on screen size
  const getResponsiveStyles = () => {
    if (typeof window === "undefined") {
      return {
        hud: { fontSize: "18px", padding: "8px 15px", top: "10px" },
        questionDisplay: {
          fontSize: "16px",
          padding: "10px 20px",
          top: "60px",
          maxWidth: "90vw",
        },
        instructions: { fontSize: "14px", padding: "8px 15px", bottom: "10px" },
        gameOver: { padding: "25px", maxWidth: "85vw", maxHeight: "85vh" },
        gameOverTitle: { fontSize: "28px", marginBottom: "15px" },
        finalScore: { fontSize: "18px", marginBottom: "8px" },
        gameOverMessage: { fontSize: "14px", marginBottom: "15px" },
        restartButton: {
          fontSize: "16px",
          padding: "15px 25px",
          minHeight: "48px",
          minWidth: "140px",
          marginTop: "15px",
        },
        loading: { fontSize: "20px", padding: "15px 25px", maxWidth: "85vw" },
        loadingSubtext: { fontSize: "14px", marginTop: "8px" },
        plants: { scale: 0.8, opacity: 0.8 },
      };
    }

    const isMobile = window.innerWidth <= 768;
    const isSmallMobile = window.innerWidth <= 480;
    const isLandscape = window.innerWidth > window.innerHeight;

    if (isSmallMobile) {
      return {
        hud: {
          fontSize: "16px",
          padding: "6px 12px",
          top: isLandscape ? "8px" : "8px",
        },
        questionDisplay: {
          fontSize: "14px",
          padding: "8px 15px",
          top: isLandscape ? "40px" : "50px",
          maxWidth: "95vw",
        },
        instructions: {
          fontSize: "12px",
          padding: "6px 12px",
          bottom: isLandscape ? "8px" : "8px",
        },
        gameOver: {
          padding: "20px",
          maxWidth: "90vw",
          maxHeight: "90vh",
        },
        gameOverTitle: {
          fontSize: "24px",
          marginBottom: "12px",
        },
        finalScore: {
          fontSize: "16px",
          marginBottom: "6px",
        },
        gameOverMessage: {
          fontSize: "12px",
          marginBottom: "12px",
        },
        restartButton: {
          fontSize: "14px",
          padding: "12px 20px",
          minHeight: "44px",
          minWidth: "120px",
          marginTop: "12px",
        },
        loading: {
          fontSize: "18px",
          padding: "12px 20px",
          maxWidth: "90vw",
        },
        loadingSubtext: {
          fontSize: "12px",
          marginTop: "6px",
        },
        plants: {
          scale: 0.6,
          opacity: 0.7,
        },
      };
    } else if (isMobile) {
      return {
        hud: {
          fontSize: "18px",
          padding: "8px 15px",
          top: isLandscape ? "10px" : "10px",
        },
        questionDisplay: {
          fontSize: "16px",
          padding: "10px 20px",
          top: isLandscape ? "40px" : "60px",
          maxWidth: "90vw",
        },
        instructions: {
          fontSize: "14px",
          padding: "8px 15px",
          bottom: isLandscape ? "8px" : "10px",
        },
        gameOver: {
          padding: "25px",
          maxWidth: "85vw",
          maxHeight: isLandscape ? "80vh" : "85vh",
        },
        gameOverTitle: {
          fontSize: isLandscape ? "24px" : "28px",
          marginBottom: isLandscape ? "10px" : "15px",
        },
        finalScore: {
          fontSize: "18px",
          marginBottom: "8px",
        },
        gameOverMessage: {
          fontSize: "14px",
          marginBottom: "15px",
        },
        restartButton: {
          fontSize: "16px",
          padding: "15px 25px",
          minHeight: "48px",
          minWidth: "140px",
          marginTop: "15px",
        },
        loading: {
          fontSize: "20px",
          padding: "15px 25px",
          maxWidth: "85vw",
        },
        loadingSubtext: {
          fontSize: "14px",
          marginTop: "8px",
        },
        plants: {
          scale: 0.8,
          opacity: 0.8,
        },
      };
    } else {
      // Desktop styles
      return {
        hud: {
          fontSize: "24px",
          padding: "10px 20px",
          top: "20px",
        },
        questionDisplay: {
          fontSize: "20px",
          padding: "15px 30px",
          top: "80px",
          maxWidth: "80vw",
        },
        instructions: {
          fontSize: "16px",
          padding: "10px 20px",
          bottom: "20px",
        },
        gameOver: {
          padding: "40px",
          maxWidth: "90vw",
          maxHeight: "90vh",
        },
        gameOverTitle: {
          fontSize: "36px",
          marginBottom: "20px",
        },
        finalScore: {
          fontSize: "20px",
          marginBottom: "10px",
        },
        gameOverMessage: {
          fontSize: "16px",
          marginBottom: "20px",
        },
        restartButton: {
          fontSize: "18px",
          padding: "12px 30px",
          minHeight: "44px",
          minWidth: "120px",
          marginTop: "20px",
        },
        loading: {
          fontSize: "24px",
          padding: "20px 40px",
          maxWidth: "auto",
        },
        loadingSubtext: {
          fontSize: "16px",
          marginTop: "10px",
        },
        plants: {
          scale: 1,
          opacity: 1,
        },
      };
    }
  };

  const styles = getResponsiveStyles();

  // Plant animation calculations (safe for SSR)
  const seaweedSway1 = isClient
    ? Math.sin((plantAnimations.seaweed1 * Math.PI) / 180) * 15
    : 0;
  const seaweedSway2 = isClient
    ? Math.sin((plantAnimations.seaweed2 * Math.PI) / 180) * 12
    : 0;
  const kelpSway = isClient
    ? Math.sin((plantAnimations.kelp * Math.PI) / 180) * 20
    : 0;
  const coralPulse = isClient
    ? 1 + Math.sin((plantAnimations.coral * Math.PI) / 180) * 0.1
    : 1;

  // Mobile detection for plants
  const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;

  return (
    <>
      {/* Overlay UI */}
      <div
        className="ui-overlay"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100vw",
          height: "calc(var(--vh, 1vh) * 100)",
          pointerEvents: "none",
          zIndex: 1000,
        }}
      >
        {/* Underwater Plants Layer - Only render on desktop, not mobile */}
        {!isMobile && isClient && (
          <div
            className="underwater-plants"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
              zIndex: 999,
              transform: `scale(${styles.plants.scale})`,
              opacity: styles.plants.opacity,
            }}
          >
            {/* Left Side Seaweed */}
            <div
              className="seaweed-left"
              style={{
                position: "absolute",
                bottom: "0px",
                left: "20px",
                width: "30px",
                height: "200px",
                transformOrigin: "bottom center",
                transform: `rotate(${seaweedSway1}deg)`,
                background: `linear-gradient(to top,
                  #2d5016 0%,
                  #3d6b1f 30%,
                  #4a7c23 60%,
                  #5a9629 90%,
                  #6bb02f 100%)`,
                borderRadius: "15px 15px 0 0",
                filter: "drop-shadow(2px 2px 8px rgba(0, 0, 0, 0.3))",
                zIndex: 999,
              }}
            >
              {/* Seaweed leaves */}
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    width: "20px",
                    height: "15px",
                    background: `linear-gradient(45deg, #4a7c23, #5a9629)`,
                    borderRadius: "50% 0 50% 0",
                    left: i % 2 === 0 ? "-8px" : "18px",
                    bottom: `${20 + i * 20}px`,
                    transform: `rotate(${i % 2 === 0 ? -30 : 30}deg) scale(${
                      0.8 +
                      Math.sin(
                        ((plantAnimations.seaweed1 + i * 45) * Math.PI) / 180
                      ) *
                        0.2
                    })`,
                    opacity: 0.9,
                  }}
                />
              ))}
            </div>

            {/* Right Side Kelp */}
            <div
              className="kelp-right"
              style={{
                position: "absolute",
                bottom: "0px",
                right: "30px",
                width: "25px",
                height: "250px",
                transformOrigin: "bottom center",
                transform: `rotate(${-kelpSway}deg)`,
                background: `linear-gradient(to top,
                  #1a4d1a 0%,
                  #2d5f2d 25%,
                  #3d7a3d 50%,
                  #4d9a4d 75%,
                  #5cb85c 100%)`,
                borderRadius: "12px 12px 0 0",
                filter: "drop-shadow(-2px 2px 8px rgba(0, 0, 0, 0.3))",
                zIndex: 999,
              }}
            >
              {/* Kelp fronds */}
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    width: "35px",
                    height: "8px",
                    background: `linear-gradient(90deg, #4d9a4d, transparent)`,
                    borderRadius: "0 20px 20px 0",
                    left: i % 2 === 0 ? "-15px" : "15px",
                    bottom: `${30 + i * 35}px`,
                    transform: `rotate(${i % 2 === 0 ? 45 : -45}deg) scaleX(${
                      0.8 +
                      Math.sin(
                        ((plantAnimations.kelp + i * 60) * Math.PI) / 180
                      ) *
                        0.3
                    })`,
                    opacity: 0.8,
                  }}
                />
              ))}
            </div>

            {/* Bottom Left Coral */}
            <div
              className="coral-left"
              style={{
                position: "absolute",
                bottom: "20px",
                left: "100px",
                width: "40px",
                height: "60px",
                transform: `scale(${coralPulse})`,
                filter: "drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))",
                zIndex: 998,
              }}
            >
              {/* Coral branches */}
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    width: "8px",
                    height: `${25 + i * 5}px`,
                    background: `linear-gradient(to top,
                      #ff6b6b ${20 * i}%,
                      #ff8e8e ${40 + 20 * i}%,
                      #ffb3b3 100%)`,
                    borderRadius: "4px 4px 50% 50%",
                    left: `${i * 8}px`,
                    bottom: "0px",
                    transform: `rotate(${(i - 2) * 15}deg)`,
                    opacity: 0.9,
                  }}
                />
              ))}
            </div>

            {/* Bottom Right Sea Anemone */}
            <div
              className="anemone-right"
              style={{
                position: "absolute",
                bottom: "15px",
                right: "120px",
                width: "50px",
                height: "50px",
                borderRadius: "50%",
                background: `radial-gradient(circle,
                  #9b59b6 0%,
                  #8e44ad 50%,
                  #7d3c98 100%)`,
                filter: "drop-shadow(0 3px 6px rgba(0, 0, 0, 0.3))",
                zIndex: 998,
              }}
            >
              {/* Anemone tentacles */}
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    width: "4px",
                    height: "25px",
                    background: `linear-gradient(to top, #9b59b6, #d7bde2)`,
                    borderRadius: "2px 2px 50% 50%",
                    left: "50%",
                    top: "50%",
                    transformOrigin: "bottom center",
                    transform: `translate(-50%, -50%) rotate(${
                      i * 30
                    }deg) translateY(-12px) 
                               scale(${
                                 0.8 +
                                 Math.sin(
                                   ((plantAnimations.coral + i * 30) *
                                     Math.PI) /
                                     180
                                 ) *
                                   0.3
                               })`,
                    opacity: 0.8,
                  }}
                />
              ))}
            </div>

            {/* Small decorative plants */}
            <div
              className="small-plants"
              style={{
                position: "absolute",
                bottom: "0px",
                left: "50%",
                transform: "translateX(-50%)",
                width: "100%",
                height: "100px",
                pointerEvents: "none",
              }}
            >
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    width: "3px",
                    height: `${20 + ((i * 7) % 30)}px`, // Deterministic height
                    background: `linear-gradient(to top, #2d5016, #5a9629)`,
                    borderRadius: "2px 2px 50% 50%",
                    left: `${15 + i * 10}%`,
                    bottom: "0px",
                    transform: `rotate(${
                      Math.sin(
                        ((plantAnimations.seaweed2 + i * 45) * Math.PI) / 180
                      ) * 20
                    }deg)`,
                    opacity: 0.6,
                  }}
                />
              ))}
            </div>

            {/* Additional floating particles */}
            <div
              className="floating-particles"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
              }}
            >
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    width: `${2 + (i % 3)}px`,
                    height: `${2 + (i % 3)}px`,
                    background: "rgba(127, 219, 255, 0.4)",
                    borderRadius: "50%",
                    left: `${(i * 15 + 10) % 90}%`,
                    top: `${(i * 25 + 20) % 80}%`,
                    transform: `translateY(${
                      Math.sin(
                        ((plantAnimations.coral + i * 60) * Math.PI) / 180
                      ) * 10
                    }px)`,
                    opacity: 0.6,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* HUD - Score */}
        <div
          className="hud score-hud"
          style={{
            position: "absolute",
            top: styles.hud.top,
            left: "10px",
            color: "white",
            fontSize: styles.hud.fontSize,
            fontWeight: "bold",
            background: "rgba(0,31,63,0.8)",
            padding: styles.hud.padding,
            borderRadius: "10px",
            border: "2px solid #0074D9",
            textShadow: "2px 2px 4px rgba(0,0,0,0.8)",
            backdropFilter: "blur(10px)",
            pointerEvents: "auto",
          }}
        >
          Score: <span style={{ color: "#7FDBFF" }}>{score}</span>
        </div>

        {/* HUD - Lives */}
        <div
          className="hud lives-hud"
          style={{
            position: "absolute",
            top: styles.hud.top,
            right: "10px",
            color: "#ff4757",
            fontSize: styles.hud.fontSize,
            fontWeight: "bold",
            background: "rgba(0,31,63,0.8)",
            padding: styles.hud.padding,
            borderRadius: "10px",
            border: "2px solid #0074D9",
            textShadow: "2px 2px 4px rgba(0,0,0,0.8)",
            backdropFilter: "blur(10px)",
            pointerEvents: "auto",
          }}
        >
          Lives:{" "}
          <span>
            {typeof getHeartsDisplay === "function"
              ? getHeartsDisplay()
              : "❤️❤️❤️"}
          </span>
        </div>

        {/* Question Display */}
        <div
          className="question-display"
          style={{
            position: "absolute",
            top: styles.questionDisplay.top,
            left: "50%",
            transform: "translateX(-50%)",
            color: "white",
            fontSize: styles.questionDisplay.fontSize,
            fontWeight: "bold",
            textAlign: "center",
            maxWidth: styles.questionDisplay.maxWidth,
            background: "rgba(0,31,63,0.9)",
            padding: styles.questionDisplay.padding,
            borderRadius: "15px",
            border: "2px solid #7FDBFF",
            backdropFilter: "blur(15px)",
            pointerEvents: "auto",
            boxShadow: "0 4px 20px rgba(127, 219, 255, 0.3)",
          }}
        >
          {currentQuestion}
        </div>

        {/* Instructions */}
        <div
          className="instructions"
          style={{
            position: "absolute",
            bottom: styles.instructions.bottom,
            left: "50%",
            transform: "translateX(-50%)",
            color: "#7FDBFF",
            textAlign: "center",
            fontSize: styles.instructions.fontSize,
            background: "rgba(0,31,63,0.8)",
            padding: styles.instructions.padding,
            borderRadius: "10px",
            border: "2px solid #0074D9",
            backdropFilter: "blur(10px)",
            pointerEvents: "auto",
          }}
        >
          ⚔️ Click the CORRECT answer to advance! 🌊
        </div>

        {/* Loading Overlay */}
        {!gameLoaded && (
          <div
            className="loading-overlay"
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              color: "white",
              fontSize: styles.loading.fontSize,
              fontWeight: "bold",
              textAlign: "center",
              background: "rgba(0, 31, 63, 0.9)",
              padding: styles.loading.padding,
              borderRadius: "15px",
              border: "2px solid #7FDBFF",
              backdropFilter: "blur(15px)",
              pointerEvents: "none",
              maxWidth: styles.loading.maxWidth,
              animation: "pulse 2s ease-in-out infinite",
            }}
          >
            🌊 Loading Underwater Quiz... 🌊
            <div
              style={{
                fontSize: styles.loadingSubtext.fontSize,
                marginTop: styles.loadingSubtext.marginTop,
                color: "#7FDBFF",
              }}
            >
              Preparing your underwater adventure! 🐠
            </div>
          </div>
        )}

        {/* Game Over Modal */}
        {gameOverState.show && (
          <div
            className={`game-over ${gameOverState.victory ? "victory" : ""}`}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              background: "rgba(0, 31, 63, 0.95)",
              color: "white",
              padding: styles.gameOver.padding,
              borderRadius: "20px",
              textAlign: "center",
              display: "block",
              backdropFilter: "blur(20px)",
              border: "3px solid #7FDBFF",
              pointerEvents: "all",
              maxWidth: styles.gameOver.maxWidth,
              maxHeight: styles.gameOver.maxHeight,
              overflow: "auto",
              boxShadow: "0 10px 40px rgba(127, 219, 255, 0.4)",
            }}
          >
            <h2
              className="game-over-title"
              style={{
                fontSize: styles.gameOverTitle.fontSize,
                marginBottom: styles.gameOverTitle.marginBottom,
                color: gameOverState.victory ? "#28a745" : "#ff4757",
                textShadow: "2px 2px 4px rgba(0,0,0,0.8)",
              }}
            >
              {gameOverState.victory
                ? "Quiz Complete! 🎉🌊"
                : "Game Over! 💀🌊"}
            </h2>
            <p
              className="final-score"
              style={{
                fontSize: styles.finalScore.fontSize,
                marginBottom: styles.finalScore.marginBottom,
              }}
            >
              Final Score:{" "}
              <span
                style={{
                  color: "#7FDBFF",
                  fontWeight: "bold",
                  fontSize: "1.2em",
                }}
              >
                {score}
              </span>
            </p>
            <p
              className="game-over-message"
              style={{
                fontSize: styles.gameOverMessage.fontSize,
                marginBottom: styles.gameOverMessage.marginBottom,
                color: "#ccc",
                lineHeight: "1.4",
              }}
            >
              {gameOverState.victory
                ? "Congratulations! You navigated the underwater quiz successfully! 🐠"
                : "The depths got you this time! Surface and try again! 🌊"}
            </p>
            <button
              className="restart-button"
              onClick={onRestart}
              onTouchEnd={(e) => {
                e.preventDefault();
                onRestart();
              }}
              style={{
                fontSize: styles.restartButton.fontSize,
                padding: styles.restartButton.padding,
                background: "linear-gradient(135deg, #0074D9 0%, #7FDBFF 100%)",
                color: "white",
                border: "2px solid #7FDBFF",
                borderRadius: "8px",
                cursor: "pointer", // IMPORTANT: This is required for mobile clicks
                marginTop: styles.restartButton.marginTop,
                transition: "all 0.2s ease",
                touchAction: "manipulation",
                minHeight: styles.restartButton.minHeight,
                minWidth: styles.restartButton.minWidth,
                fontWeight: "bold",
                textShadow: "1px 1px 2px rgba(0,0,0,0.5)",
                boxShadow: "0 4px 15px rgba(127, 219, 255, 0.3)",
              }}
              // Visual effects only (no onClick conflict)
              onMouseEnter={(e) => {
                const button = e.currentTarget as HTMLButtonElement;
                button.style.transform = "scale(1.05)";
                button.style.background =
                  "linear-gradient(135deg, #7FDBFF 0%, #001f3f 100%)";
                button.style.boxShadow = "0 6px 20px rgba(127, 219, 255, 0.5)";
              }}
              onMouseLeave={(e) => {
                const button = e.currentTarget as HTMLButtonElement;
                button.style.transform = "scale(1)";
                button.style.background =
                  "linear-gradient(135deg, #0074D9 0%, #7FDBFF 100%)";
                button.style.boxShadow = "0 4px 15px rgba(127, 219, 255, 0.3)";
              }}
              // Touch visual effects only (separated from click handler)
              onTouchStart={(e) => {
                const button = e.currentTarget as HTMLButtonElement;
                button.style.transform = "scale(1.05)";
                button.style.background =
                  "linear-gradient(135deg, #7FDBFF 0%, #001f3f 100%)";
                button.style.boxShadow = "0 6px 20px rgba(127, 219, 255, 0.5)";
              }}
            >
              🔄 Dive Again 🌊
            </button>
          </div>
        )}
      </div>

      {/* Enhanced Global Styles for Mobile Responsiveness and Plants */}
      <style jsx global>{`
        /* Plant animations */
        @keyframes pulse {
          0%,
          100% {
            opacity: 0.8;
          }
          50% {
            opacity: 1;
          }
        }

        @keyframes gentleSway {
          0%,
          100% {
            transform: rotate(0deg);
          }
          50% {
            transform: rotate(10deg);
          }
        }

        @keyframes coralPulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        @keyframes anemoneBreathe {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.1);
          }
        }

        @keyframes floatParticle {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        /* Better button feedback for touch devices */
        .restart-button:active {
          transform: scale(1.05) !important;
          background: linear-gradient(
            135deg,
            #7fdbff 0%,
            #001f3f 100%
          ) !important;
          box-shadow: 0 6px 20px rgba(127, 219, 255, 0.5) !important;
        }

        /* Existing mobile styles... */
        @media (max-width: 768px) {
          .ui-overlay {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            height: calc(var(--vh, 1vh) * 100) !important;
            pointer-events: none !important;
            z-index: 1000 !important;
          }

          /* Ensure UI elements are touchable */
          .hud,
          .question-display,
          .instructions,
          .game-over,
          .restart-button {
            pointer-events: auto !important;
          }
        }

        /* Desktop-only plant styles */
        @media (min-width: 769px) {
          /* Responsive plant scaling for desktop */
          .underwater-plants {
            transform: scale(1) !important;
          }

          /* Ensure plants don't interfere with interactions on desktop */
          .underwater-plants * {
            pointer-events: none !important;
          }

          /* High contrast mode adjustments */
          @media (prefers-contrast: high) {
            .underwater-plants {
              opacity: 0.5 !important;
            }
          }

          /* Reduced motion support */
          @media (prefers-reduced-motion: reduce) {
            .seaweed-left,
            .kelp-right,
            .coral-left,
            .anemone-right,
            .floating-particles {
              animation: none !important;
            }

            .underwater-plants * {
              transform: none !important;
            }
          }
        }

        /* Ensure proper layering */
        .ui-overlay .hud {
          z-index: 1002 !important;
        }

        .ui-overlay .question-display {
          z-index: 1001 !important;
        }

        .ui-overlay .game-over {
          z-index: 1003 !important;
        }

        /* Smooth transitions */
        .hud,
        .question-display,
        .instructions {
          transition: all 0.3s ease !important;
        }

        /* Loading animation */
        .loading-overlay {
          animation: pulse 2s ease-in-out infinite;
        }

        /* Enhanced glow effects */
        .question-display {
          box-shadow: 0 4px 20px rgba(127, 219, 255, 0.3) !important;
        }

        .game-over {
          box-shadow: 0 10px 40px rgba(127, 219, 255, 0.4) !important;
        }
      `}</style>
    </>
  );
};

export default QuizUIOverlay;
