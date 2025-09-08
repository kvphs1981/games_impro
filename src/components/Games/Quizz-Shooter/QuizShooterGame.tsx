import React, { useRef, useEffect, useState } from "react";
import { GameState } from "./types/gameTypes";
import { Star } from "./classes/gameClasses";
import { detectDeviceAndOrientation } from "./utils/Orientation";
import { engineStep } from "./engine/gameEngine";
import { newGame, initializeGame } from "./logic/gameLogic";
import { soundManager } from "./utils/soundManager";
import { useEventHandlers } from "./handlers/eventHandlers";
import { useSound } from "./hooks/useSound";
import { useOrientationLock } from "./hooks/useOrientationLock";
import RotationPrompt from "./Rotation";
import MobileControls from "./MobileControls";
import { useGameInitialization } from "./hooks/useGameInitialization";
import { useGameHandlers } from "./hooks/useGameHandlers";

// Define question types
type Question = {
  question: string;
  choices: string[];
  correctAnswer: string; // Ensure this property exists
  answers?: string[];
};

interface QuizShooterGameProps {
  questions: Question[];
  onGameStart?: () => void;
  onGameEnd?: (data?: any) => void;
  onWrongAnswer?: (question: Question) => void;
  video?: any;
}

const QuizShooterGame: React.FC<QuizShooterGameProps> = ({
  questions,
  onGameStart,
  onGameEnd,
  onWrongAnswer,
  video,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameIntervalRef = useRef<number | null>(null);
  const orientationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const resizeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const touchStateRef = useRef({
    isActive: false,
    startTime: 0,
    lastTouch: { x: 0, y: 0 },
  });

  const [isMuted, setIsMuted] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [forcePortraitPlay, setForcePortraitPlay] = useState(false);

  // Use provided questions instead of fetching from API
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionsError, setQuestionsError] = useState<string | null>(null);

  // Set questions from props
  useEffect(() => {
    if (questions && questions.length > 0) {
      setQuestionsLoading(false);
      setQuestionsError(null);
      console.log(`✅ Received ${questions.length} questions from props`);
    } else {
      setQuestionsError("No questions provided");
      setQuestionsLoading(false);
    }
  }, [questions]);

  // FIXED: Add state to track button visibility more reliably
  const [gameState, setGameState] = useState({
    showStartButton: true,
    showPlayAgainButton: false,
    isGameActive: false,
  });

  // Track callback state to prevent duplicate calls
  const callbackStateRef = useRef({
    gameEndCalled: false,
    lastWrongAnswer: null,
    processedQuestions: new Set<string>(),
  });

  const {
    showRotatePrompt,
    isMobile,
    isLandscape,
    isFullscreen,
    requestLandscapeOrientation,
  } = useOrientationLock();

  const { toggleMute, isMuted: soundManagerMuted } = useSound();

  const gameStateRef = useRef<GameState>({
    stage: { w: 1280, h: 720 },
    pointer: { x: 640, y: 180 },
    scale: 1,
    portrait: true,
    loffset: 0,
    toffset: 0,
    mxpos: 0,
    mypos: 0,
    shots: 2,
    fireTimer: 0,
    currentQuestionIndex: 0,
    currentQuestion: null,
    questionAnswered: false,
    showingResult: false,
    hoverTarget: null,
    score: 0,
    lives: 3,
    gameover: false,
    gameWon: false,
    isMobile: false,
    isTablet: false,
    devicePixelRatio: 1,
    scaleFactor: 1,
    soundEnabled: true,
    isPaused: false,
    showMenu: true,
    gameStarted: false,
    savedGameState: null,
    hasSavedGame: false,
    enemies: [],
    cannons: [],
    pointsDisplay: [],
    stars: [],
    arm: { x: 1280, y: 720 },
    arm2: { x: 0, y: 720 },
    questions: [],
  });

  // FIXED: Monitor game state changes and handle callbacks
  useEffect(() => {
    const interval = setInterval(() => {
      const gs = gameStateRef.current;
      const callbackState = callbackStateRef.current;

      // Check for game over state and call onGameEnd callback
      if (gs.gameover && !callbackState.gameEndCalled && onGameEnd) {
        console.log("🏁 Game over detected - calling onGameEnd callback");
        callbackState.gameEndCalled = true;

        // Prepare game end data
        const gameEndData = {
          score: gs.score,
          lives: gs.lives,
          gameWon: gs.gameWon,
          totalQuestions: gs.questions?.length || 0,
          currentQuestionIndex: gs.currentQuestionIndex,
        };

        console.log("📊 Game end data:", gameEndData);
        onGameEnd(gameEndData);
      }

      // Check for wrong answers - monitor current question and user interaction
      if (gs.currentQuestion && gs.questionAnswered && !gs.showingResult) {
        const currentQ = gs.currentQuestion;
        const questionKey = `${currentQ.question}_${gs.currentQuestionIndex}`;

        // Check if this is a new wrong answer we haven't processed
        if (!callbackState.processedQuestions.has(questionKey)) {
          callbackState.processedQuestions.add(questionKey);

          // The game engine should set userAnswer on the question when answered
          const userAnswer = (currentQ as any).userAnswer;
          const correctAnswer = currentQ.correct || currentQ.correctAnswer;

          console.log("🔍 Question answered:", {
            question: currentQ.question.substring(0, 50) + "...",
            userAnswer,
            correctAnswer,
            isWrong: userAnswer && userAnswer !== correctAnswer,
          });

          if (userAnswer && userAnswer !== correctAnswer && onWrongAnswer) {
            console.log(
              "❌ Wrong answer detected - calling onWrongAnswer callback"
            );
            console.log("Question:", currentQ.question);
            console.log("User Answer:", userAnswer);
            console.log("Correct Answer:", correctAnswer);

            // Call the wrong answer callback with the question in the expected format
            onWrongAnswer({
              question: currentQ.question,
              choices: currentQ.choices || [],
              correctAnswer: correctAnswer,
            });
          } else if (userAnswer && userAnswer === correctAnswer) {
            console.log("✅ Correct answer - no callback needed");
          }
        }
      }

      // Update button visibility based on actual game state
      setGameState((prev) => {
        const newState = {
          showStartButton: gs.showMenu && !gs.gameStarted && !gs.gameover,
          showPlayAgainButton: gs.gameover && !gs.showMenu,
          isGameActive: gs.gameStarted && !gs.gameover && !gs.showMenu,
        };

        // Only update if there's actually a change to prevent unnecessary re-renders
        if (
          prev.showStartButton !== newState.showStartButton ||
          prev.showPlayAgainButton !== newState.showPlayAgainButton ||
          prev.isGameActive !== newState.isGameActive
        ) {
          console.log("🎮 Button state updated:", {
            showStartButton: newState.showStartButton,
            showPlayAgainButton: newState.showPlayAgainButton,
            isGameActive: newState.isGameActive,
            gameState: {
              showMenu: gs.showMenu,
              gameStarted: gs.gameStarted,
              gameover: gs.gameover,
              gameWon: gs.gameWon,
            },
          });
          return newState;
        }

        return prev;
      });
    }, 100); // Check every 100ms for smooth updates

    return () => clearInterval(interval);
  }, [onGameEnd, onWrongAnswer]);

  // FIXED: Custom touch handler to prevent double processing
  const handleTouchStart = (e: TouchEvent) => {
    const gs = gameStateRef.current;

    console.log(
      "👆 Touch start - preventing mouse simulation for canvas clicks",
      {
        gameover: gs.gameover,
        showMenu: gs.showMenu,
      }
    );

    // Only process touches that are NOT on the canvas
    const canvas = canvasRef.current;
    if (!canvas) return;

    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();

    // Check if touch is on canvas
    const isOnCanvas =
      touch.clientX >= rect.left &&
      touch.clientX <= rect.right &&
      touch.clientY >= rect.top &&
      touch.clientY <= rect.bottom;

    if (!isOnCanvas) {
      // Touch is outside canvas, process normally
      console.log("👆 Touch outside canvas - processing as mouse");
      const mouseEvent = new MouseEvent("mousedown", {
        clientX: touch.clientX,
        clientY: touch.clientY,
        bubbles: true,
      });
      mousemove({ ...mouseEvent } as MouseEvent);
      mousestart({ ...mouseEvent } as MouseEvent);
    } else {
      console.log("👆 Touch on canvas - will be handled by canvas onClick");
      // Update mouse position for other game mechanics
      const clickX = (touch.clientX - rect.left) * gs.scale;
      const clickY = (touch.clientY - rect.top) * gs.scale;
      gs.mxpos = clickX;
      gs.mypos = clickY;
    }
  };

  //Event handlers without question UI callback (removed AI generation UI)
  const {
    mousestart,
    mousemove,
    touchstart: originalTouchStart,
    touchmove,
    touchend,
    keydown,
    resize,
  } = useEventHandlers(
    gameStateRef,
    canvasRef as React.RefObject<HTMLCanvasElement>
  );

  // Override touchstart with our fixed version
  const touchstart = handleTouchStart;

  // Initialize hooks
  const {
    handleRotationRequest,
    handleRotationDismiss,
    shouldShowMobileControls,
    getButtonBaseStyle,
    getCenterButtonStyle,
    createButtonHandlers,
    createCenterButtonHandlers,
    getMainContainerStyle,
    getCanvasStyle,
  } = useGameInitialization(
    gameStateRef,
    canvasRef as React.RefObject<HTMLCanvasElement>,
    isClient,
    isMobile,
    isLandscape,
    isFullscreen,
    forcePortraitPlay,
    setForcePortraitPlay,
    requestLandscapeOrientation,
    resize,
    orientationTimeoutRef,
    resizeTimeoutRef
  );

  const { handleMuteToggle, handleKeyPress } = useGameHandlers(
    gameStateRef,
    canvasRef as React.RefObject<HTMLCanvasElement>,
    isClient,
    false, // showQuestionUI - always false now
    () => {}, // setShowQuestionUI - no-op
    () => {}, // setShowPauseButton - no-op (removed)
    toggleMute,
    setIsMuted,
    mousestart, // mousestart parameter (9th argument)
    keydown // keydown parameter (10th argument)
  );

  // FIXED: Enhanced start new game function with proper state management
  const handleStartNewGame = async () => {
    console.log("🎮 Starting new game with provided questions...");

    try {
      // Reset callback state for new game
      callbackStateRef.current = {
        gameEndCalled: false,
        lastWrongAnswer: null,
        processedQuestions: new Set<string>(),
      };

      // Use provided questions
      const gameQuestions = questions;

      if (!gameQuestions || gameQuestions.length === 0) {
        throw new Error("No questions available to start game");
      }

      // CRITICAL: Properly set game state before calling newGame
      const gs = gameStateRef.current;
      gs.showMenu = false; // Hide menu immediately
      gs.gameStarted = true; // Mark game as started
      gs.gameover = false; // Ensure game over is false
      gs.gameWon = false; // Ensure game won is false

      console.log("🎮 Game state before newGame:", {
        showMenu: gs.showMenu,
        gameStarted: gs.gameStarted,
        gameover: gs.gameover,
      });

      // Call newGame which will load the first question
      await newGame(
        gameStateRef,
        canvasRef as React.RefObject<HTMLCanvasElement>,
        gameQuestions.map((q) => ({
          ...q,
          correct: q.correctAnswer,
          options: q.choices,
        }))
      );

      // Force update button state immediately
      setGameState({
        showStartButton: false,
        showPlayAgainButton: false,
        isGameActive: true,
      });

      // Call onGameStart callback
      if (onGameStart) {
        onGameStart();
        console.log("🎮 onGameStart callback called");
      }

      console.log(`✅ Game started with ${gameQuestions.length} questions`);
      console.log("🎮 Final game state after newGame:", {
        showMenu: gs.showMenu,
        gameStarted: gs.gameStarted,
        gameover: gs.gameover,
      });
    } catch (error) {
      console.error("❌ Failed to start new game:", error);
    }
  };

  // FIXED: Enhanced play again function
  const handlePlayAgain = async () => {
    console.log(
      "🔄 Play Again button clicked - resetting and starting new game"
    );

    try {
      const gs = gameStateRef.current;

      // Reset callback state for new game
      callbackStateRef.current = {
        gameEndCalled: false,
        lastWrongAnswer: null,
        processedQuestions: new Set<string>(),
      };

      // Reset all game over states
      gs.gameover = false;
      gs.gameWon = false;
      gs.gameStarted = false; // Will be set to true by newGame
      gs.showMenu = false; // Hide menu during game

      // Force update button state immediately
      setGameState({
        showStartButton: false,
        showPlayAgainButton: false,
        isGameActive: false, // Will become true after newGame
      });

      // Start new game
      await handleStartNewGame();
    } catch (error) {
      console.error("❌ Failed to restart game:", error);
    }
  };

  const { touchstart: handleGameRestart } = useEventHandlers(
    gameStateRef,
    canvasRef as React.RefObject<HTMLCanvasElement>,
    undefined, // showQuestionUICallback - not used
    handleStartNewGame // Pass your existing new game function
  );

  // SSR check with enhanced mobile setup
  useEffect(() => {
    setIsClient(true);

    // Enhanced mobile browser setup
    if (typeof window !== "undefined") {
      // Enhanced mobile viewport meta tag handling
      let viewportMeta = document.querySelector(
        'meta[name="viewport"]'
      ) as HTMLMetaElement;
      if (!viewportMeta) {
        viewportMeta = document.createElement("meta");
        viewportMeta.name = "viewport";
        document.head.appendChild(viewportMeta);
      }

      // Set optimal viewport for mobile gaming
      viewportMeta.content =
        "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover, shrink-to-fit=no";
    }
  }, []);

  // Initialize game with provided questions on first load
  useEffect(() => {
    if (!isClient) return;

    const initializeGameWithQuestions = () => {
      try {
        console.log("🎮 Initializing game with provided questions...");

        // Use provided questions and set them in game state
        const gameQuestions = questions;
        gameStateRef.current.questions = gameQuestions.map((q) => ({
          ...q,
          correct: q.correctAnswer, // Map correctAnswer to correct
          options: q.choices, // Map choices to options
        }));

        // Initialize game
        initializeGame(
          gameStateRef,
          gameQuestions.map((q) => ({
            ...q,
            correct: q.correctAnswer,
            options: q.choices,
          }))
        );

        // Set initial button state
        setGameState({
          showStartButton: true,
          showPlayAgainButton: false,
          isGameActive: false,
        });

        console.log(
          `✅ Game initialized with ${gameQuestions.length} provided questions`
        );
      } catch (error) {
        console.error(
          "❌ Failed to initialize with provided questions:",
          error
        );

        // Initialize with empty state as fallback
        initializeGame(gameStateRef);
      }
    };

    if (questions && questions.length > 0) {
      initializeGameWithQuestions();
    }
  }, [isClient, questions]);

  // Initialize sound system
  useEffect(() => {
    if (!isClient) return;

    const initializeSound = async () => {
      try {
        await soundManager.enableUserInteraction();
      } catch (error) {
        console.warn("Sound initialization failed:", error);
      }
    };

    const handleFirstInteraction = () => {
      initializeSound();
    };

    const interactionEvents = ["click", "touchstart", "keydown"];
    interactionEvents.forEach((event) => {
      document.addEventListener(event, handleFirstInteraction, {
        once: true,
        passive: true,
      });
    });

    return () => {
      interactionEvents.forEach((event) => {
        document.removeEventListener(event, handleFirstInteraction);
      });
    };
  }, [isClient]);

  // Enhanced device detection and game initialization
  useEffect(() => {
    if (!isClient) return;

    const gs = gameStateRef.current;

    // Enhanced device detection with orientation
    const config = detectDeviceAndOrientation();
    gs.isMobile = config.isMobile;
    gs.isTablet = config.isTablet;
    gs.devicePixelRatio = config.devicePixelRatio;
    gs.scaleFactor = config.scaleFactor;
    gs.portrait = !config.isLandscape;

    console.log("🎮 Initial Game Device Configuration:", config);

    // Initialize stars
    for (let i = 0; i < 200; i++) {
      gs.stars[i] = new Star(gameStateRef);
      const st = gs.stars[i];
      const move = Math.random() * 400;
      st.x += Math.sin(st.a) * move;
      st.y += Math.cos(st.a) * move;
    }

    setIsMuted(soundManagerMuted());
  }, [isClient, soundManagerMuted]);

  // Main game loop and event listeners setup with improved touch handling
  useEffect(() => {
    if (!isClient) return;

    const canvas = canvasRef.current;
    const gs = gameStateRef.current;

    if (!canvas) return;

    canvas.width = gs.stage.w;
    canvas.height = gs.stage.h;

    // Enhanced canvas context setup for smooth rendering
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // Enable smooth rendering for cannon structures
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      // Enable antialiasing for smooth lines
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // Ensure pixel-perfect rendering
      ctx.translate(0.5, 0.5);
    }

    // Enhanced event handlers with better mobile support
    const handleMouseDown = (e: MouseEvent) => {
      mousestart(e);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mousemove(e);
    };

    // Add mouse click handler for desktop shooting
    const handleMouseClick = (e: MouseEvent) => {
      console.log("🖱️ Mouse click detected for shooting");
      // Trigger the same shooting logic as mousestart
      mousestart(e);
    };

    const handleTouchStart = (e: TouchEvent) => {
      // Use our custom touch handler
      touchstart(e);
    };

    const handleTouchMove = (e: TouchEvent) => {
      touchmove(e);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      touchend(e);
    };

    // Fixed: Proper keydown handler that matches the expected signature
    const handleKeyDown = (e: KeyboardEvent) => {
      // Call both keydown from useEventHandlers and handleKeyPress from useGameHandlers
      keydown(e);
      handleKeyPress(e);
    };

    const handleResize = () => resize();

    // Event listeners with proper options and mouse click support
    window.addEventListener("mousedown", handleMouseDown, { passive: false });
    window.addEventListener("mousemove", handleMouseMove, { passive: false });
    window.addEventListener("click", handleMouseClick, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: false });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd, { passive: false });
    window.addEventListener("keydown", handleKeyDown, { passive: false });
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("orientationchange", handleResize, {
      passive: true,
    });

    // Initial setup
    resize();

    // Animation loop
    const animate = () => {
      engineStep(gameStateRef, canvasRef as React.RefObject<HTMLCanvasElement>);
      gameIntervalRef.current = requestAnimationFrame(animate);
    };

    gameIntervalRef.current = requestAnimationFrame(animate);

    // Cleanup
    return () => {
      if (gameIntervalRef.current) {
        cancelAnimationFrame(gameIntervalRef.current);
      }
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("click", handleMouseClick);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
    };
  }, [
    isClient,
    mousestart,
    mousemove,
    touchmove,
    touchend,
    keydown,
    handleKeyPress,
    resize,
  ]);

  // Show loading if no questions
  if (questionsLoading || !questions || questions.length === 0) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          width: "100vw",
          background: "#000",
          color: "#00ffff",
          fontSize: "20px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div>🎮 Loading Quiz Shooter Game...</div>
          <div style={{ fontSize: "14px", marginTop: "10px", opacity: 0.7 }}>
            {questionsLoading
              ? "Loading questions..."
              : "Initializing game controls"}
          </div>
        </div>
      </div>
    );
  }

  // Show error if questions failed to load
  if (questionsError) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          width: "100vw",
          background: "#000",
          color: "#ff6b6b",
          fontSize: "20px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div>❌ Error Loading Quiz Shooter</div>
          <div style={{ fontSize: "14px", marginTop: "10px", opacity: 0.7 }}>
            {questionsError}
          </div>
        </div>
      </div>
    );
  }

  if (!isClient) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          width: "100vw",
          background: "#000",
          color: "#00ffff",
          fontSize: "20px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div>🎮 Loading Quiz Shooter Game...</div>
          <div style={{ fontSize: "14px", marginTop: "10px", opacity: 0.7 }}>
            Initializing mobile controls and quiz questions
          </div>
        </div>
      </div>
    );
  }

  console.log("🎮 Render - Button visibility:", {
    showStartButton: gameState.showStartButton,
    showPlayAgainButton: gameState.showPlayAgainButton,
    isGameActive: gameState.isGameActive,
  });

  return (
    <div style={getMainContainerStyle()}>
      {!forcePortraitPlay && (
        <RotationPrompt
          isVisible={showRotatePrompt && isMobile}
          onRotate={handleRotationRequest}
          onDismiss={handleRotationDismiss}
        />
      )}

      {shouldShowMobileControls() && (
        <MobileControls
          gameStateRef={gameStateRef}
          canvasRef={canvasRef as React.RefObject<HTMLCanvasElement>}
        />
      )}

      {/* Mute button only */}
      <button
        {...createButtonHandlers(handleMuteToggle)}
        style={{
          ...getButtonBaseStyle(),
          top: isFullscreen || (isMobile && isLandscape) ? "10px" : "20px",
          right: isFullscreen || (isMobile && isLandscape) ? "10px" : "20px",
        }}
        title="Toggle Sound"
      >
        {isMuted ? "🔇" : "🔊"}
      </button>

      {/* FIXED: Start Quiz button - only show when conditions are exactly right */}
      {gameState.showStartButton && (
        <button
          {...createCenterButtonHandlers(handleStartNewGame)}
          style={{
            ...getCenterButtonStyle(),
            top: "50%",
            left: "50%",
            zIndex: 1000, // Ensure it's visible
          }}
        >
          🎯 Start Quiz
        </button>
      )}

      {/* FIXED: Play Again button - only show when game is over */}
      {gameState.showPlayAgainButton && (
        <button
          {...createCenterButtonHandlers(handlePlayAgain)}
          style={{
            ...getCenterButtonStyle(),
            top: "60%",
            left: "50%",
            zIndex: 1000, // Ensure it's visible
          }}
        >
          🔄 Play Again
        </button>
      )}

      <canvas ref={canvasRef} style={getCanvasStyle()} />

      {/* Enhanced CSS for mobile fullscreen experience */}
      <style jsx>{`
        /* Enhanced mobile gaming CSS */
        @media screen and (max-width: 768px) {
          :global(html) {
            overflow: hidden !important;
            height: 100% !important;
            height: calc(var(--vh, 1vh) * 100) !important;
            touch-action: manipulation !important;
            -webkit-text-size-adjust: none !important;
            -webkit-tap-highlight-color: transparent !important;
          }

          :global(body) {
            overflow: hidden !important;
            position: absolute !important;
            width: 100% !important;
            height: 100% !important;
            height: calc(var(--vh, 1vh) * 100) !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-overflow-scrolling: touch !important;
            -webkit-tap-highlight-color: transparent !important;
            -webkit-touch-callout: none !important;
            -webkit-user-select: none !important;
            user-select: none !important;
            touch-action: manipulation !important;
          }
        }
      `}</style>
    </div>
  );
};

export default QuizShooterGame;
