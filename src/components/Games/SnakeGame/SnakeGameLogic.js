// snakegamelogic.js
"use client";
import React, { useState, useRef, useEffect } from "react";
import { useSnakeGame } from "./useSnakeGame";
import "./SnakeGameStyles.css";

export default function SnakeGameLogic({ children, ...wrapperProps }) {
  // State for UI elements that need to re-render
  const [score, setScore] = useState(0);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0);
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameOverReason, setGameOverReason] = useState("");
  const [questionText, setQuestionText] = useState(
    "CLICK TO START MOVING THE SNAKE"
  );
  const [questionOptions, setQuestionOptions] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [wrongQuestion, setWrongQuestion] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");

  // Add state for responsive dimensions to prevent hydration mismatch
  const [windowWidth, setWindowWidth] = useState(800); // Default fallback for SSR
  const [isClient, setIsClient] = useState(false);

  // New state for center question display
  const [showCenterQuestion, setShowCenterQuestion] = useState(false);
  const [centerQuestionText, setCenterQuestionText] = useState("");
  const [centerQuestionOptions, setCenterQuestionOptions] = useState("");
  const [isCenterQuestionActive, setIsCenterQuestionActive] = useState(false);

  // --- State for Game Completion ---
  const [isGameComplete, setIsGameComplete] = useState(false);
  const [completedQuestions, setCompletedQuestions] = useState(0);
  // Ref for completedQuestions to avoid closure issues
  const completedQuestionsRef = useRef(0);

  // Refs for Phaser game instance and mutable game variables
  const gameRef = useRef(null);
  const gameSceneRef = useRef(null);
  const canvasContainerRef = useRef(null);
  const gameConfigRef = useRef({ width: 500, height: 500 });
  const questionDisplayRef = useRef(null); // Ref for the question display element

  // Game variables that are frequently updated inside the game loop
  const snakeRef = useRef([]);
  const snakeDirectionRef = useRef({ x: 0, y: 0 });
  const targetDirectionRef = useRef({ x: 0, y: 0 });
  const lastValidDirectionRef = useRef({ x: 0, y: 0 });
  const movementStartedRef = useRef(false);
  const currentQuestionRef = useRef(null);
  const nextQuestionRef = useRef(null); // Store next question
  const nextCorrectAnswerPositionRef = useRef(1); // Store next answer position
  const correctAnswerPositionRef = useRef(1);
  const isGeneratingQuestionRef = useRef(false);
  const isTransitioningRef = useRef(false);
  const gameActiveRef = useRef(true);

  // Score ref to avoid closure issues
  const scoreRef = useRef(0);

  // Performance optimization refs
  const lastUpdateTimeRef = useRef(0);
  const accumulatedTimeRef = useRef(0);
  const lastMoveTimeRef = useRef(0);

  // Sound system refs
  const soundsRef = useRef({});
  const audioContextRef = useRef(null);

  // Position history for smooth body following
  const positionHistoryRef = useRef([]);

  // Global swipe tracking refs
  const swipeStartRef = useRef(null);
  const isSwipeActiveRef = useRef(false);

  // Initialize client-side window dimensions
  useEffect(() => {
    setIsClient(true);
    setWindowWidth(window.innerWidth);

    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Update completedQuestionsRef when completedQuestions changes
  useEffect(() => {
    completedQuestionsRef.current = completedQuestions;
  }, [completedQuestions]);

  // Get responsive styles - now using state instead of direct window access
  const getResponsiveStyles = () => {
    const questionHeight =
      windowWidth <= 480 ? "80px" : windowWidth <= 768 ? "75px" : "70px";
    const questionFontSize = windowWidth <= 480 ? "14px" : "16px";
    const questionMaxHeight = windowWidth <= 480 ? "32px" : "36px";
    const optionsFontSize = windowWidth <= 480 ? "12px" : "14px";
    const optionsMaxHeight = windowWidth <= 480 ? "28px" : "32px";

    return {
      questionHeight,
      questionFontSize,
      questionMaxHeight,
      optionsFontSize,
      optionsMaxHeight,
    };
  };
  const responsiveStyles = getResponsiveStyles();

  // Mobile touch event handling for buttons
  const handleButtonTouch = (callback, event) => {
    event.preventDefault();
    event.stopPropagation();

    // Provide haptic feedback if available
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }

    // Add visual feedback
    const target = event.currentTarget;
    target.style.transform = "scale(0.95)";
    target.style.transition = "transform 0.1s ease";

    setTimeout(() => {
      target.style.transform = "scale(1.05)";
      setTimeout(() => {
        target.style.transform = "scale(1)";
        callback();
      }, 100);
    }, 100);
  };

  // Initialize Web Audio API
  const initAudio = () => {
    try {
      audioContextRef.current = new (window.AudioContext ||
        window.webkitAudioContext)();
      return true;
    } catch (error) {
      console.warn("Web Audio API not supported:", error);
      return false;
    }
  };

  // Create sound using Web Audio API
  const createSound = (frequency, duration, type = "sine", volume = 0.1) => {
    if (!audioContextRef.current) return null;

    return () => {
      try {
        const oscillator = audioContextRef.current.createOscillator();
        const gainNode = audioContextRef.current.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContextRef.current.destination);

        oscillator.frequency.setValueAtTime(
          frequency,
          audioContextRef.current.currentTime
        );
        oscillator.type = type;

        gainNode.gain.setValueAtTime(0, audioContextRef.current.currentTime);
        gainNode.gain.linearRampToValueAtTime(
          volume,
          audioContextRef.current.currentTime + 0.01
        );
        gainNode.gain.exponentialRampToValueAtTime(
          0.001,
          audioContextRef.current.currentTime + duration
        );

        oscillator.start(audioContextRef.current.currentTime);
        oscillator.stop(audioContextRef.current.currentTime + duration);
      } catch (error) {
        console.warn("Sound playback error:", error);
      }
    };
  };

  // Improved eat sound
  const createEatSound = () => {
    if (!audioContextRef.current) return null;

    return () => {
      try {
        [220, 330, 440].forEach((freq, index) => {
          setTimeout(() => {
            const oscillator = audioContextRef.current.createOscillator();
            const gainNode = audioContextRef.current.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContextRef.current.destination);

            oscillator.frequency.setValueAtTime(
              freq,
              audioContextRef.current.currentTime
            );
            oscillator.type = "square";

            gainNode.gain.setValueAtTime(
              0,
              audioContextRef.current.currentTime
            );
            gainNode.gain.linearRampToValueAtTime(
              0.2,
              audioContextRef.current.currentTime + 0.01
            );
            gainNode.gain.exponentialRampToValueAtTime(
              0.001,
              audioContextRef.current.currentTime + 0.15
            );

            oscillator.start(audioContextRef.current.currentTime);
            oscillator.stop(audioContextRef.current.currentTime + 0.15);
          }, index * 60);
        });
      } catch (error) {
        console.warn("Eat sound error:", error);
      }
    };
  };

  // Game over sound
  const createGameOverSound = () => {
    if (!audioContextRef.current) return null;

    return () => {
      try {
        [440, 330, 220, 165, 110].forEach((freq, index) => {
          setTimeout(() => {
            const oscillator = audioContextRef.current.createOscillator();
            const gainNode = audioContextRef.current.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContextRef.current.destination);

            oscillator.frequency.setValueAtTime(
              freq,
              audioContextRef.current.currentTime
            );
            oscillator.type = "sawtooth";

            gainNode.gain.setValueAtTime(
              0,
              audioContextRef.current.currentTime
            );
            gainNode.gain.linearRampToValueAtTime(
              0.25,
              audioContextRef.current.currentTime + 0.01
            );
            gainNode.gain.exponentialRampToValueAtTime(
              0.001,
              audioContextRef.current.currentTime + 0.4
            );

            oscillator.start(audioContextRef.current.currentTime);
            oscillator.stop(audioContextRef.current.currentTime + 0.4);
          }, index * 120);
        });
      } catch (error) {
        console.warn("Game over sound error:", error);
      }
    };
  };

  // Initialize sounds
  useEffect(() => {
    if (isClient && initAudio()) {
      soundsRef.current = {
        eat: createEatSound(),
        gameOver: createGameOverSound(),
        start: createSound(440, 0.3, "sine", 0.15),
        collision: createSound(80, 0.8, "sawtooth", 0.2),
        selfCollision: createSound(120, 0.6, "triangle", 0.18),
        correct: createSound(523.25, 0.4, "sine", 0.2), // C5
        reveal: createSound(659.25, 0.5, "sine", 0.15), // E5
      };
    }
  }, [isClient]);

  // Play sound helper
  const playSound = (soundName) => {
    if (soundsRef.current[soundName]) {
      soundsRef.current[soundName]();
    }
  };

  // Enhanced responsive game dimensions - SIGNIFICANTLY INCREASED SIZES
  const calculateGameDimensions = () => {
    // Mobile responsive dimensions - significantly increased for mobile only
    if (windowWidth <= 320) {
      // Very small screens - increased from 350 to 420 (even bigger increase)
      const size = Math.min(windowWidth - 6, 420);
      return { width: size, height: size };
    } else if (windowWidth <= 480) {
      // Small mobile screens - increased from 480 to 580 (bigger increase)
      const size = Math.min(windowWidth - 12, 580);
      return { width: size, height: size };
    } else if (windowWidth <= 768) {
      // Large mobile/small tablet - increased from 600 to 720 (significant increase)
      const size = Math.min(windowWidth - 25, 720);
      return { width: size, height: size };
    } else {
      // Desktop and tablet - KEPT SAME at 700 (no change for larger devices)
      const size = Math.min(windowWidth - 60, 700);
      return { width: size, height: size };
    }
  };

  // Game Constants - ADJUSTED FOR EVEN LARGER CANVAS
  const getGridSize = (canvasSize) => {
    if (windowWidth <= 320) {
      return Math.max(16, Math.floor(canvasSize / 22));
    } else if (windowWidth <= 480) {
      return Math.max(18, Math.floor(canvasSize / 24));
    } else if (windowWidth <= 768) {
      return Math.max(20, Math.floor(canvasSize / 26));
    }
    return Math.max(22, Math.floor(canvasSize / 30));
  };

  // Get responsive buffer for collision detection
  const getCollisionBuffer = () => {
    if (windowWidth <= 320) {
      return 15; // Smaller buffer for very small screens
    } else if (windowWidth <= 480) {
      return 20; // Reduced buffer for more placement area on mobile
    } else if (windowWidth <= 768) {
      return 20; // Reduced buffer for tablets
    }
    return 15; // Smaller buffer for desktop
  };

  // Update scoreRef when score changes
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  // --- Function to show game complete screen ---
  function showGameComplete() {
    // IMMEDIATELY STOP ALL MOVEMENT
    gameActiveRef.current = false;
    movementStartedRef.current = false;
    snakeDirectionRef.current = { x: 0, y: 0 };
    targetDirectionRef.current = { x: 0, y: 0 };
    lastMoveTimeRef.current = Number.MAX_VALUE; // Prevent any further movement

    // Play success sound
    playSound("eat");

    // Visual effect
    const scene = gameSceneRef.current;
    if (scene) {
      scene.cameras.main.flash(500, 255, 215, 0); // Golden flash
    }

    // Show game complete screen after a short delay
    setTimeout(() => {
      setIsGameStarted(false);
      setIsGameComplete(true);
      setIsLoading(false);
    }, 500);
  }

  // UI Control Functions
  const startGame = () => {
    // Resume audio context if needed
    if (
      audioContextRef.current &&
      audioContextRef.current.state === "suspended"
    ) {
      audioContextRef.current.resume();
    }

    // Call wrapper's onGameStart if provided
    if (wrapperProps.onGameStart) {
      wrapperProps.onGameStart();
    }

    setIsGameOver(false);
    setIsGameStarted(true);
    setScore(0);
    scoreRef.current = 0;
    setSpeedMultiplier(1.0);
    setCompletedQuestions(0); // Reset completed questions counter
    movementStartedRef.current = false;
    gameActiveRef.current = true;
    snakeDirectionRef.current = { x: 0, y: 0 };
    targetDirectionRef.current = { x: 0, y: 0 };
    lastValidDirectionRef.current = { x: 1, y: 0 };
    currentQuestionRef.current = null;
    nextQuestionRef.current = null; // Reset next question
    correctAnswerPositionRef.current = 1;
    nextCorrectAnswerPositionRef.current = 1;
    isGeneratingQuestionRef.current = false;
    isTransitioningRef.current = false;
    lastUpdateTimeRef.current = 0;
    lastMoveTimeRef.current = 0;
    accumulatedTimeRef.current = 0;
    positionHistoryRef.current = [];
    setQuestionText("CLICK TO START MOVING THE SNAKE");
    setQuestionOptions("");
    setIsLoading(true);
    setWrongQuestion("");
    setCorrectAnswer("");
    setShowCenterQuestion(false);
    setIsCenterQuestionActive(false);
  };

  const restartGame = () => {
    setIsGameStarted(false);
    setIsGameOver(false);
    setIsGameComplete(false);
    setIsLoading(false);
    gameActiveRef.current = false;

    if (gameRef.current && !gameRef.current.isDestroyed) {
      try {
        gameRef.current.destroy(true);
      } catch (error) {
        console.warn("Error destroying game during restart:", error);
      }
      gameRef.current = null;
    }

    snakeRef.current = [];
    scoreRef.current = 0;
    movementStartedRef.current = false;
    snakeDirectionRef.current = { x: 0, y: 0 };
    targetDirectionRef.current = { x: 0, y: 0 };
    lastValidDirectionRef.current = { x: 1, y: 0 };
    currentQuestionRef.current = null;
    nextQuestionRef.current = null; // Reset next question
    correctAnswerPositionRef.current = 1;
    nextCorrectAnswerPositionRef.current = 1;
    isGeneratingQuestionRef.current = false;
    isTransitioningRef.current = false;
    lastUpdateTimeRef.current = 0;
    lastMoveTimeRef.current = 0;
    accumulatedTimeRef.current = 0;
    positionHistoryRef.current = [];
    setWrongQuestion("");
    setCorrectAnswer("");
    setShowCenterQuestion(false);
    setIsCenterQuestionActive(false);
  };

  const goHome = () => {
    // Call wrapper's onGameEnd if provided
    if (wrapperProps.onGameEnd) {
      wrapperProps.onGameEnd();
    }

    setIsGameOver(false);
    setIsGameStarted(false);
    setIsGameComplete(false);
    setIsLoading(false);

    if (gameRef.current && !gameRef.current.isDestroyed) {
      try {
        gameRef.current.destroy(true);
      } catch (error) {
        console.warn("Error destroying game:", error);
      }
      gameRef.current = null;
    }

    // Reset game state
    gameActiveRef.current = false;
    movementStartedRef.current = false;
    snakeDirectionRef.current = { x: 0, y: 0 };
    targetDirectionRef.current = { x: 0, y: 0 };
    lastValidDirectionRef.current = { x: 1, y: 0 };
    currentQuestionRef.current = null;
    nextQuestionRef.current = null; // Reset next question
    correctAnswerPositionRef.current = 1;
    nextCorrectAnswerPositionRef.current = 1;
    isGeneratingQuestionRef.current = false;
    isTransitioningRef.current = false;
    lastUpdateTimeRef.current = 0;
    lastMoveTimeRef.current = 0;
    accumulatedTimeRef.current = 0;
    positionHistoryRef.current = [];
    setQuestionText("CLICK TO START MOVING THE SNAKE");
    setQuestionOptions("");
    setWrongQuestion("");
    setCorrectAnswer("");
    setShowCenterQuestion(false);
    setIsCenterQuestionActive(false);
  };

  // Questions data - now passed as prop to useSnakeGame
  const fallbackQuestions = [
    {
      question: "What is 5 + 3?",
      answers: ["8", "7"],
      correctAnswer: "8",
    },
    {
      question: "What is the capital of France?",
      answers: ["Paris", "London"],
      correctAnswer: "Paris",
    },
    {
      question: "What is 12 ÷ 4?",
      answers: ["3", "4"],
      correctAnswer: "3",
    },
    {
      question: "Which planet is closest to the Sun?",
      answers: ["Mercury", "Venus"],
      correctAnswer: "Mercury",
    },
    {
      question: "What is 7 × 6?",
      answers: ["42", "36"],
      correctAnswer: "42",
    },
    {
      question: "What is the largest ocean on Earth?",
      answers: ["Pacific", "Atlantic"],
      correctAnswer: "Pacific",
    },
    {
      question: "What is 15 - 8?",
      answers: ["7", "8"],
      correctAnswer: "7",
    },
    {
      question: "How many continents are there?",
      answers: ["7", "6"],
      correctAnswer: "7",
    },
    {
      question: "What is 2³ (2 cubed)?",
      answers: ["8", "6"],
      correctAnswer: "8",
    },
    {
      question: "Which gas do plants absorb?",
      answers: ["CO₂", "O₂"],
      correctAnswer: "CO₂",
    },
  ];

  // Custom hook for game logic - now passes wrapper props
  const gameLogic = useSnakeGame({
    isClient,
    isGameStarted,
    setIsGameStarted,
    setIsGameOver,
    setGameOverReason,
    setScore,
    setSpeedMultiplier,
    setQuestionText,
    setQuestionOptions,
    setIsLoading,
    setWrongQuestion,
    setCorrectAnswer,
    setShowCenterQuestion,
    setCenterQuestionText,
    setCenterQuestionOptions,
    setIsCenterQuestionActive,
    isCenterQuestionActive, // Add this
    setIsGameComplete,
    isGameComplete,
    completedQuestions,
    completedQuestionsRef,
    setCompletedQuestions,
    showGameComplete,
    gameRef,
    gameSceneRef,
    canvasContainerRef,
    gameConfigRef,
    questionDisplayRef,
    snakeRef,
    snakeDirectionRef,
    targetDirectionRef,
    lastValidDirectionRef,
    movementStartedRef,
    currentQuestionRef,
    nextQuestionRef,
    nextCorrectAnswerPositionRef,
    correctAnswerPositionRef,
    isGeneratingQuestionRef,
    isTransitioningRef,
    gameActiveRef,
    scoreRef,
    lastUpdateTimeRef,
    accumulatedTimeRef,
    lastMoveTimeRef,
    soundsRef,
    audioContextRef,
    positionHistoryRef,
    swipeStartRef,
    isSwipeActiveRef,
    windowWidth,
    calculateGameDimensions,
    getGridSize,
    getCollisionBuffer,
    playSound,
    startGame,
    restartGame,
    goHome,
    // Pass wrapper props to useSnakeGame
    customQuestions: wrapperProps.customQuestions,
    onWrongAnswer: wrapperProps.onWrongAnswer,
    topic: wrapperProps.topic,
  });

  // Pass all state and functions to children
  return React.Children.map(children, (child) => {
    return React.cloneElement(child, {
      // State
      score,
      speedMultiplier,
      isGameStarted,
      isGameOver,
      gameOverReason,
      questionText,
      questionOptions,
      isLoading,
      wrongQuestion,
      correctAnswer,
      windowWidth,
      isClient,
      showCenterQuestion,
      centerQuestionText,
      centerQuestionOptions,
      isCenterQuestionActive,
      isGameComplete,
      completedQuestions,
      responsiveStyles,

      // Refs
      gameRef,
      gameSceneRef,
      canvasContainerRef,
      gameConfigRef,
      questionDisplayRef,
      snakeRef,
      snakeDirectionRef,
      targetDirectionRef,
      lastValidDirectionRef,
      movementStartedRef,
      currentQuestionRef,
      nextQuestionRef,
      nextCorrectAnswerPositionRef,
      correctAnswerPositionRef,
      isGeneratingQuestionRef,
      isTransitioningRef,
      gameActiveRef,
      scoreRef,
      lastUpdateTimeRef,
      accumulatedTimeRef,
      lastMoveTimeRef,
      soundsRef,
      audioContextRef,
      positionHistoryRef,
      swipeStartRef,
      isSwipeActiveRef,
      completedQuestionsRef,

      // Functions
      handleButtonTouch,
      playSound,
      calculateGameDimensions,
      getGridSize,
      getCollisionBuffer,
      startGame,
      restartGame,
      goHome,
      showGameComplete,

      // Game logic functions
      ...gameLogic,
    });
  });
}
