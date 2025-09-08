"use client";

import React from "react";

// Define Question interface locally
interface Question {
  question: string;
  answers: string[];
  correctAnswer: string;
}

interface GameUIProps {
  // Game state props
  isClient: boolean;
  isLandscape: boolean;
  isMobile: boolean;
  screenSize: { width: number; height: number };
  currentQuestion: number;
  score: number;
  lives: number;
  gameRunning: boolean;
  questionAnswered: boolean;
  basketPosition: number;
  showMessage: boolean;
  messageText: string;
  messageType: "correct" | "wrong";
  showGameOver: boolean;
  showInstructions: boolean;
  showCongratulations: boolean; // **ADDED THIS NEW PROP**
  gameQuestions: Question[];
  currentCategory: string;
  currentQuestionData: Question | null;
  isFullscreen: boolean;
  gameWasPausedByFullscreen: boolean;

  // **NEW ENHANCED PROPS**
  adaptiveMode?: boolean;
  sessionStats?: any;

  // Refs - absolute to handle nullable types
  gameAreaRef: React.RefObject<HTMLDivElement | null>;
  basketRef: React.RefObject<HTMLDivElement | null>;

  // Utility functions
  getResponsiveValue: (
    mobile: number,
    tablet: number,
    desktop: number
  ) => number;
  getBasketSize: () => { width: number; height: number };
  getFontSizes: () => {
    question: number;
    stats: number;
    message: number;
    gameOver: number;
  };

  // Handlers
  gameHandlers: {
    handleTouchStart: (e: React.TouchEvent<HTMLDivElement>) => void;
    handleTouchMove: (e: React.TouchEvent<HTMLDivElement>) => void;
    handleTouchEnd: (e: React.TouchEvent<HTMLDivElement>) => void;
    handleMouseMove: (e: React.MouseEvent<HTMLDivElement>) => void;
    generateNewQuestions: (category?: string) => void;
    shuffleQuestions: () => void;
    restartGame: () => void;
    setShowInstructions: (show: boolean) => void;
    handleFruitMissed: () => void;
    toggleAdaptiveMode?: () => void;
    getSessionStats?: () => any;
  };
}

