"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { SoundManager } from "./sounds";
import GameUI from "./GameUI";
// import { VideoData } from "@/lib/videoApi";

// Define Question interface locally
export interface Question {
  question: string;
  answers: string[];
  correctAnswer: string;
}

// MCQ type for wrong answers callback
export interface MCQ {
  question: string;
  choices: string[];
  correctAnswer: string;
}

interface Fruit {
  element: HTMLDivElement;
  correct: boolean;
  y: number;
  x: number;
  speed: number;
  size: number;
}

interface KeysPressed {
  left: boolean;
  right: boolean;
}

interface GameLogicProps {
  questions: Question[];
  video: VideoData | null;
  previousWrongAnswersCount: number;
  onGameEnd: (wrongAnswers?: MCQ[]) => void;
}

// Extend Window interface to include custom properties
declare global {
  interface Window {
    resizeTimeout?: NodeJS.Timeout;
  }
}

const GameLogic: React.FC<GameLogicProps> = ({
  questions,
  video,
  previousWrongAnswersCount,
  onGameEnd,
}) => {
  // Hydration state
  const [isClient, setIsClient] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [screenSize, setScreenSize] = useState({ width: 0, height: 0 });

  // Game state
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameRunning, setGameRunning] = useState(false);
  const [questionAnswered, setQuestionAnswered] = useState(false);
  const [basketPosition, setBasketPosition] = useState(50);
  const [showMessage, setShowMessage] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [messageType, setMessageType] = useState<"correct" | "wrong">(
    "correct"
  );
  const [showGameOver, setShowGameOver] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showCongratulations, setShowCongratulations] = useState(false);
  const [gameStartedByPlayer, setGameStartedByPlayer] = useState(false);

  // **NEW: Fullscreen states**
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [gameWasPausedByFullscreen, setGameWasPausedByFullscreen] =
    useState(false);
  const [showFullscreenMessage, setShowFullscreenMessage] = useState(false);

  // Track wrong answers for callback
  const [wrongAnswers, setWrongAnswers] = useState<MCQ[]>([]);

  // Session analytics (simplified)
  const [sessionAnalytics, setSessionAnalytics] = useState<{
    questionsAnswered: {
      question: Question;
      correct: boolean;
      timeSpent: number;
    }[];
    startTime: number;
    correctAnswers: number;
  }>({
    questionsAnswered: [],
    startTime: Date.now(),
    correctAnswers: 0,
  });

  // Refs
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const basketRef = useRef<HTMLDivElement>(null);
  const fruitsRef = useRef<Fruit[]>([]);
  const messageTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const keysPressed = useRef<KeysPressed>({ left: false, right: false });
  const animationFrameRef = useRef<number | undefined>(undefined);
  const soundManagerRef = useRef<SoundManager | null>(null);
  const hasSpawnedForQuestionRef = useRef<number>(-1);

  // **NEW: Fullscreen refs**
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const fullscreenMessageTimeoutRef = useRef<NodeJS.Timeout | undefined>(
    undefined
  );

  // Touch handling refs
  const touchStateRef = useRef<{
    isActive: boolean;
    targetPosition: number;
    smoothingFactor: number;
  }>({
    isActive: false,
    targetPosition: 50,
    smoothingFactor: 0.2,
  });

  const fruitTypes = ["apple", "orange", "banana", "grape"];

  // Get current question from props
  const getCurrentQuestion = (): Question | null => {
    if (questions.length === 0) return null;
    return questions[currentQuestion % questions.length];
  };

  // **NEW: Fullscreen utility functions**
  const enterFullscreen = useCallback(async () => {
    if (!gameContainerRef.current) return false;

    try {
      if (gameContainerRef.current.requestFullscreen) {
        await gameContainerRef.current.requestFullscreen();
      } else if ((gameContainerRef.current as any).webkitRequestFullscreen) {
        await (gameContainerRef.current as any).webkitRequestFullscreen();
      } else if ((gameContainerRef.current as any).msRequestFullscreen) {
        await (gameContainerRef.current as any).msRequestFullscreen();
      } else if ((gameContainerRef.current as any).mozRequestFullScreen) {
        await (gameContainerRef.current as any).mozRequestFullScreen();
      }
      return true;
    } catch (error) {
      console.warn("Failed to enter fullscreen:", error);
      return false;
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen();
      } else if ((document as any).msExitFullscreen) {
        await (document as any).msExitFullscreen();
      } else if ((document as any).mozCancelFullScreen) {
        await (document as any).mozCancelFullScreen();
      }
      return true;
    } catch (error) {
      console.warn("Failed to exit fullscreen:", error);
      return false;
    }
  }, []);

  const checkFullscreenStatus = useCallback(() => {
    const isCurrentlyFullscreen = !!(
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).msFullscreenElement ||
      (document as any).mozFullScreenElement
    );

    setIsFullscreen(isCurrentlyFullscreen);
    return isCurrentlyFullscreen;
  }, []);

  // **NEW: Handle fullscreen changes**
  const handleFullscreenChange = useCallback(() => {
    const isCurrentlyFullscreen = checkFullscreenStatus();

    if (!isCurrentlyFullscreen && gameRunning && gameStartedByPlayer) {
      // Exited fullscreen while game was running - pause the game
      setGameRunning(false);
      setGameWasPausedByFullscreen(true);

      // Show message about game being paused
      setShowFullscreenMessage(true);
      setMessageText("🔄 Game Paused - Exited Fullscreen");
      setMessageType("wrong");

      // Clear the message after 3 seconds
      if (fullscreenMessageTimeoutRef.current) {
        clearTimeout(fullscreenMessageTimeoutRef.current);
      }
      fullscreenMessageTimeoutRef.current = setTimeout(() => {
        setShowFullscreenMessage(false);
      }, 3000);

      // Clear any existing fruits
      fruitsRef.current.forEach((fruit) => {
        if (fruit.element && fruit.element.parentNode) {
          fruit.element.remove();
        }
      });
      fruitsRef.current = [];

      soundManagerRef.current?.play("wrong");
    } else if (isCurrentlyFullscreen && gameWasPausedByFullscreen) {
      // Re-entered fullscreen after being paused - resume game
      setGameWasPausedByFullscreen(false);
      setShowFullscreenMessage(false);
      setGameRunning(true);

      // Clear message timeouts
      if (fullscreenMessageTimeoutRef.current) {
        clearTimeout(fullscreenMessageTimeoutRef.current);
      }

      soundManagerRef.current?.play("catch");
    }
  }, [gameRunning, gameStartedByPlayer, gameWasPausedByFullscreen]);

  // **NEW: Auto-enter fullscreen when game starts**
  const handleStartPlaying = useCallback(async () => {
    setShowInstructions(false);
    setGameStartedByPlayer(true);

    // Try to enter fullscreen
    const success = await enterFullscreen();

    if (success) {
      // Wait a moment for fullscreen to be established, then start the game
      setTimeout(() => {
        setGameRunning(true);
        setGameWasPausedByFullscreen(false);
      }, 300);
    } else {
      // Fallback: start game without fullscreen
      console.warn("⚠️ Could not enter fullscreen, starting game normally");
      setGameRunning(true);
      setGameWasPausedByFullscreen(false);
    }
  }, [enterFullscreen]);

  // Enhanced responsive sizing functions
  const getResponsiveValue = useCallback(
    (mobile: number, tablet: number, desktop: number) => {
      if (screenSize.width <= 480) return mobile;
      if (screenSize.width <= 768) return mobile * 1.1;
      if (screenSize.width <= 1024) return tablet;
      return desktop;
    },
    [screenSize.width]
  );

  const getBasketSize = useCallback(() => {
    if (isLandscape && screenSize.height < 500) {
      return {
        width: Math.max(40, Math.min(70, screenSize.width * 0.08)),
        height: Math.max(20, Math.min(35, screenSize.height * 0.08)),
      };
    }

    if (isMobile) {
      if (screenSize.width <= 320) {
        return { width: 50, height: 25 };
      } else if (screenSize.width <= 480) {
        return { width: 60, height: 30 };
      } else {
        return { width: 80, height: 40 };
      }
    }

    return {
      width: isLandscape
        ? Math.min(100, screenSize.width * 0.08)
        : Math.min(120, screenSize.width * 0.1),
      height: isLandscape
        ? Math.min(55, screenSize.height * 0.08)
        : Math.min(60, screenSize.height * 0.08),
    };
  }, [isLandscape, isMobile, screenSize]);

  const getFontSizes = useCallback(() => {
    const baseSize = Math.max(10, Math.min(16, screenSize.width * 0.025));
    return {
      question: isLandscape ? baseSize * 0.9 : baseSize * 1.2,
      stats: isLandscape ? baseSize * 0.7 : baseSize * 0.9,
      message: isLandscape ? baseSize * 1.1 : baseSize * 1.4,
      gameOver: isLandscape ? baseSize * 1.0 : baseSize * 1.3,
      instruction: isLandscape ? baseSize * 0.6 : baseSize * 0.8,
    };
  }, [screenSize.width, screenSize.height, isLandscape]);

  // Enhanced responsive breakpoint detection
  useEffect(() => {
    const updateScreenInfo = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isLandscapeOrientation =
        width > height && (width >= 768 || (width >= 600 && height <= 500));
      const isMobileDevice =
        width <= 768 || ("ontouchstart" in window && width <= 1024);

      setScreenSize({ width, height });
      setIsLandscape(isLandscapeOrientation);
      setIsMobile(isMobileDevice);

      // Adjust touch sensitivity based on screen size
      touchStateRef.current.smoothingFactor = isMobileDevice
        ? width <= 480
          ? 0.25
          : 0.2
        : 0.15;
    };

    updateScreenInfo();

    const handleResize = () => {
      // Debounce resize events
      if (window.resizeTimeout) {
        clearTimeout(window.resizeTimeout);
      }
      window.resizeTimeout = setTimeout(updateScreenInfo, 100);
    };

    const handleOrientationChange = () => {
      // Handle orientation change with delay for mobile browsers
      setTimeout(updateScreenInfo, 150);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleOrientationChange);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleOrientationChange);
      if (window.resizeTimeout) {
        clearTimeout(window.resizeTimeout);
      }
    };
  }, []);

  // **NEW: Setup fullscreen event listeners**
  useEffect(() => {
    if (!isClient) return;

    // Add event listeners for fullscreen changes
    const events = [
      "fullscreenchange",
      "webkitfullscreenchange",
      "mozfullscreenchange",
      "MSFullscreenChange",
    ];

    events.forEach((event) => {
      document.addEventListener(event, handleFullscreenChange);
    });

    // Initial fullscreen status check
    checkFullscreenStatus();

    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, handleFullscreenChange);
      });

      if (fullscreenMessageTimeoutRef.current) {
        clearTimeout(fullscreenMessageTimeoutRef.current);
      }
    };
  }, [isClient, handleFullscreenChange, checkFullscreenStatus]);

  // Initialize sound manager with better error handling
  useEffect(() => {
    if (isClient) {
      soundManagerRef.current = new SoundManager();

      const handleFirstInteraction = async () => {
        try {
          if (soundManagerRef.current) {
            await soundManagerRef.current.play("catch");
          }
        } catch (error) {}
        document.removeEventListener("click", handleFirstInteraction);
        document.removeEventListener("touchstart", handleFirstInteraction);
      };

      document.addEventListener("click", handleFirstInteraction);
      document.addEventListener("touchstart", handleFirstInteraction);

      return () => {
        document.removeEventListener("click", handleFirstInteraction);
        document.removeEventListener("touchstart", handleFirstInteraction);
      };
    }
  }, [isClient]);

  // Enhanced responsive fruit size calculation
  const calculateFruitSize = (text: string): number => {
    const baseSize = getResponsiveValue(35, 50, 65);
    const maxSize = getResponsiveValue(70, 90, 120);
    const maxLength = 25;
    const textLength = text.length;

    // Scale size based on text length and screen constraints
    const sizeFactor = Math.min(textLength / maxLength, 1);
    let calculatedSize = baseSize + sizeFactor * (maxSize - baseSize);

    // Additional constraints for very small screens
    if (screenSize.width <= 320) {
      calculatedSize = Math.min(calculatedSize, 55);
    } else if (screenSize.width <= 480) {
      calculatedSize = Math.min(calculatedSize, 70);
    }

    // Ensure minimum readable size
    return Math.max(baseSize, Math.min(maxSize, calculatedSize));
  };

  const calculateFontSize = (fruitSize: number, textLength: number): number => {
    const baseFontSize = getResponsiveValue(6, 8, 10);
    const maxFontSize = getResponsiveValue(10, 12, 14);

    let fontSize;
    if (textLength <= 2) {
      fontSize = Math.min(maxFontSize, fruitSize / 4);
    } else if (textLength <= 5) {
      fontSize = Math.min(maxFontSize * 0.9, fruitSize / 5);
    } else if (textLength <= 10) {
      fontSize = Math.min(maxFontSize * 0.8, fruitSize / 6);
    } else {
      fontSize = Math.max(baseFontSize, fruitSize / 8);
    }

    // Additional constraints for very small screens
    if (screenSize.width <= 320) {
      fontSize = Math.min(fontSize, 8);
    } else if (screenSize.width <= 480) {
      fontSize = Math.min(fontSize, 10);
    }

    return Math.max(baseFontSize, fontSize);
  };

  // Enhanced catch effect with responsive sizing
  const createCatchEffect = (x: number, y: number) => {
    if (!gameAreaRef.current) return;

    soundManagerRef.current?.play("catch");

    const effectCount = getResponsiveValue(4, 6, 8);
    const effectSize = getResponsiveValue(12, 16, 20);

    for (let i = 0; i < effectCount; i++) {
      const effect = document.createElement("div");
      effect.className = "catch-effect";
      effect.style.left = x + (Math.random() - 0.5) * 60 + "px";
      effect.style.top = y + (Math.random() - 0.5) * 60 + "px";
      effect.style.width = effectSize + "px";
      effect.style.height = effectSize + "px";
      effect.style.animationDelay = i * 0.04 + "s";
      gameAreaRef.current.appendChild(effect);

      setTimeout(() => {
        if (effect.parentNode) {
          effect.remove();
        }
      }, 700);
    }
  };

  const displayMessage = (text: string, type: "correct" | "wrong") => {
    setMessageText(text);
    setMessageType(type);
    setShowMessage(true);

    soundManagerRef.current?.play(type);

    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }
    messageTimeoutRef.current = setTimeout(
      () => {
        setShowMessage(false);
      },
      isMobile ? 2000 : 2200
    );
  };

  // Enhanced basket position update with bounds checking
  const updateBasketPosition = useCallback(() => {
    if (!gameAreaRef.current || !basketRef.current) return;

    const basketSize = getBasketSize();
    const gameAreaWidth = gameAreaRef.current.offsetWidth;
    const maxLeft = Math.max(0, gameAreaWidth - basketSize.width);
    const leftPosition = Math.max(
      0,
      Math.min(maxLeft, (basketPosition / 100) * maxLeft)
    );

    basketRef.current.style.left = leftPosition + "px";
    basketRef.current.style.width = basketSize.width + "px";
    basketRef.current.style.height = basketSize.height + "px";
  }, [basketPosition, getBasketSize]);

  // Enhanced fruit spawning with better positioning and double spawn prevention
  const spawnAllFruits = useCallback(() => {
    // Only spawn if game has been started by player and questions are loaded
    if (
      !gameRunning ||
      !gameStartedByPlayer ||
      questionAnswered ||
      fruitsRef.current.length > 0 ||
      !gameAreaRef.current ||
      questions.length === 0
    ) {
      return;
    }

    const q = getCurrentQuestion();
    if (!q) return;

    // Additional safety check to prevent double spawning
    if (document.querySelectorAll(".fruit").length > 0) {
      return;
    }

    soundManagerRef.current?.play("spawn");

    const gameAreaWidth = gameAreaRef.current.offsetWidth;
    const sectionWidth = gameAreaWidth / 4;
    const padding = getResponsiveValue(3, 6, 10);

    // Clear existing fruits
    fruitsRef.current.forEach((fruit) => {
      if (fruit.element && fruit.element.parentNode) {
        fruit.element.remove();
      }
    });
    fruitsRef.current = [];

    q.answers.forEach((answer: string, index: number) => {
      const fruit = document.createElement("div");
      const fruitSize = calculateFruitSize(answer);
      const fontSize = calculateFontSize(fruitSize, answer.length);

      fruit.className = `fruit ${fruitTypes[index]}`;
      fruit.textContent = answer;

      // Enhanced responsive styling
      fruit.style.width = fruitSize + "px";
      fruit.style.height = fruitSize + "px";
      fruit.style.fontSize = fontSize + "px";
      fruit.style.lineHeight = "1.1";
      fruit.style.display = "flex";
      fruit.style.alignItems = "center";
      fruit.style.justifyContent = "center";
      fruit.style.textAlign = "center";
      fruit.style.wordWrap = "break-word";
      fruit.style.overflowWrap = "break-word";
      fruit.style.hyphens = "auto";
      fruit.style.maxWidth =
        Math.min(fruitSize, gameAreaWidth / 4 - padding * 2) + "px";

      // Enhanced positioning with collision avoidance
      const xPosition = index * sectionWidth + sectionWidth / 2 - fruitSize / 2;
      const fruitLeft = Math.max(
        padding,
        Math.min(gameAreaWidth - fruitSize - padding, xPosition)
      );

      fruit.style.left = fruitLeft + "px";
      fruit.style.position = "absolute";
      fruit.style.top = "-120px";

      // Enhanced interaction prevention with proper type casting
      fruit.style.pointerEvents = "none";
      fruit.style.userSelect = "none";
      (fruit.style as any).webkitUserSelect = "none";
      fruit.style.touchAction = "none";
      (fruit.style as any).webkitTouchCallout = "none";
      (fruit.style as any).webkitUserDrag = "none";
      (fruit.style as any).MozUserSelect = "none";
      (fruit.style as any).msUserSelect = "none";

      gameAreaRef.current!.appendChild(fruit);
      fruitsRef.current.push({
        element: fruit,
        correct: answer === q.correctAnswer,
        y: -fruitSize - 30,
        x: fruitLeft,
        speed: getResponsiveValue(1.0, 1.5, 2.0) + Math.random() * 0.3,
        size: fruitSize,
      });
    });
  }, [
    gameRunning,
    gameStartedByPlayer,
    questionAnswered,
    questions.length,
    currentQuestion,
    getResponsiveValue,
    calculateFruitSize,
    calculateFontSize,
  ]);

  // Enhanced collision detection with completion check
  const checkCollisions = useCallback(() => {
    if (!basketRef.current || !gameAreaRef.current) return;

    const basketRect = basketRef.current.getBoundingClientRect();
    const gameAreaRect = gameAreaRef.current.getBoundingClientRect();

    fruitsRef.current.forEach((fruit) => {
      const fruitRect = fruit.element.getBoundingClientRect();

      // Enhanced collision detection with overlap threshold
      const overlapThreshold = isMobile ? 0.6 : 0.7;
      const basketCenterX = basketRect.left + basketRect.width / 2;
      const fruitCenterX = fruitRect.left + fruitRect.width / 2;
      const horizontalDistance = Math.abs(basketCenterX - fruitCenterX);
      const maxHorizontalDistance =
        ((basketRect.width + fruitRect.width) / 2) * overlapThreshold;

      if (
        fruitRect.bottom >= basketRect.top &&
        fruitRect.top <= basketRect.bottom &&
        horizontalDistance <= maxHorizontalDistance
      ) {
        // Calculate effect position relative to game area
        const effectX = fruitRect.left - gameAreaRect.left;
        const effectY = fruitRect.top - gameAreaRect.top;
        createCatchEffect(effectX, effectY);

        // Enhanced analytics tracking
        const currentQuestionData = getCurrentQuestion();
        if (currentQuestionData) {
          const timeSpent = Date.now() - sessionAnalytics.startTime;
          setSessionAnalytics((prev) => ({
            ...prev,
            questionsAnswered: [
              ...prev.questionsAnswered,
              {
                question: currentQuestionData,
                correct: fruit.correct,
                timeSpent,
              },
            ],
            correctAnswers: prev.correctAnswers + (fruit.correct ? 1 : 0),
            startTime: Date.now(),
          }));

          // Track wrong answers for callback
          if (!fruit.correct) {
            const wrongAnswer: MCQ = {
              question: currentQuestionData.question,
              choices: currentQuestionData.answers,
              correctAnswer: currentQuestionData.correctAnswer,
            };
            setWrongAnswers((prev) => [...prev, wrongAnswer]);
          }
        }

        if (fruit.correct) {
          setScore((prev) => prev + 10);
          displayMessage("🎉 Perfect Catch! +10 points! 🎉", "correct");
        } else {
          setLives((prev) => {
            const newLives = prev - 1;
            if (newLives <= 0) {
              setGameRunning(false);
              setTimeout(() => {
                setShowGameOver(true);
                // Call onGameEnd with wrong answers when game ends
                onGameEnd(wrongAnswers);
              }, 200);
            }
            return newLives;
          });
          displayMessage("❌ Wrong answer! -1 life! ❌", "wrong");
        }

        setQuestionAnswered(true);

        // Clear all fruits
        fruitsRef.current.forEach((f) => {
          if (f.element && f.element.parentNode) {
            f.element.remove();
          }
        });
        fruitsRef.current = [];

        // Check if all questions are completed
        const nextQuestion = currentQuestion + 1;
        if (nextQuestion >= questions.length) {
          // All questions completed - show congratulations
          setGameRunning(false);
          setTimeout(() => {
            setShowCongratulations(true);
            // Call onGameEnd with wrong answers
            onGameEnd(wrongAnswers);
          }, 500);
        } else {
          // Move to next question
          setTimeout(() => {
            setCurrentQuestion(nextQuestion);
            setQuestionAnswered(false);
            hasSpawnedForQuestionRef.current = -1;
          }, 300);
        }
      }
    });
  }, [
    questions.length,
    isMobile,
    sessionAnalytics.startTime,
    currentQuestion,
    wrongAnswers,
    onGameEnd,
  ]);

  const handleFruitMissed = useCallback(() => {
    // This function is called when a fruit (especially correct answers) falls off screen
    setLives((prev) => {
      const newLives = prev - 1;
      if (newLives <= 0) {
        setGameRunning(false);
        setTimeout(() => {
          setShowGameOver(true);
          // Call onGameEnd with wrong answers when game ends
          onGameEnd(wrongAnswers);
        }, 300);
      }
      return newLives;
    });
    displayMessage("💔 Missed the correct answer! ", "wrong");
  }, [wrongAnswers, onGameEnd]);

  // Enhanced game loop with better performance
  const gameLoop = useCallback(() => {
    if (!gameRunning) {
      if (animationFrameRef.current) {
        animationFrameRef.current = requestAnimationFrame(gameLoop);
      }
      return;
    }

    const moveSpeed = getResponsiveValue(1.2, 1.5, 2.0);

    // Keyboard movement
    if (keysPressed.current.left) {
      setBasketPosition((prev) => Math.max(0, prev - moveSpeed));
    }
    if (keysPressed.current.right) {
      setBasketPosition((prev) => Math.min(100, prev + moveSpeed));
    }

    // Touch movement with enhanced smoothing
    if (touchStateRef.current.isActive) {
      setBasketPosition((prev) => {
        const diff = touchStateRef.current.targetPosition - prev;
        const smoothing = Math.min(
          touchStateRef.current.smoothingFactor,
          Math.abs(diff) * 0.1
        );
        return prev + diff * smoothing;
      });
    }

    // Enhanced fruit movement with bounds checking
    fruitsRef.current.forEach((fruit, index) => {
      fruit.y += fruit.speed;

      if (fruit.element && fruit.element.parentNode) {
        fruit.element.style.transform = `translateY(${fruit.y}px)`;

        // Remove fruits that fall off screen
        if (
          fruit.y >
          (gameAreaRef.current?.offsetHeight || 0) + fruit.size + 100
        ) {
          fruit.element.remove();
          fruitsRef.current.splice(index, 1);
        }
      }
    });

    checkCollisions();
    animationFrameRef.current = requestAnimationFrame(gameLoop);
  }, [gameRunning, checkCollisions, getResponsiveValue]);

  // **MODIFIED: Enhanced restart game function with fullscreen handling**
  const restartGame = useCallback(() => {
    setGameRunning(true);
    setGameStartedByPlayer(true);
    setScore(0);
    setLives(3);
    setCurrentQuestion(0);
    setQuestionAnswered(false);
    setBasketPosition(50);
    setShowGameOver(false);
    setShowCongratulations(false);
    setShowMessage(false);
    setShowFullscreenMessage(false);
    setWrongAnswers([]);
    setGameWasPausedByFullscreen(false);
    hasSpawnedForQuestionRef.current = -1;

    // Reset analytics
    setSessionAnalytics({
      questionsAnswered: [],
      startTime: Date.now(),
      correctAnswers: 0,
    });

    touchStateRef.current = {
      isActive: false,
      targetPosition: 50,
      smoothingFactor: isMobile ? 0.2 : 0.15,
    };

    // Clear existing fruits
    fruitsRef.current.forEach((fruit) => {
      if (fruit.element && fruit.element.parentNode) {
        fruit.element.remove();
      }
    });
    fruitsRef.current = [];

    // Clear message timeouts
    if (fullscreenMessageTimeoutRef.current) {
      clearTimeout(fullscreenMessageTimeoutRef.current);
    }

    // If not in fullscreen, try to enter it
    if (!isFullscreen) {
      enterFullscreen();
    }
  }, [isMobile, isFullscreen, enterFullscreen]);

  // Enhanced touch handlers with better responsiveness
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!gameRunning || !gameAreaRef.current) return;

    const touch = e.touches[0];
    const gameAreaRect = gameAreaRef.current.getBoundingClientRect();
    const touchX = touch.clientX - gameAreaRect.left;
    const newPosition = (touchX / gameAreaRect.width) * 100;

    touchStateRef.current = {
      isActive: true,
      targetPosition: Math.max(5, Math.min(95, newPosition)),
      smoothingFactor: screenSize.width <= 480 ? 0.25 : 0.2,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!gameRunning || !gameAreaRef.current || !touchStateRef.current.isActive)
      return;

    const touch = e.touches[0];
    const gameAreaRect = gameAreaRef.current.getBoundingClientRect();
    const touchX = touch.clientX - gameAreaRect.left;
    const newPosition = (touchX / gameAreaRect.width) * 100;

    touchStateRef.current.targetPosition = Math.max(
      5,
      Math.min(95, newPosition)
    );
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    touchStateRef.current.isActive = false;
  };

  // Enhanced mouse movement for desktop
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!gameRunning || !gameAreaRef.current || isMobile) return;

    const gameAreaRect = gameAreaRef.current.getBoundingClientRect();
    const mouseX = e.clientX - gameAreaRect.left;
    const newPosition = (mouseX / gameAreaRef.current.offsetWidth) * 100;

    setBasketPosition(Math.max(5, Math.min(95, newPosition)));
  };

  // Get session statistics
  const getSessionStats = () => {
    if (sessionAnalytics.questionsAnswered.length === 0) return null;

    return {
      totalQuestions: sessionAnalytics.questionsAnswered.length,
      correctAnswers: sessionAnalytics.correctAnswers,
      accuracy:
        sessionAnalytics.correctAnswers /
        sessionAnalytics.questionsAnswered.length,
      averageTime:
        sessionAnalytics.questionsAnswered.reduce(
          (sum, q) => sum + q.timeSpent,
          0
        ) / sessionAnalytics.questionsAnswered.length,
    };
  };

  // Effects with enhanced cleanup
  useEffect(() => {
    setIsClient(true);
    const timer = setTimeout(() => {
      // Only show instructions if questions are available
      if (questions.length > 0) {
        setShowInstructions(true);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [questions.length]);

  useEffect(() => {
    if (isClient) {
      updateBasketPosition();
    }
  }, [basketPosition, updateBasketPosition, isClient]);

  // Enhanced useEffect - prevents spawning until player starts and questions are loaded
  useEffect(() => {
    if (
      !questionAnswered &&
      gameRunning &&
      gameStartedByPlayer &&
      isClient &&
      fruitsRef.current.length === 0 &&
      questions.length > 0 &&
      hasSpawnedForQuestionRef.current !== currentQuestion
    ) {
      hasSpawnedForQuestionRef.current = currentQuestion;

      const timer = setTimeout(() => {
        if (
          fruitsRef.current.length === 0 &&
          gameRunning &&
          !questionAnswered &&
          gameStartedByPlayer
        ) {
          spawnAllFruits();
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [
    currentQuestion,
    questionAnswered,
    gameRunning,
    gameStartedByPlayer,
    isClient,
    questions.length,
  ]);

  useEffect(() => {
    if (isClient) {
      animationFrameRef.current = requestAnimationFrame(gameLoop);
      return () => {
        if (animationFrameRef.current !== undefined) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };
    }
  }, [gameLoop, isClient]);

  // Enhanced keyboard handlers with better responsiveness
  useEffect(() => {
    if (!isClient) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameRunning) return;

      e.preventDefault();

      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysPressed.current.left = true;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysPressed.current.right = true;
      }

      // **NEW: ESC key to exit fullscreen**
      if (e.key === "Escape" && isFullscreen) {
        exitFullscreen();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      e.preventDefault();

      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysPressed.current.left = false;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysPressed.current.right = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gameRunning, isClient, isFullscreen, exitFullscreen]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (messageTimeoutRef.current) {
        clearTimeout(messageTimeoutRef.current);
      }
      if (fullscreenMessageTimeoutRef.current) {
        clearTimeout(fullscreenMessageTimeoutRef.current);
      }
      if (animationFrameRef.current !== undefined) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      // Clear any remaining fruits
      fruitsRef.current.forEach((fruit) => {
        if (fruit.element && fruit.element.parentNode) {
          fruit.element.remove();
        }
      });
      fruitsRef.current = [];
    };
  }, []);

  if (!isClient) {
    return null;
  }

  const currentQuestionData = getCurrentQuestion();

  // **ENHANCED GAME HANDLERS WITH NEW FUNCTIONS**
  const gameHandlers = {
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleMouseMove,
    handleFruitMissed,
    restartGame,
    setShowInstructions: handleStartPlaying, // Use fullscreen-enabled handler
    getSessionStats,
    // **NEW: Fullscreen handlers**
    enterFullscreen,
    exitFullscreen,
    isFullscreen,
    gameWasPausedByFullscreen,
    // Add missing methods
    generateNewQuestions: () => {},
    shuffleQuestions: () => {},
  };

  return (
    <div
      ref={gameContainerRef}
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#000", // Black background for fullscreen
        position: "relative",
      }}
    >
      <GameUI
        // Game state props
        isClient={isClient}
        isLandscape={isLandscape}
        isMobile={isMobile}
        screenSize={screenSize}
        currentQuestion={currentQuestion}
        score={score}
        lives={lives}
        gameRunning={gameRunning}
        questionAnswered={questionAnswered}
        basketPosition={basketPosition}
        showMessage={showMessage || showFullscreenMessage} // Show fullscreen messages too
        messageText={messageText}
        messageType={messageType}
        showGameOver={showGameOver}
        showInstructions={showInstructions}
        showCongratulations={showCongratulations}
        currentQuestionData={currentQuestionData}
        sessionStats={getSessionStats()}
        // Refs
        gameAreaRef={gameAreaRef}
        basketRef={basketRef}
        // Utility functions
        getResponsiveValue={getResponsiveValue}
        getBasketSize={getBasketSize}
        getFontSizes={getFontSizes}
        // Handlers
        gameHandlers={gameHandlers}
        // **NEW: Pass fullscreen states**
        isFullscreen={isFullscreen}
        gameWasPausedByFullscreen={gameWasPausedByFullscreen}
        // Missing props
        gameQuestions={questions}
        currentCategory={video?.category || "default"}
      />

      {/* **NEW: Resume game button when paused by fullscreen exit** */}
      {gameWasPausedByFullscreen &&
        !gameRunning &&
        !showInstructions &&
        !showGameOver &&
        !showCongratulations && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              backgroundColor: "rgba(0, 0, 0, 0.9)",
              padding: "30px",
              borderRadius: "15px",
              textAlign: "center",
              zIndex: 10000,
              color: "white",
              fontFamily: "Fredoka One, cursive",
            }}
          >
            <div style={{ marginBottom: "20px", fontSize: "20px" }}>
              ⏸️ Game Paused
            </div>
            <div
              style={{ marginBottom: "20px", fontSize: "14px", color: "#ccc" }}
            >
              Game was paused when you exited fullscreen
            </div>
            <button
              onClick={async () => {
                const success = await enterFullscreen();
                if (success) {
                  // Fullscreen change handler will resume the game
                } else {
                  // Fallback: resume without fullscreen
                  setGameWasPausedByFullscreen(false);
                  setGameRunning(true);
                }
              }}
              style={{
                padding: "15px 30px",
                fontSize: "16px",
                backgroundColor: "#22c55e",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontFamily: "Fredoka One, cursive",
                marginRight: "10px",
              }}
            >
              🔲 Resume in Fullscreen
            </button>
          </div>
        )}
    </div>
  );
};

export default GameLogic;