const GameUI: React.FC<GameUIProps> = ({
  isClient,
  isLandscape,
  isMobile,
  screenSize,
  currentQuestion,
  score,
  lives,
  gameRunning,
  questionAnswered,
  basketPosition,
  showMessage,
  messageText,
  messageType,
  showGameOver,
  showInstructions,
  showCongratulations, // **ADDED THIS LINE**
  gameQuestions,
  currentCategory,
  currentQuestionData,
  adaptiveMode,
  sessionStats,
  gameAreaRef,
  basketRef,
  getResponsiveValue,
  getBasketSize,
  getFontSizes,
  gameHandlers,
}) => {
  // Add useEffect to handle fruit falling off screen
  React.useEffect(() => {
    if (!gameRunning || questionAnswered) return;

    const gameArea = gameAreaRef.current;
    if (!gameArea) return;

    const checkFallingFruits = () => {
      const fruits = gameArea.querySelectorAll(".fruit");
      fruits.forEach((fruit) => {
        const fruitElement = fruit as HTMLElement;
        const rect = fruitElement.getBoundingClientRect();
        const gameAreaRect = gameArea.getBoundingClientRect();

        // Check if fruit has fallen below the game area
        if (rect.top > gameAreaRect.bottom) {
          // Fruit missed - remove it and handle the miss
          fruitElement.remove();
          if (gameHandlers.handleFruitMissed) {
            gameHandlers.handleFruitMissed();
          }
        }
      });
    };

    const interval = setInterval(checkFallingFruits, 100);
    return () => clearInterval(interval);
  }, [gameRunning, questionAnswered, gameAreaRef, gameHandlers]);

  // Question controls render function
  const renderQuestionControls = () => {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          marginTop: "10px",
          alignItems: "center",
        }}
      >
        {/* Category buttons */}
        <div
          style={{
            display: "flex",
            gap: "6px",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          {/* Category buttons would go here */}
        </div>
      </div>
    );
  };

  // Dynamic responsive styles
  const fontSizes = getFontSizes();
  const basketSize = getBasketSize();
  const padding = getResponsiveValue(10, 15, 20);
  const borderRadius = getResponsiveValue(15, 20, 25);

  const containerStyle: React.CSSProperties = {
    width: "100vw",
    height: "100vh",
    overflow: "hidden",
    fontFamily: "'Nunito', sans-serif",
    background:
      "linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4, #ffd93d, #ff9ff3)",
    backgroundSize: "300% 300%",
    animation: "rainbowShift 8s ease infinite",
    position: "relative",
    boxSizing: "border-box",
  };

  const mainContainerStyle: React.CSSProperties = {
    position: "relative",
    width: "100vw",
    height: "100vh",
    zIndex: 5,
    padding: padding + "px",
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
    maxWidth: "100vw",
  };

  const questionAreaStyle: React.CSSProperties = {
    textAlign: "center",
    background: "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(20px)",
    padding: getResponsiveValue(15, 20, 25) + "px",
    borderRadius: borderRadius + "px",
    marginBottom: isLandscape ? "0" : padding + "px",
    marginRight: isLandscape ? padding + "px" : "0",
    boxShadow:
      "0 20px 40px rgba(0, 0, 0, 0.15), 0 0 20px rgba(255, 255, 255, 0.5)",
    border: "2px solid rgba(255, 255, 255, 0.7)",
    flexShrink: 0,
    width: isLandscape ? Math.min(300, screenSize.width * 0.4) + "px" : "auto",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    maxWidth: "100%",
    boxSizing: "border-box",
  };

  const gameAreaStyle: React.CSSProperties = {
    position: "relative",
    flex: 1,
    background: "rgba(255, 255, 255, 0.1)",
    backdropFilter: "blur(15px)",
    borderRadius: borderRadius + "px",
    overflow: "hidden",
    border: "3px solid rgba(255, 255, 255, 0.4)",
    boxShadow:
      "0 15px 35px rgba(0, 0, 0, 0.1), inset 0 0 20px rgba(255, 255, 255, 0.2)",
    marginBottom: isLandscape ? "0" : padding + "px",
    touchAction: "none",
    minHeight: getResponsiveValue(250, 300, 350) + "px",
    maxWidth: "100%",
    boxSizing: "border-box",
  };

  return (
    <div style={containerStyle}>
      <link
        href="https://fonts.googleapis.com/css2?family=Fredoka+One:wght@400&family=Nunito:wght@400;600;700&display=swap"
        rel="stylesheet"
      />

      {/* Responsive particles */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 1,
          overflow: "hidden",
        }}
      >
        {Array.from({ length: getResponsiveValue(20, 30, 50) }, (_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: getResponsiveValue(6, 8, 10) + "px",
              height: getResponsiveValue(6, 8, 10) + "px",
              background: "rgba(255, 255, 255, 0.8)",
              borderRadius: "50%",
              left: Math.random() * 100 + "%",
              animation: `float 6s infinite linear ${Math.random() * 6}s`,
            }}
          />
        ))}
      </div>

      {/* Main Game Container */}
      <div style={mainContainerStyle}>
        {/* Question Area */}
        <div style={questionAreaStyle} className="w-[100%] question-area ">
          {currentQuestionData ? (
            <>
              <div
                style={{
                  fontSize: fontSizes.question + "px",
                  fontWeight: 700,
                  color: "white",
                  textShadow: "2px 2px 4px rgba(0, 0, 0, 0.1)",
                  fontFamily: "'Fredoka One', cursive",
                  wordWrap: "break-word",
                  lineHeight: "1.3",
                }}
              >
                {currentQuestionData.question}
              </div>

              <div
                style={{
                  fontSize: fontSizes.stats + "px",
                  color: "white",
                  fontWeight: 600,
                  textShadow: "1px 1px 2px rgba(0, 0, 0, 0.1)",
                  display: "flex",
                  justifyContent: "center",
                  gap: getResponsiveValue(10, 15, 20) + "px",
                  flexWrap: "wrap",
                }}
              >
                <span>⭐ Score: {score}</span>
                <span>💖 Lives: {lives}</span>
              </div>

              {/* Question generation controls */}
              {renderQuestionControls()}

              {/* <div
                style={{
                  textAlign: "center",
                  color: "#34495e",
                  fontWeight: 600,
                  fontSize: getResponsiveValue(10, 12, 14) + "px",
                  textShadow: "1px 1px 2px rgba(0, 0, 0, 0.1)",
                  marginTop: "10px",
                  wordWrap: "break-word",
                  lineHeight: "1.4",
                }}
              >
                🎯{" "}
                {isMobile
                  ? "Touch & drag to move!"
                  : "Move mouse or arrow keys to move!"}{" "}
                🎯
              </div> */}
            </>
          ) : (
            <div
              style={{
                fontSize: fontSizes.question + "px",
                fontWeight: 700,
                color: "#e74c3c",
                textAlign: "center",
              }}
            >
              📚 Loading Questions...
            </div>
          )}
        </div>

        {/* Game Area */}
        <div
          ref={gameAreaRef as React.RefObject<HTMLDivElement>}
          onMouseMove={!isMobile ? gameHandlers.handleMouseMove : undefined}
          onTouchStart={gameHandlers.handleTouchStart}
          onTouchMove={gameHandlers.handleTouchMove}
          onTouchEnd={gameHandlers.handleTouchEnd}
          style={gameAreaStyle}
        >
          {/* EXACT ORIGINAL South Indian Bamboo Basket Design */}
          <div
            ref={basketRef as React.RefObject<HTMLDivElement>}
            style={{
              position: "absolute",
              width: basketSize.width + "px",
              height: basketSize.height + "px",
              bottom: "20px",
              left: "0px",
              transform: "none",
              transition: "left 0.05s ease-out",
              willChange: "left",
              zIndex: 100,
              maxWidth: "calc(100% - 40px)",
            }}
          >
            {/* Natural bamboo basket container */}
            <div
              style={{
                width: "100%",
                height: "100%",
                position: "relative",
                borderRadius: "6px 6px 55% 55%",
                overflow: "hidden",
                filter: "drop-shadow(0 6px 12px rgba(101, 67, 33, 0.4))",
              }}
            >
              {/* Main basket body with natural bamboo texture */}
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  background: `
                  radial-gradient(ellipse at center, 
                    #D2B48C 0%, 
                    #DEB887 15%,
                    #D2B48C 30%,
                    #CD853F 45%,
                    #D2B48C 60%,
                    #DEB887 75%,
                    #BC9A6A 90%,
                    #A0826B 100%
                  )
                `,
                  borderRadius: "6px 6px 55% 55%",
                  border: getResponsiveValue(1, 2, 3) + "px solid #8B7355",
                  position: "relative",
                  boxShadow: `
                  inset 0 3px 8px rgba(210, 180, 140, 0.6),
                  inset 0 -4px 10px rgba(101, 67, 33, 0.4),
                  0 4px 12px rgba(0, 0, 0, 0.25)
                `,
                }}
              >
                {/* Natural bamboo horizontal strips */}
                {Array.from(
                  {
                    length: Math.floor(
                      basketSize.height / getResponsiveValue(7, 9, 11)
                    ),
                  },
                  (_, i) => (
                    <div
                      key={`h-${i}`}
                      style={{
                        position: "absolute",
                        top: i * getResponsiveValue(7, 9, 11) + "px",
                        left: "5%",
                        right: "5%",
                        height: getResponsiveValue(3, 4, 5) + "px",
                        background: `linear-gradient(to right, 
                        transparent 0%,
                        rgba(160, 130, 107, 0.5) 10%,
                        rgba(101, 67, 33, 0.3) 50%,
                        rgba(160, 130, 107, 0.5) 90%,
                        transparent 100%
                      )`,
                        borderRadius: "2px",
                        zIndex: 2,
                      }}
                    />
                  )
                )}

                {/* Natural bamboo vertical strips */}
                {Array.from(
                  {
                    length: Math.floor(
                      basketSize.width / getResponsiveValue(9, 11, 14)
                    ),
                  },
                  (_, i) => (
                    <div
                      key={`v-${i}`}
                      style={{
                        position: "absolute",
                        top: "8%",
                        bottom: "8%",
                        left: 8 + i * getResponsiveValue(9, 11, 14) + "px",
                        width: getResponsiveValue(2, 3, 4) + "px",
                        background: `linear-gradient(to bottom, 
                        transparent 0%,
                        rgba(139, 115, 85, 0.4) 15%,
                        rgba(101, 67, 33, 0.6) 50%,
                        rgba(139, 115, 85, 0.4) 85%,
                        transparent 100%
                      )`,
                        borderRadius: "1px",
                        zIndex: 1,
                      }}
                    />
                  )
                )}

                {/* Natural bamboo rim */}
                <div
                  style={{
                    position: "absolute",
                    top: "-1px",
                    left: "-1px",
                    right: "-1px",
                    height: getResponsiveValue(6, 9, 12) + "px",
                    background: `
                    linear-gradient(to bottom, 
                      #CD853F 0%, 
                      #DEB887 25%,
                      #D2B48C 50%, 
                      #BC9A6A 75%,
                      #A0826B 100%
                    )
                  `,
                    borderRadius:
                      getResponsiveValue(8, 12, 15) +
                      "px " +
                      getResponsiveValue(8, 12, 15) +
                      "px 4px 4px",
                    border: getResponsiveValue(1, 1, 2) + "px solid #654321",
                    boxShadow: `
                    0 2px 6px rgba(0,0,0,0.3),
                    inset 0 1px 3px rgba(222, 184, 135, 0.8),
                    inset 0 -1px 2px rgba(101, 67, 33, 0.6)
                  `,
                    zIndex: 10,
                  }}
                />

                {/* Natural bamboo rope handles */}
                <div
                  style={{
                    position: "absolute",
                    left: getResponsiveValue(-6, -9, -12) + "px",
                    top: "25%",
                    width: getResponsiveValue(4, 6, 8) + "px",
                    height: "50%",
                    background: `
                    repeating-linear-gradient(to bottom, 
                      #8B4513 0px, 
                      #A0522D 1px,
                      #CD853F 2px, 
                      #D2B48C 3px,
                      #8B4513 4px
                    )
                  `,
                    borderRadius: getResponsiveValue(3, 4, 5) + "px",
                    border: "1px solid #5D2E0A",
                    transform: "rotate(-3deg)",
                    boxShadow: "1px 2px 4px rgba(0,0,0,0.4)",
                    zIndex: 5,
                  }}
                />

                <div
                  style={{
                    position: "absolute",
                    right: getResponsiveValue(-6, -9, -12) + "px",
                    top: "25%",
                    width: getResponsiveValue(4, 6, 8) + "px",
                    height: "50%",
                    background: `
                    repeating-linear-gradient(to bottom, 
                      #8B4513 0px, 
                      #A0522D 1px,
                      #CD853F 2px, 
                      #D2B48C 3px,
                      #8B4513 4px
                    )
                  `,
                    borderRadius: getResponsiveValue(3, 4, 5) + "px",
                    border: "1px solid #5D2E0A",
                    transform: "rotate(3deg)",
                    boxShadow: "-1px 2px 4px rgba(0,0,0,0.4)",
                    zIndex: 5,
                  }}
                />

                {/* Natural interior shadow */}
                <div
                  style={{
                    position: "absolute",
                    top: "25%",
                    left: "10%",
                    right: "10%",
                    bottom: "15%",
                    background: `
                    radial-gradient(ellipse 80% 40% at center top, 
                      transparent 0%, 
                      rgba(0,0,0,0.08) 50%, 
                      rgba(101, 67, 33, 0.2) 80%,
                      rgba(0,0,0,0.3) 100%
                    )
                  `,
                    borderRadius: "0 0 45% 45%",
                    pointerEvents: "none",
                    zIndex: 3,
                  }}
                />

                {/* Natural bamboo grain highlights */}
                <div
                  style={{
                    position: "absolute",
                    top: "15%",
                    left: "20%",
                    width: "60%",
                    height: "20%",
                    background: `
                    radial-gradient(ellipse 60% 30% at center top, 
                      rgba(222, 184, 135, 0.4) 0%, 
                      rgba(210, 180, 140, 0.3) 40%,
                      rgba(205, 133, 63, 0.2) 70%,
                      transparent 100%
                    )
                  `,
                    borderRadius: "40% 40% 15% 15%",
                    pointerEvents: "none",
                    zIndex: 4,
                  }}
                />

                {/* Natural bamboo node marks */}
                {Array.from({ length: 2 }, (_, i) => (
                  <div
                    key={`node-${i}`}
                    style={{
                      position: "absolute",
                      left: 25 + i * 30 + "%",
                      top: 40 + i * 20 + "%",
                      width: getResponsiveValue(2, 3, 4) + "px",
                      height: getResponsiveValue(1, 2, 3) + "px",
                      background: "rgba(101, 67, 33, 0.6)",
                      borderRadius: "50%",
                      zIndex: 6,
                      boxShadow: "inset 0 1px 1px rgba(0,0,0,0.4)",
                    }}
                  />
                ))}

                {/* Natural texture overlay */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: `
                    repeating-linear-gradient(45deg,
                      transparent 0px,
                      rgba(101, 67, 33, 0.03) 1px,
                      transparent 2px,
                      rgba(139, 115, 85, 0.02) 3px,
                      transparent 4px
                    )
                  `,
                    pointerEvents: "none",
                    zIndex: 7,
                    borderRadius: "6px 6px 55% 55%",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Responsive Message */}
        {showMessage && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%) scale(1)",
              fontSize: fontSizes.message + "px",
              fontWeight: "bold",
              padding:
                getResponsiveValue(15, 20, 25) +
                "px " +
                getResponsiveValue(20, 30, 40) +
                "px",
              borderRadius: getResponsiveValue(15, 18, 20) + "px",
              textAlign: "center",
              zIndex: 1000,
              fontFamily: "'Fredoka One', cursive",
              background:
                messageType === "correct"
                  ? "linear-gradient(45deg, #27ae60, #2ecc71)"
                  : "linear-gradient(45deg, #e74c3c, #c0392b)",
              color: "white",
              boxShadow:
                messageType === "correct"
                  ? "0 10px 30px rgba(39, 174, 96, 0.4)"
                  : "0 10px 30px rgba(231, 76, 60, 0.4)",
              maxWidth: "calc(100vw - 40px)",
              wordWrap: "break-word",
              lineHeight: "1.2",
              boxSizing: "border-box",
            }}
          >
            {messageText}
          </div>
        )}

        {/* Responsive Game Over */}
        {showGameOver && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0, 0, 0, 0.9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              color: "white",
              fontSize: fontSizes.gameOver + "px",
              zIndex: 1000,
              fontFamily: "'Fredoka One', cursive",
              backdropFilter: "blur(10px)",
              padding: padding + "px",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                padding: getResponsiveValue(20, 30, 40) + "px",
                borderRadius: borderRadius + "px",
                textAlign: "center",
                maxWidth: "calc(100vw - 40px)",
                boxSizing: "border-box",
              }}
            >
              <div style={{ marginBottom: "20px", wordWrap: "break-word" }}>
                🎮 Game Over! 🎮
              </div>
              <div style={{ marginBottom: "25px", wordWrap: "break-word" }}>
                🏆 Final Score: {score} 🏆
              </div>
              <div
                style={{
                  display: "flex",
                  gap: "15px",
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                <button
                  onClick={gameHandlers.restartGame}
                  style={{
                    padding:
                      getResponsiveValue(12, 15, 20) +
                      "px " +
                      getResponsiveValue(20, 30, 40) +
                      "px",
                    fontSize: getResponsiveValue(14, 16, 20) + "px",
                    background: "linear-gradient(45deg, #27ae60, #2ecc71)",
                    color: "white",
                    border: "none",
                    borderRadius: getResponsiveValue(12, 15, 15) + "px",
                    cursor: "pointer",
                    fontWeight: "bold",
                    fontFamily: "'Fredoka One', cursive",
                    boxShadow: "0 8px 20px rgba(39, 174, 96, 0.4)",
                    minHeight: "44px",
                    minWidth: "44px",
                    touchAction: "manipulation",
                  }}
                >
                  🚀 Play Again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* **NEW: Responsive Congratulations Modal - Added after completing all 15 questions** */}
        {showCongratulations && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0, 0, 0, 0.9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              color: "white",
              fontSize: fontSizes.gameOver + "px",
              zIndex: 1000,
              fontFamily: "'Fredoka One', cursive",
              backdropFilter: "blur(10px)",
              padding: padding + "px",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                background:
                  "linear-gradient(135deg, rgba(39, 174, 96, 0.2), rgba(46, 204, 113, 0.2))",
                border: "2px solid rgba(39, 174, 96, 0.4)",
                padding: getResponsiveValue(20, 30, 40) + "px",
                borderRadius: borderRadius + "px",
                textAlign: "center",
                maxWidth: "calc(100vw - 40px)",
                boxSizing: "border-box",
                boxShadow: "0 20px 40px rgba(39, 174, 96, 0.3)",
              }}
            >
              <div
                style={{
                  marginBottom: "25px",
                  wordWrap: "break-word",
                  fontSize: fontSizes.gameOver + "px",
                  textShadow: "2px 2px 4px rgba(0,0,0,0.6)",
                }}
              >
                🎉 Congratulations! 🎉
              </div>
              <div
                style={{
                  marginBottom: "20px",
                  wordWrap: "break-word",
                  fontSize: getResponsiveValue(14, 16, 20) + "px",
                  color: "#ffd700",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.4)",
                }}
              >
                🏆 You completed all questions! 🏆
              </div>
              <div
                style={{
                  marginBottom: "25px",
                  wordWrap: "break-word",
                  fontSize: getResponsiveValue(16, 18, 22) + "px",
                  color: "#2ecc71",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.4)",
                }}
              >
                ⭐ Final Score: {score} ⭐
              </div>
              <div
                style={{
                  display: "flex",
                  gap: "15px",
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                <button
                  onClick={gameHandlers.restartGame}
                  style={{
                    padding:
                      getResponsiveValue(12, 15, 20) +
                      "px " +
                      getResponsiveValue(20, 30, 40) +
                      "px",
                    fontSize: getResponsiveValue(14, 16, 20) + "px",
                    background: "linear-gradient(45deg, #27ae60, #2ecc71)",
                    color: "white",
                    border: "none",
                    borderRadius: getResponsiveValue(12, 15, 15) + "px",
                    cursor: "pointer",
                    fontWeight: "bold",
                    fontFamily: "'Fredoka One', cursive",
                    boxShadow: "0 8px 20px rgba(39, 174, 96, 0.4)",
                    minHeight: "44px",
                    minWidth: "44px",
                    touchAction: "manipulation",
                    textShadow: "1px 1px 2px rgba(0,0,0,0.3)",
                    transition: "all 0.3s ease",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow =
                      "0 12px 25px rgba(39, 174, 96, 0.5)";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = "translateY(0px)";
                    e.currentTarget.style.boxShadow =
                      "0 8px 20px rgba(39, 174, 96, 0.4)";
                  }}
                >
                  🚀 Play Again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Responsive Instructions */}
        {showInstructions && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "rgba(0, 0, 0, 0.8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 2000,
              color: "white",
              fontFamily: "'Fredoka One', cursive",
              textAlign: "center",
              padding: padding + "px",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                padding: getResponsiveValue(20, 30, 40) + "px",
                borderRadius: borderRadius + "px",
                backdropFilter: "blur(10px)",
                maxWidth: Math.min(500, screenSize.width - 40) + "px",
                maxHeight: "90vh",
                overflow: "auto",
                boxSizing: "border-box",
              }}
            >
              <h2
                style={{
                  marginBottom: "20px",
                  color: "#ffd700",
                  fontSize: getResponsiveValue(18, 20, 24) + "px",
                  wordWrap: "break-word",
                }}
              >
                🧺 Quiz Basket Game 🧺
              </h2>

              <div
                style={{
                  fontSize: getResponsiveValue(12, 14, 16) + "px",
                  lineHeight: "1.4",
                }}
              >
                <p style={{ marginBottom: "12px" }}>
                  📚 Questions from static database!
                </p>
                <p style={{ marginBottom: "12px" }}>🔄 Shuffle for variety!</p>
                <p style={{ marginBottom: "12px" }}>
                  🖱️ Move your mouse to control the basket
                </p>
                <p style={{ marginBottom: "12px" }}>
                  📱 On mobile, touch and drag to move
                </p>
                <p style={{ marginBottom: "12px" }}>
                  ⬅️➡️ Or use arrow keys to move left/right
                </p>
                <p style={{ marginBottom: "12px" }}>
                  🎯 Catch the fruit with the correct answer
                </p>
                <p style={{ marginBottom: "12px" }}>
                  ❌ Wrong answers cost you a life!
                </p>
                <p style={{ marginBottom: "12px" }}>
                  💖 Game ends when you run out of lives!
                </p>
                <p style={{ marginBottom: "12px" }}>
                  🔄 Choose categories or shuffle questions!
                </p>
                <p style={{ marginBottom: "12px" }}>
                  ⏰ If you miss a fruit, you lose a life!
                </p>
                <p
                  style={{
                    marginBottom: "15px",
                    fontSize: getResponsiveValue(10, 12, 14) + "px",
                    color: "#ffd700",
                  }}
                >
                  🔍 Fruits resize based on answer length!
                </p>
              </div>

              <button
                onClick={() => gameHandlers.setShowInstructions(false)}
                style={{
                  padding:
                    getResponsiveValue(10, 12, 15) +
                    "px " +
                    getResponsiveValue(20, 25, 30) +
                    "px",
                  fontSize: getResponsiveValue(12, 14, 18) + "px",
                  background: "#27ae60",
                  color: "white",
                  border: "none",
                  borderRadius: getResponsiveValue(8, 10, 10) + "px",
                  cursor: "pointer",
                  fontFamily: "'Fredoka One', cursive",
                  marginTop: "20px",
                  minHeight: "44px",
                  minWidth: "44px",
                  touchAction: "manipulation",
                }}
              >
                🚀 Start Playing!
              </button>
            </div>
          </div>
        )}
      </div>

      {/* EXACT ORIGINAL CSS Animations */}
      <style jsx>{`
        @keyframes rainbowShift {
          0% {
            background-position: 0% 50%;
          }
          25% {
            background-position: 50% 100%;
          }
          50% {
            background-position: 100% 50%;
          }
          75% {
            background-position: 50% 0%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        @keyframes float {
          0% {
            transform: translateY(100vh) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(-100px) rotate(360deg);
            opacity: 0;
          }
        }

        .fruit {
          position: absolute;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          color: white;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.6);
          text-align: center;
          padding: ${getResponsiveValue(4, 5, 6)}px;
          font-family: "Fredoka One", cursive;
          border: ${getResponsiveValue(2, 3, 4)}px solid
            rgba(255, 255, 255, 0.6);
          z-index: 10;
          top: -100px;
          transform: translateZ(0);
          backface-visibility: hidden;
          max-width: calc(100vw - ${getResponsiveValue(40, 60, 80)}px);
          box-sizing: border-box;
          word-wrap: break-word;
          overflow-wrap: break-word;
          pointer-events: none !important;
          user-select: none !important;
          -webkit-user-select: none !important;
          -moz-user-select: none !important;
          -ms-user-select: none !important;
          touch-action: none !important;
          -webkit-touch-callout: none !important;
          -webkit-user-drag: none !important;
          -webkit-tap-highlight-color: transparent !important;
        }

        .apple {
          background: radial-gradient(
            circle at 30% 30%,
            #ff6b6b,
            #e55656,
            #cc4444
          );
          box-shadow: 0 8px 20px rgba(255, 107, 107, 0.6);
        }

        .orange {
          background: radial-gradient(
            circle at 30% 30%,
            #ffa500,
            #ff8c00,
            #cc8400
          );
          box-shadow: 0 8px 20px rgba(255, 165, 0, 0.6);
        }

        .banana {
          background: radial-gradient(
            circle at 30% 30%,
            #ffeb3b,
            #ffd600,
            #ccbc00
          );
          box-shadow: 0 8px 20px rgba(255, 235, 59, 0.6);
          color: #333;
          text-shadow: 1px 1px 2px rgba(255, 255, 255, 0.8);
        }

        .grape {
          background: radial-gradient(
            circle at 30% 30%,
            #9c27b0,
            #8e24aa,
            #7b1fa2
          );
          box-shadow: 0 8px 20px rgba(156, 39, 176, 0.6);
        }

        .catch-effect {
          position: absolute;
          width: ${getResponsiveValue(20, 25, 30)}px;
          height: ${getResponsiveValue(20, 25, 30)}px;
          background: radial-gradient(circle, #ffd700, #ffed4e);
          border-radius: 50%;
          pointer-events: none;
          animation: sparkle 1s ease-out forwards;
          z-index: 200;
        }

        @keyframes sparkle {
          0% {
            transform: scale(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: scale(3) rotate(360deg);
            opacity: 0;
          }
        }

        @media screen and (max-width: 480px) {
          .fruit {
            font-size: ${getResponsiveValue(8, 10, 12)}px !important;
            padding: 3px !important;
            border-width: 2px !important;
          }
        }

        @media screen and (max-width: 320px) {
          .fruit {
            font-size: 7px !important;
            padding: 2px !important;
            border-width: 1px !important;
            max-width: calc(100vw - 20px) !important;
          }
        }

        @media screen and (orientation: landscape) and (max-height: 500px) {
          .fruit {
            font-size: ${getResponsiveValue(7, 9, 11)}px !important;
          }
        }

        @media screen and (-webkit-min-device-pixel-ratio: 2) {
          .fruit {
            border-width: ${Math.max(
              1,
              getResponsiveValue(1, 2, 3)
            )}px !important;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }

        * {
          max-width: 100vw;
          box-sizing: border-box;
        }
      `}</style>

      {/* COMPLETE GLOBAL CSS INTEGRATED */}
      <style>
        {`
/**
 * Responsive Basket Catching Game Styles
 * Optimized for all screen sizes and devices
 * Mobile-first approach with progressive enhancement
 */

@import url('https://fonts.googleapis.com/css2?family=Fredoka+One:wght@400&family=Nunito:wght@400;600;700&display=swap');

/* ===== CSS CUSTOM PROPERTIES FOR RESPONSIVE DESIGN ===== */
:root {
  /* Responsive font sizes */
  --font-xs: clamp(8px, 2vw, 10px);
  --font-sm: clamp(10px, 2.5vw, 12px);
  --font-md: clamp(12px, 3vw, 16px);
  --font-lg: clamp(16px, 4vw, 20px);
  --font-xl: clamp(20px, 5vw, 28px);
  --font-xxl: clamp(28px, 7vw, 40px);
  
  /* Responsive spacing */
  --space-xs: clamp(2px, 0.5vw, 4px);
  --space-sm: clamp(4px, 1vw, 8px);
  --space-md: clamp(8px, 2vw, 12px);
  --space-lg: clamp(12px, 3vw, 20px);
  --space-xl: clamp(20px, 5vw, 28px);
  --space-xxl: clamp(28px, 7vw, 40px);
  
  /* Responsive border radius */
  --radius-sm: clamp(4px, 1vw, 8px);
  --radius-md: clamp(8px, 2vw, 12px);
  --radius-lg: clamp(12px, 3vw, 16px);
  --radius-xl: clamp(16px, 4vw, 24px);
  
  /* Responsive container sizes */
  --container-padding: clamp(5px, 2vw, 15px);
  --max-content-width: min(100vw - var(--container-padding) * 2, 1200px);
  
  /* Game-specific responsive values */
  --basket-width: clamp(60px, 12vw, 120px);
  --basket-height: clamp(30px, 6vw, 60px);
  --fruit-size-base: clamp(40px, 8vw, 70px);
  --fruit-size-max: clamp(80px, 16vw, 140px);
  
  /* Animation durations */
  --anim-fast: 0.15s;
  --anim-normal: 0.3s;
  --anim-slow: 0.6s;
  
  /* Color system */
  --color-primary: #4ecdc4;
  --color-secondary: #ff6b6b;
  --color-success: #27ae60;
  --color-error: #e74c3c;
  --color-warning: #f39c12;
  --color-info: #3498db;
  
  /* Background gradients */
  --bg-rainbow: linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4, #ffd93d, #ff9ff3);
  --bg-glass: rgba(255, 255, 255, 0.1);
  --bg-glass-strong: rgba(255, 255, 255, 0.95);
  
  /* Shadow system */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.1);
  --shadow-md: 0 2px 8px rgba(0, 0, 0, 0.15);
  --shadow-lg: 0 4px 12px rgba(0, 0, 0, 0.2);
  --shadow-xl: 0 8px 24px rgba(0, 0, 0, 0.25);
  
  /* Z-index system */
  --z-background: 1;
  --z-game-elements: 10;
  --z-ui: 100;
  --z-basket: 150;
  --z-effects: 200;
  --z-messages: 1000;
  --z-overlays: 2000;
}

/* ===== CORE RESET & BASE STYLES ===== */
*,
*::before,
*::after {
  box-sizing: border-box !important;
  margin: 0;
  padding: 0;
}

html {
  font-size: 16px;
  -webkit-text-size-adjust: 100%;
  -ms-text-size-adjust: 100%;
  scroll-behavior: smooth;
  overflow-x: hidden !important;
  width: 100% !important;
  height: 100vh !important;
  max-width: 100vw !important;
  max-height: 100vh !important;
}

body {
  font-family: 'Nunito', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: var(--bg-rainbow);
  background-size: 400% 400%;
  animation: ultraRainbow 12s ease infinite;
  position: relative;
  width: 100% !important;
  height: 100vh !important;
  max-height: 100vh !important;
  overflow-x: hidden !important;
  overflow-y: auto !important;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  max-width: 100vw !important;
}

/* Remove tap highlights and improve touch */
* {
  -webkit-tap-highlight-color: transparent !important;
  -webkit-touch-callout: none !important;
  touch-action: manipulation !important;
}

/* Allow text selection for specific elements */
.question-text,
.instruction-item,
.message-content,
.game-over-title,
.final-score {
  -webkit-user-select: text !important;
  -moz-user-select: text !important;
  -ms-user-select: text !important;
  user-select: text !important;
}

/* ===== CRITICAL MOBILE OVERFLOW PREVENTION ===== */
html, body {
  overflow-x: hidden !important;
  width: 100% !important;
  max-width: 100vw !important;
  box-sizing: border-box !important;
}

#__next, #root, .main-container {
  max-width: 100vw !important;
  overflow-x: hidden !important;
  width: 100% !important;
  box-sizing: border-box !important;
}

/* Force ALL elements to respect viewport width */
* {
  max-width: 100vw !important;
  box-sizing: border-box !important;
}

/* Enhanced text overflow prevention */
h1, h2, h3, h4, h5, h6, p, div, span, button {
  word-wrap: break-word !important;
  word-break: break-word !important;
  hyphens: auto !important;
  overflow-wrap: break-word !important;
  -webkit-hyphens: auto !important;
  -ms-hyphens: auto !important;
}

/* ===== RESPONSIVE ANIMATIONS ===== */
@keyframes ultraRainbow {
  0%, 100% { background-position: 0% 50%; }
  25% { background-position: 100% 50%; }
  50% { background-position: 100% 100%; }
  75% { background-position: 0% 100%; }
}

@keyframes particleFloat {
  0% {
    transform: translateY(100vh) rotate(0deg) scale(0);
    opacity: 0;
  }
  10% {
    opacity: 1;
    transform: translateY(90vh) rotate(36deg) scale(1);
  }
  90% {
    opacity: 1;
    transform: translateY(10vh) rotate(324deg) scale(1);
  }
  100% {
    transform: translateY(-10vh) rotate(360deg) scale(0);
    opacity: 0;
  }
}

@keyframes shapeFloat {
  0%, 100% { transform: translateY(-30px) rotate(0deg); }
  50% { transform: translateY(-80px) rotate(180deg); }
}

@keyframes shimmer {
  0%, 100% { transform: translateX(-100%); }
  50% { transform: translateX(100%); }
}

@keyframes basketGlow {
  0% { 
    box-shadow: 
      0 8px 16px rgba(0, 0, 0, 0.3),
      inset 0 -5px 10px rgba(0, 0, 0, 0.15),
      inset 0 3px 8px rgba(255, 255, 255, 0.3),
      0 0 12px rgba(210, 180, 140, 0.4);
  }
  100% { 
    box-shadow: 
      0 8px 16px rgba(0, 0, 0, 0.3),
      inset 0 -5px 10px rgba(0, 0, 0, 0.15),
      inset 0 3px 8px rgba(255, 255, 255, 0.3),
      0 0 18px rgba(210, 180, 140, 0.6);
  }
}

@keyframes fruitEntry {
  0% {
    transform: scale(0) rotate(-180deg);
    opacity: 0;
  }
  60% {
    transform: scale(1.1) rotate(5deg);
  }
  100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
}

@keyframes ultraSparkle {
  0% {
    transform: scale(0) rotate(0deg);
    opacity: 1;
  }
  50% {
    transform: scale(1.5) rotate(180deg);
    opacity: 0.8;
  }
  100% {
    transform: scale(3) rotate(360deg);
    opacity: 0;
  }
}

@keyframes messagePopIn {
  0% {
    transform: translate(-50%, -50%) scale(0) rotate(-90deg);
    opacity: 0;
  }
  100% {
    transform: translate(-50%, -50%) scale(1) rotate(0deg);
    opacity: 1;
  }
}

@keyframes gameOverFadeIn {
  0% {
    opacity: 0;
    backdrop-filter: blur(0px);
  }
  100% {
    opacity: 1;
    backdrop-filter: blur(10px);
  }
}

@keyframes instructionsFadeIn {
  0% {
    opacity: 0;
    backdrop-filter: blur(0px);
  }
  100% {
    opacity: 1;
    backdrop-filter: blur(8px);
  }
}

/* ===== BACKGROUND ELEMENTS ===== */
.particles-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: var(--z-background);
  overflow: hidden;
}

.particle {
  position: absolute;
  width: var(--space-xs);
  height: var(--space-xs);
  background: radial-gradient(circle, rgba(255,255,255,0.8), transparent);
  border-radius: 50%;
  animation: particleFloat linear infinite;
  will-change: transform;
}

.bg-elements {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: calc(var(--z-background) + 1);
  overflow: hidden;
}

.floating-shape {
  position: absolute;
  width: clamp(40px, 8vw, 80px);
  height: clamp(40px, 8vw, 80px);
  background: radial-gradient(circle, rgba(255,255,255,0.08), transparent);
  border-radius: 50%;
  animation: shapeFloat 15s ease-in-out infinite;
  top: 50%;
  will-change: transform;
}

/* ===== MAIN LAYOUT ===== */
.main-container {
  position: relative;
  width: 100vw !important;
  height: 100vh !important;
  max-height: 100vh !important;
  z-index: var(--z-game-elements);
  padding: var(--container-padding);
  display: flex;
  flex-direction: column;
  max-width: 100vw !important;
  overflow-x: hidden !important;
  overflow-y: auto;
  box-sizing: border-box !important;
  min-height: 100vh;
  min-height: -webkit-fill-available;
}

/* ===== QUESTION AREA ===== */
.question-area {
  background: white !important;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  margin-bottom: var(--space-md);
  box-shadow: var(--shadow-lg), inset 0 1px 0 rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
  width:100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
  flex-shrink: 0;
}

.question-area::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  
  animation: shimmer 2s ease-in-out infinite;
}

.question-header {
  display: flex;
  align-items: center;
  margin-bottom: var(--space-md);
}

.level-indicator {
  flex: 1;
}

.level-text {
  font-family: 'Fredoka One', cursive;
  font-size: var(--font-md);
  color: #c0392b;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.2);
  display: block;
  margin-bottom: var(--space-sm);
  line-height: 1.2;
}

.progress-bar {
  width: 100%;
  height: var(--space-sm);
  background: rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-secondary), var(--color-primary));
  border-radius: var(--radius-sm);
  transition: width 0.4s ease;
}

.question-text {
  font-family: 'Fredoka One', cursive;
  font-size: var(--font-lg);
  color: #2c3e50;
  text-align: center;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
  margin: var(--space-md) 0;
  line-height: 1.3;
  word-wrap: break-word !important;
  word-break: break-word !important;
  hyphens: auto !important;
  overflow-wrap: break-word !important;
  max-width: 100% !important;
}

.stats-container {
  display: flex;
  justify-content: center;
  gap: var(--space-md);
  margin: var(--space-lg) 0;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  background: rgba(255, 255, 255, 0.2);
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-md);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: var(--shadow-sm);
  flex-shrink: 0;
}

.stat-icon {
  font-size: var(--font-sm);
}

.stat-value {
  font-family: 'Fredoka One', cursive;
  font-size: var(--font-sm);
  color: #2c3e50;
  text-shadow: 1px 1px 1px rgba(0,0,0,0.1);
}

.controls-hint {
  text-align: center;
  margin-top: var(--space-md);
}

.hint-text {
  font-family: 'Nunito', sans-serif;
  font-size: var(--font-xs);
  color: #34495e;
  text-shadow: 1px 1px 1px rgba(0,0,0,0.1);
  font-weight: 600;
  word-wrap: break-word !important;
  overflow-wrap: break-word !important;
  line-height: 1.3;
  max-width: 100% !important;
}

/* ===== GAME AREA ===== */
.game-area {
  flex: 1;
  background: var(--bg-glass);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  border-radius: var(--radius-lg);
  border: 2px solid rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
  box-shadow: var(--shadow-lg), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  max-height: calc(100vh - 180px);
  touch-action: none !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}

/* ===== ENHANCED RESPONSIVE BASKET ===== */
.enhanced-basket {
  position: absolute;
  bottom: var(--space-md);
  left: 0;
  width: var(--basket-width);
  height: var(--basket-height);
  z-index: var(--z-basket);
  transition: left 0.04s ease-out;
  max-width: calc(100vw - 40px) !important;
}

.basket-body {
  width: 100%;
  height: 100%;
  position: relative;
  background: linear-gradient(135deg, 
    #D2B48C 0%, 
    #DEB887 25%, 
    #F5DEB3 50%, 
    #DEB887 75%, 
    #D2B48C 100%);
  border-radius: 0 0 50% 50%;
  border: clamp(1px, 0.3vw, 2px) solid #8B7355;
  box-shadow: 
    0 8px 16px rgba(0, 0, 0, 0.3),
    inset 0 -5px 10px rgba(0, 0, 0, 0.15),
    inset 0 3px 8px rgba(255, 255, 255, 0.3),
    0 0 12px rgba(210, 180, 140, 0.4);
  animation: basketGlow 1.5s ease-in-out infinite alternate;
}

.basket-rim {
  position: absolute;
  top: clamp(-2px, -0.3vw, -3px);
  left: clamp(-2px, -0.3vw, -3px);
  right: clamp(-2px, -0.3vw, -3px);
  height: clamp(4px, 1vw, 8px);
  background: linear-gradient(135deg, 
    #8B7355 0%, 
    #A0826B 30%, 
    #D2B48C 50%, 
    #A0826B 70%, 
    #8B7355 100%);
  border-radius: var(--radius-sm) var(--radius-sm) 3px 3px;
  border: 1px solid #6B5B47;
  box-shadow: var(--shadow-sm);
}

.basket-handle-left, 
.basket-handle-right {
  position: absolute;
  top: 25%;
  width: clamp(4px, 1vw, 8px);
  height: 50%;
  background: linear-gradient(to bottom, 
    #A0826B 0%, 
    #D2B48C 30%, 
    #DEB887 50%, 
    #A0826B 80%, 
    #8B7355 100%);
  border-radius: clamp(2px, 0.5vw, 4px);
  border: 1px solid #6B5B47;
  box-shadow: var(--shadow-sm);
}

.basket-handle-left {
  left: clamp(-6px, -1.5vw, -10px);
  transform: rotate(-5deg);
}

.basket-handle-right {
  right: clamp(-6px, -1.5vw, -10px);
  transform: rotate(5deg);
}

.basket-interior-shadow {
  position: absolute;
  top: 12%;
  left: 8%;
  right: 8%;
  bottom: 8%;
  background: radial-gradient(ellipse at center top, 
    transparent 0%, 
    rgba(0,0,0,0.1) 40%, 
    rgba(0,0,0,0.2) 90%);
  border-radius: 0 0 35% 35%;
}

.basket-highlight {
  position: absolute;
  top: 8%;
  left: 18%;
  width: 64%;
  height: 25%;
  background: linear-gradient(to bottom, 
    rgba(255,255,255,0.4) 0%, 
    rgba(245, 222, 179, 0.2) 30%,
    transparent 100%);
  border-radius: 50% 50% 0 0;
}

.basket-texture {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    repeating-linear-gradient(0deg,
      transparent 0px, transparent 2px,
      rgba(139, 115, 85, 0.15) 2px, rgba(139, 115, 85, 0.15) 3px),
    repeating-linear-gradient(90deg,
      transparent 0px, transparent 3px,
      rgba(139, 115, 85, 0.1) 3px, rgba(139, 115, 85, 0.1) 4px);
  border-radius: 0 0 50% 50%;
  pointer-events: none;
}

/* ===== RESPONSIVE FRUIT STYLES ===== */
.fruit {
  position: absolute;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: white;
  text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.5);
  text-align: center;
  padding: var(--space-xs);
  font-family: 'Fredoka One', cursive;
  border: clamp(1px, 0.3vw, 3px) solid rgba(255, 255, 255, 0.6);
  z-index: var(--z-game-elements);
  top: -100px;
  transform: translateZ(0);
  backface-visibility: hidden;
  animation: fruitEntry 0.5s ease-out;
  transition: transform var(--anim-fast) ease, filter var(--anim-fast) ease;
  max-width: calc(100vw - 30px) !important;
  box-sizing: border-box !important;
  word-wrap: break-word !important;
  overflow-wrap: break-word !important;
  font-size: var(--font-xs);
  line-height: 1.1;
  pointer-events: none !important;
  user-select: none !important;
  -webkit-user-select: none !important;
  touch-action: none !important;
}

.fruit:hover {
  transform: scale(1.05) rotate(3deg);
  filter: brightness(1.1);
}

.apple {
  background: 
    radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.3) 0%, transparent 40%),
    radial-gradient(circle at 30% 30%, #ff6b6b, #e55656, #cc4444);
  box-shadow: 
    0 6px 12px rgba(255, 107, 107, 0.4),
    inset -3px -3px 6px rgba(0,0,0,0.15),
    inset 3px 3px 6px rgba(255,255,255,0.2);
}

.orange {
  background: 
    radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.3) 0%, transparent 40%),
    radial-gradient(circle at 30% 30%, #ffa500, #ff8c00, #cc8400);
  box-shadow: 
    0 6px 12px rgba(255, 165, 0, 0.4),
    inset -3px -3px 6px rgba(0,0,0,0.15),
    inset 3px 3px 6px rgba(255,255,255,0.2);
}

.banana {
  background: 
    radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.5) 0%, transparent 40%),
    radial-gradient(circle at 30% 30%, #ffeb3b, #ffd600, #ccbc00);
  box-shadow: 
    0 6px 12px rgba(255, 235, 59, 0.4),
    inset -3px -3px 6px rgba(0,0,0,0.08),
    inset 3px 3px 6px rgba(255,255,255,0.4);
  color: #333 !important;
  text-shadow: 1px 1px 2px rgba(255, 255, 255, 0.6) !important;
}

.grape {
  background: 
    radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.25) 0%, transparent 40%),
    radial-gradient(circle at 30% 30%, #9c27b0, #8e24aa, #7b1fa2);
  box-shadow: 
    0 6px 12px rgba(156, 39, 176, 0.4),
    inset -3px -3px 6px rgba(0,0,0,0.2),
    inset 3px 3px 6px rgba(255,255,255,0.15);
}

/* ===== CATCH EFFECTS ===== */
.catch-effect {
  position: absolute;
  width: clamp(12px, 3vw, 20px);
  height: clamp(12px, 3vw, 20px);
  border-radius: 50%;
  pointer-events: none;
  animation: ultraSparkle 1.5s ease-out forwards;
  z-index: var(--z-effects);
  max-width: calc(100vw - 40px) !important;
}

/* ===== RESPONSIVE MESSAGE STYLES ===== */
.message-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: var(--z-messages);
  animation: messagePopIn 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  max-width: calc(100vw - 20px) !important;
  box-sizing: border-box !important;
}

.message-content {
  padding: var(--space-md) var(--space-lg);
  border-radius: var(--radius-md);
  font-family: 'Fredoka One', cursive;
  font-size: var(--font-md);
  font-weight: bold;
  text-align: center;
  color: white;
  position: relative;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255,255,255,0.2);
  word-wrap: break-word !important;
  word-break: break-word !important;
  hyphens: auto !important;
  overflow-wrap: break-word !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
  line-height: 1.2;
}

.message-overlay.correct .message-content {
  background: linear-gradient(135deg, 
    rgba(39, 174, 96, 0.9), 
    rgba(46, 204, 113, 0.9));
  box-shadow: 
    0 12px 24px rgba(39, 174, 96, 0.3),
    inset 0 1px 0 rgba(255,255,255,0.2);
}

.message-overlay.wrong .message-content {
  background: linear-gradient(135deg, 
    rgba(231, 76, 60, 0.9), 
    rgba(192, 57, 43, 0.9));
  box-shadow: 
    0 12px 24px rgba(231, 76, 60, 0.3),
    inset 0 1px 0 rgba(255,255,255,0.2);
}

/* ===== RESPONSIVE GAME OVER STYLES ===== */
.game-over-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: var(--z-overlays);
  animation: gameOverFadeIn 0.6s ease;
  padding: var(--container-padding);
  box-sizing: border-box !important;
}

.game-over-content {
  text-align: center;
  color: white;
  font-family: 'Fredoka One', cursive;
  background: var(--bg-glass);
  padding: var(--space-xl);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: var(--shadow-xl);
  max-width: calc(100vw - 20px) !important;
  max-height: 85vh;
  overflow-y: auto;
  box-sizing: border-box !important;
}

.game-over-title {
  font-size: var(--font-xl);
  margin-bottom: var(--space-md);
  text-shadow: 2px 2px 4px rgba(0,0,0,0.4);
  word-wrap: break-word !important;
  overflow-wrap: break-word !important;
  line-height: 1.2;
  max-width: 100% !important;
}

.final-score {
  font-size: var(--font-lg);
  margin-bottom: var(--space-lg);
  color: #ffd700;
  text-shadow: 1px 1px 3px rgba(0,0,0,0.4);
  word-wrap: break-word !important;
  overflow-wrap: break-word !important;
  line-height: 1.2;
  max-width: 100% !important;
}

.restart-btn {
  padding: var(--space-sm) var(--space-lg);
  font-size: var(--font-sm);
  background: linear-gradient(135deg, var(--color-success), #2ecc71);
  color: white;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-weight: bold;
  font-family: 'Fredoka One', cursive;
  box-shadow: 
    0 6px 15px rgba(39, 174, 96, 0.3),
    inset 0 1px 0 rgba(255,255,255,0.2);
  transition: all var(--anim-normal) ease;
  position: relative;
  overflow: hidden;
  min-height: 44px !important;
  min-width: 44px !important;
  touch-action: manipulation !important;
}

.restart-btn:hover {
  transform: translateY(-2px);
  box-shadow: 
    0 8px 20px rgba(39, 174, 96, 0.4),
    inset 0 1px 0 rgba(255,255,255,0.2);
}

.restart-btn:active {
  transform: translateY(0);
}

/* ===== RESPONSIVE INSTRUCTIONS STYLES ===== */
.instructions-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: var(--z-overlays);
  animation: instructionsFadeIn 0.5s ease;
  padding: var(--container-padding);
  box-sizing: border-box !important;
}

.instructions-content {
  background: var(--bg-glass);
  padding: var(--space-lg);
  border-radius: var(--radius-md);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  max-width: min(500px, calc(100vw - 20px));
  text-align: center;
  color: white;
  box-shadow: var(--shadow-xl);
  max-height: 85vh;
  overflow-y: auto;
  box-sizing: border-box !important;
}

.instructions-title {
  font-family: 'Fredoka One', cursive;
  font-size: var(--font-lg);
  color: #ffd700;
  margin-bottom: var(--space-lg);
  text-shadow: 1px 1px 3px rgba(0,0,0,0.4);
  word-wrap: break-word !important;
  overflow-wrap: break-word !important;
  line-height: 1.2;
  max-width: 100% !important;
}

.instructions-list {
  margin-bottom: var(--space-lg);
}

.instruction-item {
  font-family: 'Nunito', sans-serif;
  font-size: var(--font-xs);
  margin-bottom: var(--space-sm);
  text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
  font-weight: 600;
  word-wrap: break-word !important;
  word-break: break-word !important;
  hyphens: auto !important;
  overflow-wrap: break-word !important;
  line-height: 1.3;
  max-width: 100% !important;
}

.start-btn {
  padding: var(--space-sm) var(--space-lg);
  font-size: var(--font-sm);
  background: linear-gradient(135deg, var(--color-success), #2ecc71);
  color: white;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-family: 'Fredoka One', cursive;
  box-shadow: 
    0 4px 12px rgba(39, 174, 96, 0.3),
    inset 0 1px 0 rgba(255,255,255,0.2);
  transition: all var(--anim-normal) ease;
  min-height: 44px !important;
  min-width: 44px !important;
  touch-action: manipulation !important;
}

.start-btn:hover {
  transform: translateY(-1px);
  box-shadow: 
    0 6px 15px rgba(39, 174, 96, 0.4),
    inset 0 1px 0 rgba(255,255,255,0.2);
}

/* ===== RESPONSIVE BREAKPOINTS ===== */

/* Extra Small Mobile (320px and below) */
@media screen and (max-width: 320px) {
  :root {
    --container-padding: 3px;
    --basket-width: 50px;
    --basket-height: 25px;
    --fruit-size-base: 30px;
    --fruit-size-max: 60px;
  }
  
  .main-container {
    padding: 3px !important;
  }
  
  .question-area {
    padding: 6px !important;
    margin-bottom: 3px !important;
  }
  
  .game-area {
    min-height: 180px !important;
  }
  
  .fruit {
    font-size: 6px !important;
    padding: 1px !important;
    border-width: 1px !important;
  }
  
  .catch-effect {
    width: 10px !important;
    height: 10px !important;
  }
}

/* Small Mobile (321px - 480px) */
@media screen and (max-width: 480px) {
  :root {
    --container-padding: 5px;
    --basket-width: 60px;
    --basket-height: 30px;
  }
  
  .stats-container {
    gap: 6px !important;
    margin: 8px 0 !important;
  }
  
  .stat-item {
    padding: 4px 8px !important;
    gap: 4px !important;
  }
  
  .fruit {
    font-size: 7px !important;
    padding: 2px !important;
    border-width: 1px !important;
  }
}

/* Medium Mobile (481px - 768px) */
@media screen and (max-width: 768px) {
  .main-container {
    padding: 8px !important;
  }
  
  .question-area {
    padding: 10px !important;
    margin-bottom: 8px !important;
  }
  
  .game-area {
    min-height: 250px !important;
  }
  
  /* Enhanced overflow prevention for mobile */
  .fruit,
  .enhanced-basket,
  .catch-effect,
  .message-overlay,
  .game-over-overlay,
  .instructions-overlay {
    max-width: calc(100vw - 16px) !important;
  }
}

/* Mobile Landscape (all mobile devices in landscape) */
@media screen and (max-width: 812px) and (orientation: landscape) and (max-height: 480px) {
  :root {
    --container-padding: 4px;
    --basket-width: 40px;
    --basket-height: 20px;
    --fruit-size-base: 25px;
    --fruit-size-max: 50px;
  }
  
  .main-container {
    flex-direction: row !important;
    padding: 4px !important;
  }
  
  .question-area {
    width: 100% !important;
    margin-right: 6px !important;
    margin-bottom: 0 !important;
    padding: 8px !important;
  }
  
  .fruit {
    font-size: 5px !important;
    padding: 1px !important;
    border-width: 1px !important;
  }
  
  .basket-rim {
    height: 3px !important;
  }
  
  .basket-handle-left, .basket-handle-right {
    width: 4px !important;
  }
}

/* Tablet Portrait (769px - 1024px) */
@media screen and (min-width: 769px) and (max-width: 1024px) and (orientation: portrait) {
  :root {
    --container-padding: 12px;
    --basket-width: 90px;
    --basket-height: 45px;
  }
  
  .question-area {
    padding: 18px !important;
    margin-bottom: 12px !important;
  }
  
  .game-area {
    min-height: 350px !important;
  }
}

/* Tablet Landscape */
@media screen and (min-width: 769px) and (max-width: 1024px) and (orientation: landscape) {
  .main-container {
    flex-direction: row !important;
    padding: 8px !important;
  }
  
  .question-area {
    width: 100% !important;
    padding: 15px !important;
    margin-right: 8px !important;
    margin-bottom: 0 !important;
  }
}

/* Desktop and Large Screens */
@media screen and (min-width: 1025px) {
  :root {
    --basket-width: 120px;
    --basket-height: 60px;
    --fruit-size-base: 70px;
    --fruit-size-max: 140px;
  }
  
  .main-container {
    flex-direction: row;
    padding: 15px !important;
  }
  
  .question-area {
    width: 100% !important;
    padding: 10px !important;
    margin-bottom: 10px !important;
    
  }
}

/* ===== ACCESSIBILITY & PERFORMANCE ===== */

/* High DPI displays */
@media screen and (-webkit-min-device-pixel-ratio: 2), 
       screen and (min-resolution: 192dpi) {
  .fruit {
    border-width: 1px !important;
  }
  
  .basket-body {
    border-width: 1px !important;
  }
}

/* Reduced motion preference */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  
  .fruit:hover {
    transform: scale(1.01) !important;
  }
  
  .restart-btn:hover,
  .start-btn:hover {
    transform: translateY(-1px) !important;
  }
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .question-area {
    background: rgba(0, 0, 0, 0.4) !important;
    border-color: rgba(255, 255, 255, 0.15) !important;
  }
  
  .game-area {
    background: rgba(0, 0, 0, 0.2) !important;
    border-color: rgba(255, 255, 255, 0.2) !important;
  }
  
  .stat-item {
    background: rgba(0, 0, 0, 0.5) !important;
    border-color: rgba(255, 255, 255, 0.25) !important;
  }
}

/* ===== FINAL SAFETY OVERRIDES ===== */

/* Ultra-strict overflow prevention */
@media screen and (max-width: 768px) {
  html {
    overflow-x: hidden !important;
    overflow-y: auto !important;
    max-width: 100vw !important;
    height: 100vh !important;
  }
  
  body {
    overflow-x: hidden !important;
    overflow-y: auto !important;
    max-width: 100vw !important;
    height: 100vh !important;
  }
  
  * {
    max-width: 100vw !important;
    box-sizing: border-box !important;
  }
  
  /* Force text wrapping absolutely everywhere */
  * {
    word-wrap: break-word !important;
    word-break: break-word !important;
    overflow-wrap: break-word !important;
    hyphens: auto !important;
    -webkit-hyphens: auto !important;
    -ms-hyphens: auto !important;
  }
  
  /* Touch-friendly interactive elements */
  .restart-btn,
  .start-btn {
    min-height: 44px !important;
    min-width: 44px !important;
    touch-action: manipulation !important;
  }
  
  /* Game-specific mobile overrides */
  .fruit {
    max-width: calc(100vw - 20px) !important;
  }
  
  .enhanced-basket {
    max-width: calc(100vw - 16px) !important;
  }
  
  .catch-effect {
    max-width: calc(100vw - 20px) !important;
  }
  
  .message-content,
  .game-over-content,
  .instructions-content {
    max-width: calc(100vw - 12px) !important;
  }
}

/* Final emergency overflow fix */
@media screen and (max-width: 768px) {
  /* Nuclear option: prevent any possible overflow */
  * {
    max-width: calc(100vw - 1px) !important;
  }
  
  .main-container {
    width: calc(100vw - 1px) !important;
    max-width: calc(100vw - 1px) !important;
    height: 100vh !important;
    max-height: 100vh !important;
  }
  
  .question-area,
  .game-area {
    width: calc(100% - 1px) !important;
    max-width: calc(100% - 1px) !important;
  }
}

/* iOS Safari specific fixes */
@supports (-webkit-touch-callout: none) {
  .main-container {
    min-height: -webkit-fill-available;
  }
  
  .game-area {
    -webkit-overflow-scrolling: touch;
  }
  
  /* Fix iOS Safari viewport height issues */
  body {
    min-height: -webkit-fill-available;
  }
  
  /* Prevent zoom on double-tap */
  button,
  input,
  select,
  textarea {
    touch-action: manipulation !important;
  }
}

/* Android Chrome specific fixes */
@media screen and (-webkit-min-device-pixel-ratio: 1) and (max-width: 768px) {
  /* Fix Android viewport issues */
  .main-container {
    min-height: calc(100vh - env(keyboard-inset-height, 0px));
  }
  
  /* Prevent address bar from affecting layout */
  .game-area {
    height: calc(100% - env(keyboard-inset-height, 0px));
  }
}

/* Focus styles for accessibility */
.restart-btn:focus,
.start-btn:focus {
  outline: 2px solid rgba(255, 255, 255, 0.6);
  outline-offset: 1px;
}

/* Hardware acceleration for smooth animations */
.particle,
.floating-shape,
.basket-body,
.fruit,
.catch-effect {
  will-change: transform;
  transform: translateZ(0);
}

/* Improve scrolling performance */
.instructions-content,
.game-over-content {
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
}

.instructions-content::-webkit-scrollbar,
.game-over-content::-webkit-scrollbar {
  width: 4px;
}

.instructions-content::-webkit-scrollbar-track,
.game-over-content::-webkit-scrollbar-track {
  background: transparent;
}

.instructions-content::-webkit-scrollbar-thumb,
.game-over-content::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
}

/* Ultra-wide display support */
@media screen and (min-width: 1440px) {
  .main-container {
    max-width: 1200px;
    margin: 0 auto;
  }
}

/* Very tall screens */
@media screen and (min-height: 900px) {
  .game-area {
    min-height: 450px;
  }
}

/* Foldable device support */
@media screen and (max-width: 768px) and (min-height: 1000px) {
  .main-container {
    padding: var(--space-md);
  }
  
  .question-area {
    padding: var(--space-lg);
  }
  
  .game-area {
    min-height: 55vh;
  }
}

/* Edge case: Very wide but short screens */
@media screen and (min-width: 1024px) and (max-height: 600px) {
  .main-container {
    flex-direction: row;
    padding: var(--space-xs);
  }
  
  .question-area {
    width: 250px;
    margin-right: var(--space-sm);
    margin-bottom: 0;
  }
}

/* Performance optimization for low-end devices */
@media screen and (max-width: 480px) {
  /* Reduce particle count for performance */
  .particle:nth-child(n+12) {
    display: none;
  }
  
  .floating-shape:nth-child(n+3) {
    display: none;
  }
  
  /* Simplify animations on very small screens */
  .fruit {
    animation: none;
    transition: none;
  }
  
  .fruit:hover {
    transform: none !important;
  }
}

/* Contrast and readability improvements */
@media screen and (max-width: 768px) {
  .question-text,
  .hint-text,
  .instruction-item {
    text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.6) !important;
  }
  
  .fruit {
    border-width: 2px !important;
    font-weight: 800 !important;
  }
  
  .banana {
    color: #000 !important;
    text-shadow: 1px 1px 2px rgba(255, 255, 255, 0.8) !important;
  }
}
`}
      </style>
    </div>
  );
};

export default GameUI;
