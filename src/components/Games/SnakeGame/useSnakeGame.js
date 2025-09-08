"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
// import axios from "axios";

export function useSnakeGame(props) {
  const {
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
    isCenterQuestionActive,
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
    // New props for wrapper integration
    customQuestions = null,
    onWrongAnswer = null,
    topic = null,
  } = props;

  // Maximum dimensions to prevent overflow on larger screens
  const [questions, setQuestions] = useState([]);
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [questionsError, setQuestionsError] = useState(null);
  const searchParams = useSearchParams();

  const MAX_WIDTH = 800;
  const MAX_HEIGHT = 800;

  useEffect(() => {
    console.log("useSnakeGame - customQuestions:", customQuestions);
    console.log("useSnakeGame - topic:", topic);

    // If custom questions are provided (from wrapper), use them directly
    if (
      customQuestions &&
      Array.isArray(customQuestions) &&
      customQuestions.length > 0
    ) {
      console.log(
        "Using custom questions from wrapper:",
        customQuestions.length
      );

      // Set loading to true while processing
      setQuestionsLoading(true);

      // Transform custom questions to match expected format
      const formattedQuestions = customQuestions.map((q, index) => {
        console.log(`Formatting question ${index + 1}:`, q);

        return {
          question: q.question,
          choices: q.choices || q.answers, // Support both formats
          correctAnswer: q.correctAnswer,
          answers: q.choices || q.answers, // For compatibility
        };
      });

      console.log("Formatted questions:", formattedQuestions);
      setQuestions(formattedQuestions);
      setQuestionsLoading(false);
      setQuestionsError(null);
      return;
    }

    // If customQuestions is explicitly empty array or null, but we're expecting them
    if (customQuestions !== null && customQuestions !== undefined) {
      console.log("Custom questions provided but empty:", customQuestions);
      setQuestionsError("No questions provided from wrapper");
      setQuestionsLoading(false);
      return;
    }

    // Otherwise, use the original API fetching logic
    const fetchQuestions = async () => {
      const topicParam = searchParams.get("topic");
      const gameType = searchParams.get("gameType");

      if (!topicParam || !gameType) {
        setQuestionsError("Topic and/or gameType not found in URL.");
        setQuestionsLoading(false);
        return;
      }

      setQuestionsLoading(true);
      setQuestionsError(null);

      try {
        // Use the commented API_ROUTES or fallback endpoint
        const apiEndpoint = "/api/game/questions"; // Replace with your actual endpoint

        // const response = await axios.get(apiEndpoint, {
        //   params: {
        //     topic: topicParam,
        //     gameType: gameType,
        //   },
        // });

        const data = response.data;

        if (!data.questions || data.questions.length === 0) {
          throw new Error("No questions were found for this topic.");
        }

        // Transform questions to match expected format
        const formattedQuestions = data.questions.map((q) => ({
          question: q.question,
          choices: q.choices, // Assuming this is already an array
          correctAnswer: q.correctAnswer,
          // Add answers array for compatibility with existing logic
          answers: q.choices,
        }));

        setQuestions(formattedQuestions);
      } catch (err) {
        const errorMessage =
          axios.isAxiosError(err) && err.response?.data?.error
            ? err.response.data.error
            : err.message;
        setQuestionsError(
          errorMessage || "An unknown error occurred while fetching questions."
        );

        // Optionally set a fallback or show game over
        setGameOverReason?.("Failed to load questions. Please try again.");
      } finally {
        setQuestionsLoading(false);
      }
    };

    fetchQuestions();
  }, [searchParams, setGameOverReason, customQuestions, topic]);

  // Refs for managing questions with circular logic
  const currentQuestionIndexRef = useRef(0);
  const lastLostIndexRef = useRef(0); // Index where player last lost
  const questionsRef = useRef(questions); // Ref to track questions without causing re-renders

  // Update the questions ref whenever the prop changes
  useEffect(() => {
    questionsRef.current = questions;
    console.log("Questions updated in ref:", questions.length);
  }, [questions]);

  // Enhanced resize handler with error protection
  const handleResize = () => {
    if (!isClient) return;

    try {
      clearTimeout(window.resizeTimeout);
      window.resizeTimeout = setTimeout(() => {
        if (
          gameRef.current &&
          gameRef.current.scale &&
          !gameRef.current.isDestroyed
        ) {
          const dimensions = calculateGameDimensions();

          // Cap dimensions to prevent overflow on larger screens
          const cappedWidth = Math.min(dimensions.width, MAX_WIDTH);
          const cappedHeight = Math.min(dimensions.height, MAX_HEIGHT);

          if (cappedWidth > 0 && cappedHeight > 0) {
            try {
              // Set container dimensions
              if (canvasContainerRef.current) {
                canvasContainerRef.current.style.width = `${cappedWidth}px`;
                canvasContainerRef.current.style.height = `${cappedHeight}px`;
              }

              gameRef.current.scale.resize(cappedWidth, cappedHeight);
              gameConfigRef.current = {
                width: cappedWidth,
                height: cappedHeight,
              };
            } catch (error) {
              console.warn("Resize error caught and handled:", error);
              if (isGameStarted) {
                restartGame();
              }
            }
          }
        }
      }, 100);
    } catch (error) {
      console.warn("HandleResize error:", error);
    }
  };

  // Global swipe handler function
  const changeDirection = (direction) => {
    if (!gameActiveRef.current || !isGameStarted || isCenterQuestionActive)
      return;

    if (!movementStartedRef.current) {
      movementStartedRef.current = true;
      playSound("start");
    }
    let newDirection = { x: 0, y: 0 };
    switch (direction) {
      case "up":
        newDirection = { x: 0, y: -1 };
        break;
      case "down":
        newDirection = { x: 0, y: 1 };
        break;
      case "left":
        newDirection = { x: -1, y: 0 };
        break;
      case "right":
        newDirection = { x: 1, y: 0 };
        break;
    }
    // Check if direction is not opposite to prevent immediate self-collision
    const isOppositeDirection = (currentDir, newDir) => {
      if (currentDir.x === 0 && currentDir.y === 0) return false;
      return currentDir.x + newDir.x === 0 && currentDir.y + newDir.y === 0;
    };
    if (!isOppositeDirection(lastValidDirectionRef.current, newDirection)) {
      targetDirectionRef.current = newDirection;
      lastValidDirectionRef.current = newDirection;
      snakeDirectionRef.current = newDirection;
    }
  };

  // Global touch/pointer event handlers
  const handlePointerStart = (e) => {
    if (!gameActiveRef.current && !isGameStarted) return;

    e.preventDefault();

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    swipeStartRef.current = { x: clientX, y: clientY };
    isSwipeActiveRef.current = true;
    // Start movement if not started
    if (isGameStarted && !movementStartedRef.current) {
      movementStartedRef.current = true;
      snakeDirectionRef.current = { x: 1, y: 0 };
      targetDirectionRef.current = { x: 1, y: 0 };
      lastValidDirectionRef.current = { x: 1, y: 0 };
      playSound("start");
    }
  };

  const handlePointerMove = (e) => {
    if (
      !isSwipeActiveRef.current ||
      !swipeStartRef.current ||
      !gameActiveRef.current ||
      isCenterQuestionActive
    )
      return;

    e.preventDefault();
  };

  const handlePointerEnd = (e) => {
    if (
      !isSwipeActiveRef.current ||
      !swipeStartRef.current ||
      !gameActiveRef.current ||
      isCenterQuestionActive
    )
      return;

    e.preventDefault();

    const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
    const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;

    const deltaX = clientX - swipeStartRef.current.x;
    const deltaY = clientY - swipeStartRef.current.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const minSwipeDistance = 15;
    if (distance > minSwipeDistance) {
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        changeDirection(deltaX > 0 ? "right" : "left");
      } else {
        changeDirection(deltaY > 0 ? "down" : "up");
      }
    }
    swipeStartRef.current = null;
    isSwipeActiveRef.current = false;
  };

  // Global keyboard handler
  const handleKeyDown = (e) => {
    if (!gameActiveRef.current || isCenterQuestionActive) return;
    if (!movementStartedRef.current && isGameStarted) {
      movementStartedRef.current = true;
      snakeDirectionRef.current = { x: 1, y: 0 };
      targetDirectionRef.current = { x: 1, y: 0 };
      lastValidDirectionRef.current = { x: 1, y: 0 };
      playSound("start");
    }
    switch (e.key) {
      case "ArrowUp":
        e.preventDefault();
        changeDirection("up");
        break;
      case "ArrowDown":
        e.preventDefault();
        changeDirection("down");
        break;
      case "ArrowLeft":
        e.preventDefault();
        changeDirection("left");
        break;
      case "ArrowRight":
        e.preventDefault();
        changeDirection("right");
        break;
    }
  };

  // Set up global event listeners
  useEffect(() => {
    if (!isClient) return;

    // Resize listener
    window.addEventListener("resize", handleResize);

    // Global touch/pointer events
    document.addEventListener("touchstart", handlePointerStart, {
      passive: false,
    });
    document.addEventListener("touchmove", handlePointerMove, {
      passive: false,
    });
    document.addEventListener("touchend", handlePointerEnd, { passive: false });

    // Mouse events for desktop
    document.addEventListener("mousedown", handlePointerStart);
    document.addEventListener("mousemove", handlePointerMove);
    document.addEventListener("mouseup", handlePointerEnd);

    // Global keyboard events
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(window.resizeTimeout);

      // Clean up touch/pointer events
      document.removeEventListener("touchstart", handlePointerStart);
      document.removeEventListener("touchmove", handlePointerMove);
      document.removeEventListener("touchend", handlePointerEnd);

      // Clean up mouse events
      document.removeEventListener("mousedown", handlePointerStart);
      document.removeEventListener("mousemove", handlePointerMove);
      document.removeEventListener("mouseup", handlePointerEnd);

      // Clean up keyboard events
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isGameStarted, gameActiveRef.current, isClient, isCenterQuestionActive]);

  // Game lifecycle management
  useEffect(() => {
    if (!isClient) return;

    // Don't start game if questions are still loading or empty
    if (questionsLoading) {
      console.log("Questions still loading, waiting...");
      return;
    }

    if (questions.length === 0) {
      console.log("No questions loaded yet, waiting...");
      return;
    }

    // Reset question index and related refs when starting a new game
    // Set starting index to where player last lost, or 0 for first game
    currentQuestionIndexRef.current = lastLostIndexRef.current;
    nextQuestionRef.current = null;
    nextCorrectAnswerPositionRef.current = null;

    // Reset completed questions for new game
    completedQuestionsRef.current = 0;
    setCompletedQuestions(0);

    if (isGameStarted && !gameRef.current && canvasContainerRef.current) {
      setIsLoading(true);

      // Set container dimensions with capping
      const dimensions = calculateGameDimensions();
      const cappedWidth = Math.min(dimensions.width, MAX_WIDTH);
      const cappedHeight = Math.min(dimensions.height, MAX_HEIGHT);

      canvasContainerRef.current.style.width = `${cappedWidth}px`;
      canvasContainerRef.current.style.height = `${cappedHeight}px`;

      // Load Phaser using CDN for faster loading
      const loadPhaser = () => {
        return new Promise((resolve, reject) => {
          if (window.Phaser) {
            resolve(window.Phaser);
            return;
          }
          const script = document.createElement("script");
          script.src =
            "https://cdnjs.cloudflare.com/ajax/libs/phaser/3.70.0/phaser.min.js";
          script.onload = () => resolve(window.Phaser);
          script.onerror = reject;
          document.head.appendChild(script);
        });
      };

      loadPhaser()
        .then((Phaser) => {
          // Calculate initial dimensions with capping
          gameConfigRef.current = { width: cappedWidth, height: cappedHeight };
          const CANVAS_WIDTH = Math.max(350, cappedWidth);
          const CANVAS_HEIGHT = Math.max(350, cappedHeight);
          const GRID_SIZE = getGridSize(Math.min(CANVAS_WIDTH, CANVAS_HEIGHT));

          // Game variables
          let option1 = null;
          let option2 = null;
          let currentOrbSize = 0;

          // Scaling based on screen size
          const baseHeadScale =
            windowWidth <= 320
              ? 0.9
              : windowWidth <= 480
              ? 1.0
              : windowWidth <= 768
              ? 1.1
              : 1.2;
          const baseBodyScale =
            windowWidth <= 320
              ? 0.8
              : windowWidth <= 480
              ? 0.9
              : windowWidth <= 768
              ? 0.9
              : 1.0;
          const minTailScale =
            windowWidth <= 320
              ? 0.6
              : windowWidth <= 480
              ? 0.7
              : windowWidth <= 768
              ? 0.7
              : 0.8;
          const growthIncrement =
            windowWidth <= 320
              ? 0.01
              : windowWidth <= 480
              ? 0.015
              : windowWidth <= 768
              ? 0.02
              : 0.025;

          // OPTIMIZED SPEED SYSTEM - Fixed timestep movement
          const MOVE_INTERVAL = 120; // Base movement interval (ms)
          const MIN_MOVE_INTERVAL = 60; // Fastest movement interval
          const SPEED_REDUCTION = 5; // Reduce interval by this amount per score

          // Calculate current move interval
          const getCurrentMoveInterval = (currentScore) => {
            const interval = MOVE_INTERVAL - currentScore * SPEED_REDUCTION;
            return Math.max(MIN_MOVE_INTERVAL, interval);
          };

          // FIXED: Changed from 0.95 to 1.0 to remove gaps
          const segmentDistance = GRID_SIZE * 0.6; // Increased to remove gap

          // Pre-calculated positions for smoother movement
          const positionCache = new Map();

          function calculateSegmentScales(snakeLength, growthLevel) {
            const cacheKey = `${snakeLength}_${growthLevel}`;
            if (positionCache.has(cacheKey)) {
              return positionCache.get(cacheKey);
            }
            const scales = [];
            const currentHeadScale =
              baseHeadScale + growthLevel * growthIncrement;

            // TAPERED SNAKE: Each segment is progressively smaller
            for (let i = 0; i < snakeLength; i++) {
              // Calculate scale based on position in snake
              // Head is largest, tail is smallest
              const positionFactor = i / (snakeLength - 1);
              const segmentScale =
                minTailScale +
                (currentHeadScale - minTailScale) * (1 - positionFactor);

              // Apply additional scaling to make the tapering more pronounced
              const taperedScale =
                segmentScale * (0.8 + 0.2 * (1 - positionFactor));

              scales.push(taperedScale);
            }

            positionCache.set(cacheKey, scales);
            return scales;
          }

          function isOppositeDirection(currentDir, newDir) {
            if (currentDir.x === 0 && currentDir.y === 0) return false;
            return (
              currentDir.x + newDir.x === 0 && currentDir.y + newDir.y === 0
            );
          }

          function showTransition() {
            if (isTransitioningRef.current) return;
            isTransitioningRef.current = true;
            const overlay = document.getElementById("transitionOverlay");
            if (overlay) {
              overlay.classList.add("active");
              setTimeout(() => {
                overlay.classList.remove("active");
                isTransitioningRef.current = false;
              }, 100);
            }
          }

          function gameOver(reason) {
            // Store the index where player lost
            const currentQuestions = questionsRef.current;
            const totalQuestions = currentQuestions.length;
            lastLostIndexRef.current = currentQuestionIndexRef.current;

            // IMMEDIATELY STOP MOVEMENT
            gameActiveRef.current = false;
            movementStartedRef.current = false;
            snakeDirectionRef.current = { x: 0, y: 0 };
            targetDirectionRef.current = { x: 0, y: 0 };
            lastMoveTimeRef.current = Number.MAX_VALUE; // Prevent any further movement

            const scene = gameSceneRef.current;

            // Determine sound based on reason
            if (reason.includes("barrier")) {
              playSound("collision");
            } else if (reason.includes("consumed itself")) {
              playSound("selfCollision");
            } else {
              playSound("gameOver");
            }

            if (scene) {
              scene.cameras.main.shake(250, 0.015);
              scene.cameras.main.flash(400, 255, 0, 0, false);
              if (snakeRef.current.length > 0) {
                const head = snakeRef.current[0];
                const explosion = scene.add.particles(head.x, head.y, "pixel", {
                  scale: { start: 0.8, end: 0 },
                  alpha: { start: 1, end: 0 },
                  tint: [0xff0000, 0xff6347, 0xffa500],
                  lifespan: 800,
                  quantity: 15,
                  speed: { min: 50, max: 100 },
                  depth: 20,
                });
                setTimeout(() => {
                  if (explosion) explosion.destroy();
                }, 900);
              }
            }

            // Store the wrong question data for game over screen
            if (currentQuestionRef.current && reason.includes("Wrong answer")) {
              setWrongQuestion(currentQuestionRef.current.question);
              setCorrectAnswer(currentQuestionRef.current.correctAnswer);
            }

            setTimeout(() => {
              setIsGameStarted(false);
              setIsGameOver(true);
              setGameOverReason(reason);
              setIsLoading(false);
            }, 500);
          }

          function updateQuestionDisplay() {
            if (currentQuestionRef.current) {
              const goldenAnswer =
                correctAnswerPositionRef.current === 1
                  ? currentQuestionRef.current.correctAnswer
                  : currentQuestionRef.current.answers.find(
                      (a) => a !== currentQuestionRef.current.correctAnswer
                    );

              const purpleAnswer =
                correctAnswerPositionRef.current === 2
                  ? currentQuestionRef.current.correctAnswer
                  : currentQuestionRef.current.answers.find(
                      (a) => a !== currentQuestionRef.current.correctAnswer
                    );

              // Use full text without truncation
              const questionText = currentQuestionRef.current.question;
              const optionsText = `☀️ GOLDEN: ${goldenAnswer} | 🌑 PURPLE: ${purpleAnswer}`;

              setQuestionText(questionText);
              setQuestionOptions(optionsText);

              // Apply CSS to ensure text wraps properly
              if (questionDisplayRef.current) {
                questionDisplayRef.current.style.whiteSpace = "normal";
                questionDisplayRef.current.style.wordWrap = "break-word";
                questionDisplayRef.current.style.overflow = "hidden";
                questionDisplayRef.current.style.textOverflow = "ellipsis";
                questionDisplayRef.current.style.display = "-webkit-box";
                questionDisplayRef.current.style.webkitLineClamp = "3"; // Allow up to 3 lines
                questionDisplayRef.current.style.webkitBoxOrient = "vertical";
              }
            } else {
              setQuestionText("CLICK TO START MOVING THE SNAKE");
              setQuestionOptions("");
            }
          }

          // FIXED: Enhanced random position generator with proper boundary control
          function getRandomPosition(forbiddenCenter = null) {
            const scene = gameSceneRef.current;
            if (!scene) return { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 };

            // For mobile devices (windowWidth <= 480), use grid-based positioning
            if (windowWidth <= 480) {
              // Use a 5x5 grid centered on the snake head
              const gridSize = 5;
              const cellWidth = scene.cameras.main.width / gridSize;
              const cellHeight = scene.cameras.main.height / gridSize;

              // Center of the grid is the snake head position
              const centerX = forbiddenCenter.x;
              const centerY = forbiddenCenter.y;

              // Available grid positions (exclude center and adjacent cells)
              const availablePositions = [];

              // Generate grid positions relative to the snake head
              for (let row = -2; row <= 2; row++) {
                for (let col = -2; col <= 2; col++) {
                  // Skip center cell (0,0) and adjacent cells (within 1 cell in any direction)
                  if (Math.abs(row) <= 1 && Math.abs(col) <= 1) {
                    continue;
                  }

                  // Calculate the absolute position of this grid cell
                  const x = centerX + col * cellWidth;
                  const y = centerY + row * cellHeight;

                  // Check if this position is within the canvas (with padding for the orb size)
                  const padding = currentOrbSize * 1.2;
                  if (
                    x >= padding &&
                    x <= scene.cameras.main.width - padding &&
                    y >= padding &&
                    y <= scene.cameras.main.height - padding
                  ) {
                    availablePositions.push({ x, y });
                  }
                }
              }

              // If we have available positions, pick one randomly
              if (availablePositions.length > 0) {
                const randomIndex = Math.floor(
                  Math.random() * availablePositions.length
                );
                return availablePositions[randomIndex];
              } else {
                // Fallback: use the corners of the canvas
                const padding = currentOrbSize * 1.2;
                const corners = [
                  { x: padding, y: padding },
                  { x: scene.cameras.main.width - padding, y: padding },
                  { x: padding, y: scene.cameras.main.height - padding },
                  {
                    x: scene.cameras.main.width - padding,
                    y: scene.cameras.main.height - padding,
                  },
                ];
                const randomIndex = Math.floor(Math.random() * corners.length);
                return corners[randomIndex];
              }
            }

            // For larger screens, use the original random positioning logic
            // Get current canvas dimensions from the actual scene
            const currentCanvasWidth = scene.cameras.main.width;
            const currentCanvasHeight = scene.cameras.main.height;

            // Use the actual orb size instead of estimating
            const orbRadius = currentOrbSize || GRID_SIZE * 0.5;
            const buffer = getCollisionBuffer();

            // FIXED: Calculate safe boundaries with proper orb radius consideration
            const minX = buffer + orbRadius;
            const maxX = currentCanvasWidth - buffer - orbRadius;
            const minY = buffer + orbRadius;
            const maxY = currentCanvasHeight - buffer - orbRadius;

            // Validate bounds - ensure we have enough space
            if (maxX <= minX || maxY <= minY) {
              console.warn(
                "Canvas too small for safe orb placement, using center"
              );
              return {
                x: currentCanvasWidth / 2,
                y: currentCanvasHeight / 2,
              };
            }

            let validPosition = false;
            let x, y;
            let attempts = 0;
            const maxAttempts = 100;

            // NEW: Define forbidden area around snake head
            let forbiddenArea = null;
            if (forbiddenCenter) {
              forbiddenArea = {
                x1: forbiddenCenter.x - segmentDistance * 1.5,
                y1: forbiddenCenter.y - segmentDistance * 1.5,
                x2: forbiddenCenter.x + segmentDistance * 1.5,
                y2: forbiddenCenter.y + segmentDistance * 1.5,
              };
            }

            // FIXED: Ultra-random position generator with strict boundary enforcement
            const getUltraRandomPosition = () => {
              // Multiple entropy sources combined
              const timestamp = performance.now();
              const date = Date.now();
              let cryptoRandom1 = Math.random();
              let cryptoRandom2 = Math.random();

              // Use crypto if available for hardware randomness
              if (window.crypto && window.crypto.getRandomValues) {
                const array = new Uint32Array(4);
                window.crypto.getRandomValues(array);
                cryptoRandom1 = array[0] / (0xffffffff + 1);
                cryptoRandom2 = array[1] / (0xffffffff + 1);

                // Mix entropy sources
                const entropy1 = (array[2] * timestamp) % 1;
                const entropy2 = (array[3] * date) % 1;

                cryptoRandom1 = (cryptoRandom1 + entropy1) % 1;
                cryptoRandom2 = (cryptoRandom2 + entropy2) % 1;
              }

              // FIXED: Apply strict boundary constraints
              const finalX = minX + cryptoRandom1 * (maxX - minX);
              const finalY = minY + cryptoRandom2 * (maxY - minY);

              // FIXED: Ensure the position is strictly within bounds
              return {
                x: Math.max(minX, Math.min(maxX, finalX)),
                y: Math.max(minY, Math.min(maxY, finalY)),
              };
            };

            while (!validPosition && attempts < maxAttempts) {
              const pos = getUltraRandomPosition();
              x = pos.x;
              y = pos.y;

              // NEW: Check if position is in forbidden area
              if (forbiddenArea) {
                if (
                  x > forbiddenArea.x1 &&
                  x < forbiddenArea.x2 &&
                  y > forbiddenArea.y1 &&
                  y < forbiddenArea.y2
                ) {
                  validPosition = false;
                  attempts++;
                  continue;
                }
              }

              // Check collision with snake segments
              validPosition = true;
              for (const segment of snakeRef.current) {
                const distance = Math.sqrt(
                  (x - segment.x) ** 2 + (y - segment.y) ** 2
                );
                if (distance < orbRadius + GRID_SIZE) {
                  validPosition = false;
                  break;
                }
              }

              attempts++;
            }

            // FIXED: Enhanced fallback with strict boundary respect
            if (!validPosition) {
              console.log(
                "Using fallback position generation with strict boundaries"
              );

              // Create safe grid within strict boundaries
              const gridDensity = 8;
              const validPositions = [];

              for (let row = 0; row < gridDensity; row++) {
                for (let col = 0; col < gridDensity; col++) {
                  // Skip some positions for randomness
                  if (Math.random() < 0.2) continue;

                  const baseX =
                    minX + (col / (gridDensity - 1)) * (maxX - minX);
                  const baseY =
                    minY + (row / (gridDensity - 1)) * (maxY - minY);

                  // FIXED: Small offset that keeps position within bounds
                  const maxOffset = Math.min(
                    ((maxX - minX) / gridDensity) * 0.3,
                    ((maxY - minY) / gridDensity) * 0.3
                  );

                  const offsetX = (Math.random() - 0.5) * maxOffset;
                  const offsetY = (Math.random() - 0.5) * maxOffset;

                  const finalX = Math.max(
                    minX,
                    Math.min(maxX, baseX + offsetX)
                  );
                  const finalY = Math.max(
                    minY,
                    Math.min(maxY, baseY + offsetY)
                  );

                  // NEW: Skip positions in forbidden area
                  if (forbiddenArea) {
                    if (
                      finalX > forbiddenArea.x1 &&
                      finalX < forbiddenArea.x2 &&
                      finalY > forbiddenArea.y1 &&
                      finalY < forbiddenArea.y2
                    ) {
                      continue;
                    }
                  }

                  // Check if this position is valid (no snake collision)
                  let positionValid = true;
                  for (const segment of snakeRef.current) {
                    const distance = Math.sqrt(
                      (finalX - segment.x) ** 2 + (finalY - segment.y) ** 2
                    );
                    if (distance < orbRadius + GRID_SIZE) {
                      positionValid = false;
                      break;
                    }
                  }

                  if (positionValid) {
                    validPositions.push({ x: finalX, y: finalY });
                  }
                }
              }

              if (validPositions.length > 0) {
                // Random selection from valid positions
                const randomIndex = Math.floor(
                  Math.random() * validPositions.length
                );
                return validPositions[randomIndex];
              }

              // FIXED: Final emergency fallback with guaranteed boundary compliance
              const centerX = currentCanvasWidth / 2;
              const centerY = currentCanvasHeight / 2;
              const safeRange = Math.min(
                (maxX - minX) * 0.5,
                (maxY - minY) * 0.5
              );

              const emerX = centerX + (Math.random() - 0.5) * safeRange;
              const emerY = centerY + (Math.random() - 0.5) * safeRange;

              return {
                x: Math.max(minX, Math.min(maxX, emerX)),
                y: Math.max(minY, Math.min(maxY, emerY)),
              };
            }

            return { x, y };
          }

          function generateNewQuestion() {
            if (isGeneratingQuestionRef.current || !gameSceneRef.current)
              return;
            isGeneratingQuestionRef.current = true;
            const scene = gameSceneRef.current;

            // Clean up previous orbs
            if (option1) {
              scene.tweens.killTweensOf([option1]);
              if (option1.glow) {
                scene.tweens.killTweensOf([option1.glow]);
                option1.glow.destroy();
              }
              option1.destroy();
              option1 = null;
            }
            if (option2) {
              scene.tweens.killTweensOf([option2]);
              if (option2.glow) {
                scene.tweens.killTweensOf([option2.glow]);
                option2.glow.destroy();
              }
              option2.destroy();
              option2 = null;
            }

            // Use next question if available, otherwise generate new one
            if (nextQuestionRef.current) {
              currentQuestionRef.current = nextQuestionRef.current;
              correctAnswerPositionRef.current =
                nextCorrectAnswerPositionRef.current;
              nextQuestionRef.current = null;
            } else {
              // Circular question logic
              const currentQuestions = questionsRef.current;
              const totalQuestions = currentQuestions.length;
              const currentIndex = currentQuestionIndexRef.current;

              console.log(
                `Getting question at index ${currentIndex} from ${totalQuestions} questions`
              );

              // Get the current question
              currentQuestionRef.current = currentQuestions[currentIndex];
              correctAnswerPositionRef.current = Math.random() < 0.5 ? 1 : 2;

              console.log("Current question:", currentQuestionRef.current);

              // Update index for next question with circular logic
              currentQuestionIndexRef.current =
                (currentIndex + 1) % totalQuestions;
            }

            // Calculate orb size first - ADJUSTED FOR EVEN LARGER CANVAS
            const baseOrbSize =
              windowWidth <= 320
                ? Math.max(12, GRID_SIZE * 0.5)
                : windowWidth <= 480
                ? Math.max(14, GRID_SIZE * 0.55)
                : windowWidth <= 768
                ? Math.max(16, GRID_SIZE * 0.6)
                : Math.max(18, GRID_SIZE * 0.65);
            currentOrbSize = baseOrbSize;

            // Get snake head position
            const head = snakeRef.current[0];
            const headPos = { x: head.x, y: head.y };

            // For mobile devices (windowWidth <= 480), use grid-based positioning
            if (windowWidth <= 480) {
              // We are going to generate two positions that are far from the head and from each other
              let pos1, pos2;
              const minDistanceBetweenOrbs = GRID_SIZE * 3; // Minimum distance between the two orbs

              // Generate first orb position
              pos1 = getRandomPosition(headPos);

              // Generate second orb position, ensuring it's far from the first orb
              let attempts = 0;
              const maxAttempts = 50;
              do {
                pos2 = getRandomPosition(headPos);
                const distance = Math.sqrt(
                  (pos1.x - pos2.x) ** 2 + (pos1.y - pos2.y) ** 2
                );
                if (distance >= minDistanceBetweenOrbs) {
                  break;
                }
                attempts++;
              } while (attempts < maxAttempts);

              // If we couldn't find a good position for the second orb, use a fallback
              if (attempts >= maxAttempts) {
                // Place the second orb in a corner that is far from the first orb
                const padding = currentOrbSize * 1.2;
                const corners = [
                  { x: padding, y: padding },
                  { x: scene.cameras.main.width - padding, y: padding },
                  { x: padding, y: scene.cameras.main.height - padding },
                  {
                    x: scene.cameras.main.width - padding,
                    y: scene.cameras.main.height - padding,
                  },
                ];

                // Find the corner that is farthest from pos1
                let maxDist = 0;
                let bestCorner = corners[0];
                for (const corner of corners) {
                  const dist = Math.sqrt(
                    (corner.x - pos1.x) ** 2 + (corner.y - pos1.y) ** 2
                  );
                  if (dist > maxDist) {
                    maxDist = dist;
                    bestCorner = corner;
                  }
                }
                pos2 = bestCorner;
              }

              // Create golden orb (always option1)
              option1 = scene.add.circle(pos1.x, pos1.y, baseOrbSize, 0xffd700);
              option1.setStrokeStyle(2, 0x00ff41, 0.9).setDepth(10);
              option1.eggType = "golden";
              option1.active = true;
              option1.glow = scene.add.circle(
                pos1.x,
                pos1.y,
                baseOrbSize * 1.3,
                0xffe55c
              );
              option1.glow.setAlpha(0.4).setDepth(9);

              // Create purple orb (always option2)
              option2 = scene.add.circle(pos2.x, pos2.y, baseOrbSize, 0x9c27b0);
              option2.setStrokeStyle(2, 0x00ff41, 0.9).setDepth(10);
              option2.eggType = "purple";
              option2.active = true;
              option2.glow = scene.add.circle(
                pos2.x,
                pos2.y,
                baseOrbSize * 1.3,
                0xba68c8
              );
              option2.glow.setAlpha(0.4).setDepth(9);
            } else {
              // For larger screens, use the original positioning logic
              // FIXED: Generate positions with proper orb size consideration
              let pos1, pos2;
              const minDistanceBetweenOrbs = GRID_SIZE * 3;
              let positionAttempts = 0;
              const maxPositionAttempts = 50;

              // Generate first orb position (avoid forbidden area)
              pos1 = getRandomPosition(headPos);

              // Generate second orb position with distance constraint
              do {
                pos2 = getRandomPosition(headPos);
                const distance = Math.sqrt(
                  (pos1.x - pos2.x) ** 2 + (pos1.y - pos2.y) ** 2
                );

                if (distance >= minDistanceBetweenOrbs) {
                  break;
                }

                positionAttempts++;
              } while (positionAttempts < maxPositionAttempts);

              // FIXED: If we couldn't find a good second position, use forced separation
              if (positionAttempts >= maxPositionAttempts) {
                console.log("Applying forced orb separation");
                const separationAngle = Math.random() * Math.PI * 2;
                const separationDistance = minDistanceBetweenOrbs + GRID_SIZE;

                pos2.x =
                  pos1.x + Math.cos(separationAngle) * separationDistance;
                pos2.y =
                  pos1.y + Math.sin(separationAngle) * separationDistance;

                // FIXED: Ensure second orb is within bounds by using the boundary-safe function
                const buffer = getCollisionBuffer();
                const orbRadius = currentOrbSize;
                const currentCanvasWidth = scene.cameras.main.width;
                const currentCanvasHeight = scene.cameras.main.height;

                pos2.x = Math.max(
                  buffer + orbRadius,
                  Math.min(currentCanvasWidth - buffer - orbRadius, pos2.x)
                );
                pos2.y = Math.max(
                  buffer + orbRadius,
                  Math.min(currentCanvasHeight - buffer - orbRadius, pos2.y)
                );
              }

              // Create golden orb (always option1)
              option1 = scene.add.circle(pos1.x, pos1.y, baseOrbSize, 0xffd700);
              option1.setStrokeStyle(2, 0x00ff41, 0.9).setDepth(10);
              option1.eggType = "golden";
              option1.active = true;
              option1.glow = scene.add.circle(
                pos1.x,
                pos1.y,
                baseOrbSize * 1.3,
                0xffe55c
              );
              option1.glow.setAlpha(0.4).setDepth(9);

              // Create purple orb (always option2)
              option2 = scene.add.circle(pos2.x, pos2.y, baseOrbSize, 0x9c27b0);
              option2.setStrokeStyle(2, 0x00ff41, 0.9).setDepth(10);
              option2.eggType = "purple";
              option2.active = true;
              option2.glow = scene.add.circle(
                pos2.x,
                pos2.y,
                baseOrbSize * 1.3,
                0xba68c8
              );
              option2.glow.setAlpha(0.4).setDepth(9);
            }

            // Enhanced floating animation with controlled randomness
            const floatRange1 = 1.5 + Math.random() * 3;
            const floatDuration1 = 800 + Math.random() * 800;
            const floatRange2 = 1.5 + Math.random() * 3;
            const floatDuration2 = 800 + Math.random() * 800;

            // Add chaotic phase offset
            const phaseOffset1 = Math.random() * Math.PI * 2;
            const phaseOffset2 = Math.random() * Math.PI * 2;

            scene.tweens.add({
              targets: [option1, option1.glow],
              y: option1.y - floatRange1,
              duration: floatDuration1,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
              delay: phaseOffset1 * 100,
            });

            scene.tweens.add({
              targets: [option2, option2.glow],
              y: option2.y + floatRange2,
              duration: floatDuration2,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
              delay: phaseOffset2 * 100,
            });

            updateQuestionDisplay();
            console.log(
              `Orb positions: Option1(${option1.x.toFixed(
                1
              )}, ${option1.y.toFixed(1)}) Option2(${option2.x.toFixed(
                1
              )}, ${option2.y.toFixed(1)}) Distance: ${Math.sqrt(
                (option1.x - option2.x) ** 2 + (option1.y - option2.y) ** 2
              ).toFixed(1)}`
            );
            isGeneratingQuestionRef.current = false;
          }

          function showCenterQuestionDisplay() {
            if (!gameSceneRef.current) return;

            setIsCenterQuestionActive(true);
            setShowCenterQuestion(true);

            // Play reveal sound
            playSound("reveal");

            // Set center question content - show NEXT question
            if (nextQuestionRef.current) {
              const goldenAnswer =
                nextCorrectAnswerPositionRef.current === 1
                  ? nextQuestionRef.current.correctAnswer
                  : nextQuestionRef.current.answers.find(
                      (a) => a !== nextQuestionRef.current.correctAnswer
                    );

              const purpleAnswer =
                nextCorrectAnswerPositionRef.current === 2
                  ? nextQuestionRef.current.correctAnswer
                  : nextQuestionRef.current.answers.find(
                      (a) => a !== nextQuestionRef.current.correctAnswer
                    );

              // Use full text without truncation
              setCenterQuestionText(nextQuestionRef.current.question);
              setCenterQuestionOptions(
                `☀️ GOLDEN: ${goldenAnswer} | 🌑 PURPLE: ${purpleAnswer}`
              );
            }

            // Pause game movement
            gameActiveRef.current = false;

            // Show center display for 3 seconds
            setTimeout(() => {
              setShowCenterQuestion(false);
              setTimeout(() => {
                setIsCenterQuestionActive(false);
                gameActiveRef.current = true;
                // Ensure the question display returns to its normal size
                if (questionDisplayRef.current) {
                  questionDisplayRef.current.style.height = "";
                  questionDisplayRef.current.style.minHeight = "";
                }
              }, 300); // Transition out time
            }, 3000);
          }

          function eatCorrectOption() {
            if (isGeneratingQuestionRef.current || isTransitioningRef.current)
              return;
            playSound("eat");
            showTransition();
            isGeneratingQuestionRef.current = true;

            const newScore = scoreRef.current + 1;
            const newCompletedQuestions = completedQuestionsRef.current + 1;

            // Get current questions to check for game completion
            const currentQuestions = questionsRef.current;
            const totalQuestions = currentQuestions.length;

            // --- Check for game completion ---
            if (newCompletedQuestions >= totalQuestions) {
              // Stop all game activity immediately
              gameActiveRef.current = false;
              movementStartedRef.current = false;
              snakeDirectionRef.current = { x: 0, y: 0 };
              targetDirectionRef.current = { x: 0, y: 0 };
              lastMoveTimeRef.current = Number.MAX_VALUE; // Prevent any further movement

              // Reset for next game - start at the beginning
              lastLostIndexRef.current = 0;

              setScore(newScore);
              setCompletedQuestions(newCompletedQuestions);
              showGameComplete();
              return; // Stop the function here
            }

            const scene = gameSceneRef.current;
            const lastSegment = snakeRef.current[snakeRef.current.length - 1];

            if (snakeRef.current.length > 0) {
              const head = snakeRef.current[0];
              const eatEffect = scene.add.particles(head.x, head.y, "pixel", {
                scale: { start: 0.5, end: 0 },
                alpha: { start: 0.9, end: 0 },
                tint: [0x00ff41, 0xffd700, 0x00cc33],
                lifespan: 400,
                quantity: 8,
                speed: { min: 20, max: 40 },
                depth: 15,
              });
              setTimeout(() => {
                if (eatEffect) eatEffect.destroy();
              }, 500);
            }

            // Add new segment - it will follow the tail in the movement system
            const bodySize = GRID_SIZE - 2;
            const newBodySegment = scene.add.ellipse(
              0,
              0,
              bodySize,
              bodySize - 2,
              0x2d5d2d
            );
            newBodySegment.setStrokeStyle(1, 0x4d8d4d, 0.8);
            const newInnerDetail = scene.add.ellipse(
              0,
              0,
              bodySize - 4,
              bodySize - 6,
              0x1a4d1a
            );
            const newBodyContainer = scene.add.container(
              lastSegment.x,
              lastSegment.y,
              [newBodySegment, newInnerDetail]
            );
            newBodyContainer.setDepth(5).setScale(baseBodyScale);

            // Add to position history so it follows properly
            positionHistoryRef.current.push({
              x: lastSegment.x,
              y: lastSegment.y,
            });
            snakeRef.current.push({
              x: lastSegment.x,
              y: lastSegment.y,
              sprite: newBodyContainer,
              isHead: false,
            });

            setScore(newScore);
            setCompletedQuestions(newCompletedQuestions);

            // Update speed display
            const currentInterval = getCurrentMoveInterval(newScore);
            const baseInterval = getCurrentMoveInterval(0);
            const newSpeedMultiplier = baseInterval / currentInterval;
            setSpeedMultiplier(newSpeedMultiplier);

            const scales = calculateSegmentScales(
              snakeRef.current.length,
              newScore
            );
            snakeRef.current.forEach((segment, i) => {
              if (segment.sprite) {
                scene.tweens.add({
                  targets: segment.sprite,
                  scaleX: scales[i],
                  scaleY: scales[i],
                  duration: 150,
                  ease: "Power2.easeOut",
                });
              }
            });

            // Clean up orbs
            if (option1) {
              scene.tweens.add({
                targets: [option1, option1.glow],
                radius: 0,
                alpha: 0,
                duration: 200,
                onComplete: () => {
                  option1.destroy();
                  if (option1.glow) option1.glow.destroy();
                  option1 = null;
                },
              });
            }

            if (option2) {
              scene.tweens.add({
                targets: [option2, option2.glow],
                radius: 0,
                alpha: 0,
                duration: 200,
                onComplete: () => {
                  option2.destroy();
                  if (option2.glow) option2.glow.destroy();
                  option2 = null;
                },
              });
            }

            // Generate next question for center display
            nextQuestionRef.current =
              currentQuestions[currentQuestionIndexRef.current];
            nextCorrectAnswerPositionRef.current = Math.random() < 0.5 ? 1 : 2;

            // Update index for next question after center display
            currentQuestionIndexRef.current =
              (currentQuestionIndexRef.current + 1) % totalQuestions;

            // Show center question display with NEXT question
            showCenterQuestionDisplay();

            // Generate new question after center display
            setTimeout(() => {
              isGeneratingQuestionRef.current = false;
              generateNewQuestion();
            }, 3500); // Match center display duration
          }

          function eatWrongOption() {
            // FIXED: Store the index of the current question (the one they got wrong) before increment
            const currentQuestions = questionsRef.current;
            const totalQuestions = currentQuestions.length;
            // Calculate the index of the current question (before it was incremented in generateNewQuestion)
            lastLostIndexRef.current =
              (currentQuestionIndexRef.current - 1 + totalQuestions) %
              totalQuestions;

            // Call the wrapper's onWrongAnswer callback if provided
            if (onWrongAnswer && currentQuestionRef.current) {
              console.log(
                "Calling onWrongAnswer with:",
                currentQuestionRef.current
              );
              onWrongAnswer(currentQuestionRef.current);
            }

            // IMMEDIATELY STOP ALL MOVEMENT AND END GAME
            gameActiveRef.current = false;
            movementStartedRef.current = false;
            snakeDirectionRef.current = { x: 0, y: 0 };
            targetDirectionRef.current = { x: 0, y: 0 };
            lastMoveTimeRef.current = Number.MAX_VALUE; // Prevent any further movement

            // End game immediately without any further movement
            setTimeout(() => {
              gameOver(
                "Wrong answer! The serpent's knowledge was incomplete! 🧠❌"
              );
            }, 100);
          }

          class GameScene extends Phaser.Scene {
            constructor() {
              super({ key: "GameScene" });
            }

            preload() {
              this.add
                .graphics()
                .fillStyle(0xffffff)
                .fillRect(0, 0, 1, 1)
                .generateTexture("pixel", 1, 1)
                .destroy();
            }

            create() {
              gameSceneRef.current = this;
              gameActiveRef.current = true;

              // For mobile devices, position the snake at the center of the canvas
              let startX, startY;
              if (windowWidth <= 480) {
                // Position at center of canvas
                startX = this.cameras.main.width / 2;
                startY = this.cameras.main.height / 2;
              } else {
                // Grid-aligned starting position for larger screens
                startX =
                  Math.floor(this.cameras.main.width / 2 / GRID_SIZE) *
                  GRID_SIZE;
                startY =
                  Math.floor(this.cameras.main.height / 2 / GRID_SIZE) *
                  GRID_SIZE;
              }

              // Create snake head with increased size
              const headWidth =
                windowWidth <= 320
                  ? GRID_SIZE
                  : windowWidth <= 480
                  ? GRID_SIZE + 4
                  : GRID_SIZE + 6;
              const headHeight =
                windowWidth <= 320
                  ? GRID_SIZE - 1
                  : windowWidth <= 480
                  ? GRID_SIZE + 2
                  : GRID_SIZE + 4;

              // Create snake head
              const headBody = this.add.ellipse(
                0,
                0,
                headWidth,
                headHeight,
                0x1a4d1a
              );
              headBody.setStrokeStyle(2, 0x2d7d2d, 1);

              const eyeDistance =
                windowWidth <= 320 ? 3 : windowWidth <= 480 ? 4 : 5;
              const eyeY = -headHeight / 2 - 1;
              const eyeSize =
                windowWidth <= 320 ? 1.5 : windowWidth <= 480 ? 2 : 2.5;
              const pupilSize =
                windowWidth <= 320 ? 0.8 : windowWidth <= 480 ? 1 : 1.2;

              const leftEye = this.add.circle(
                -eyeDistance,
                eyeY,
                eyeSize,
                0xffe4b5
              );
              const rightEye = this.add.circle(
                eyeDistance,
                eyeY,
                eyeSize,
                0xffe4b5
              );
              const leftPupil = this.add.circle(
                -eyeDistance,
                eyeY,
                pupilSize,
                0x000000
              );
              const rightPupil = this.add.circle(
                eyeDistance,
                eyeY,
                pupilSize,
                0x000000
              );

              const snakeHead = this.add.container(startX, startY, [
                headBody,
                leftEye,
                rightEye,
                leftPupil,
                rightPupil,
              ]);
              snakeHead.setScale(baseHeadScale).setDepth(8);

              // Initialize position history with starting position
              positionHistoryRef.current = [{ x: startX, y: startY }];

              snakeRef.current = [
                {
                  x: startX,
                  y: startY,
                  sprite: snakeHead,
                  isHead: true,
                },
              ];

              // Create initial body segment properly positioned
              const bodySize = GRID_SIZE - 2;
              const bodyX = startX - segmentDistance;
              const bodyY = startY;

              const bodySegment = this.add.ellipse(
                0,
                0,
                bodySize,
                bodySize - 2,
                0x2d5d2d
              );
              bodySegment.setStrokeStyle(1, 0x4d8d4d, 0.8);
              const innerDetail = this.add.ellipse(
                0,
                0,
                bodySize - 4,
                bodySize - 6,
                0x1a4d1a
              );
              const bodyContainer = this.add.container(bodyX, bodyY, [
                bodySegment,
                innerDetail,
              ]);
              bodyContainer.setScale(baseBodyScale).setDepth(5);

              // Add initial body position to history
              positionHistoryRef.current.push({ x: bodyX, y: bodyY });

              snakeRef.current.push({
                x: bodyX,
                y: bodyY,
                sprite: bodyContainer,
                isHead: false,
              });

              lastUpdateTimeRef.current = 0;
              lastMoveTimeRef.current = 0;

              // Generate first question quickly - make sure we have questions loaded
              setTimeout(() => {
                const currentQuestions = questionsRef.current;
                console.log(
                  "About to generate first question, questions available:",
                  currentQuestions.length
                );

                if (currentQuestions.length > 0) {
                  generateNewQuestion();
                  setIsLoading(false);
                } else {
                  console.error("No questions available for game!");
                  setIsLoading(false);
                  gameOver("No questions available. Please try again.");
                }
              }, 100);
            }

            update(time, delta) {
              // Only update if game is active and movement has started
              if (
                !gameActiveRef.current ||
                !movementStartedRef.current ||
                snakeRef.current.length === 0 ||
                isCenterQuestionActive
              ) {
                return;
              }

              // Fixed timestep movement system
              const currentMoveInterval = getCurrentMoveInterval(
                scoreRef.current
              );

              // Check if enough time has passed for the next move
              if (time - lastMoveTimeRef.current >= currentMoveInterval) {
                // Double-check that the game is still active before moving
                if (!gameActiveRef.current) {
                  return;
                }
                this.moveSnake();
                lastMoveTimeRef.current = time;
              }
            }

            moveSnake() {
              // Check if game is still active before any movement
              if (
                !gameActiveRef.current ||
                !movementStartedRef.current ||
                isCenterQuestionActive
              ) {
                return;
              }

              const head = snakeRef.current[0];
              const direction = snakeDirectionRef.current;

              // Grid-based movement for perfect alignment
              const newX = head.x + direction.x * segmentDistance;
              const newY = head.y + direction.y * segmentDistance;

              // Check collisions before moving
              if (this.checkCollisions(newX, newY)) {
                return;
              }

              // Double-check game is still active after collision check
              if (!gameActiveRef.current) {
                return;
              }

              // Store the current head position in history before moving
              positionHistoryRef.current.unshift({ x: head.x, y: head.y });

              // Move head to new position
              head.x = newX;
              head.y = newY;

              if (head.sprite) {
                head.sprite.x = head.x;
                head.sprite.y = head.y;
                head.sprite.rotation = Math.atan2(direction.y, direction.x);
              }

              // Each segment follows the path of the head
              for (let i = 1; i < snakeRef.current.length; i++) {
                const segment = snakeRef.current[i];
                const historyIndex = i * Math.ceil(segmentDistance / GRID_SIZE);

                if (positionHistoryRef.current[historyIndex]) {
                  const targetPos = positionHistoryRef.current[historyIndex];
                  segment.x = targetPos.x;
                  segment.y = targetPos.y;

                  if (segment.sprite) {
                    segment.sprite.x = segment.x;
                    segment.sprite.y = segment.y;

                    // Calculate rotation based on direction to next segment
                    if (i < snakeRef.current.length - 1) {
                      const nextSegment = snakeRef.current[i - 1];
                      const angle = Math.atan2(
                        nextSegment.y - segment.y,
                        nextSegment.x - segment.x
                      );
                      segment.sprite.rotation = angle;
                    }
                  }
                }
              }

              // Limit position history to prevent memory issues
              const maxHistoryLength = snakeRef.current.length * 10;
              if (positionHistoryRef.current.length > maxHistoryLength) {
                positionHistoryRef.current = positionHistoryRef.current.slice(
                  0,
                  maxHistoryLength
                );
              }
            }

            checkCollisions(newHeadX, newHeadY) {
              // If game is not active, don't process any collisions
              if (!gameActiveRef.current) return true;

              // Use tighter wall collision boundaries
              const buffer = getCollisionBuffer();
              const currentCanvasWidth = this.cameras.main.width;
              const currentCanvasHeight = this.cameras.main.height;
              const headSize = GRID_SIZE;

              // For mobile devices, check if the snake is trying to move outside the canvas
              if (windowWidth <= 480) {
                // Check if trying to move outside the canvas boundaries
                if (
                  newHeadX - headSize / 2 < 0 ||
                  newHeadX + headSize / 2 > currentCanvasWidth ||
                  newHeadY - headSize / 2 < 0 ||
                  newHeadY + headSize / 2 > currentCanvasHeight
                ) {
                  gameOver("The serpent struck the mystic barrier! 🧱");
                  return true;
                }
              } else {
                // For larger screens, use the original wall collision logic
                if (
                  newHeadX - headSize / 2 < 0 ||
                  newHeadX + headSize / 2 > currentCanvasWidth ||
                  newHeadY - headSize / 2 < 0 ||
                  newHeadY + headSize / 2 > currentCanvasHeight
                ) {
                  gameOver("The serpent struck the mystic barrier! 🧱");
                  return true;
                }
              }

              // Self collision (optimized grid-based check)
              if (snakeRef.current.length > 4) {
                for (let i = 3; i < snakeRef.current.length; i++) {
                  const segment = snakeRef.current[i];

                  // FIXED: Increased collision buffer to 0.8 * GRID_SIZE
                  if (
                    Math.abs(newHeadX - segment.x) < GRID_SIZE * 0.8 &&
                    Math.abs(newHeadY - segment.y) < GRID_SIZE * 0.8
                  ) {
                    gameOver("The serpent consumed itself! 🐍");
                    return true;
                  }
                }
              }

              // Orb collision (optimized)
              const collisionRadius = currentOrbSize + segmentDistance;

              if (option1 && option1.active) {
                if (
                  Math.abs(newHeadX - option1.x) < collisionRadius &&
                  Math.abs(newHeadY - option1.y) < collisionRadius
                ) {
                  option1.active = false;
                  if (option2) option2.active = false;

                  if (correctAnswerPositionRef.current === 1) {
                    eatCorrectOption();
                  } else {
                    eatWrongOption();
                  }

                  return true;
                }
              }

              if (option2 && option2.active) {
                if (
                  Math.abs(newHeadX - option2.x) < collisionRadius &&
                  Math.abs(newHeadY - option2.y) < collisionRadius
                ) {
                  option2.active = false;
                  if (option1) option1.active = false;

                  if (correctAnswerPositionRef.current === 2) {
                    eatCorrectOption();
                  } else {
                    eatWrongOption();
                  }

                  return true;
                }
              }

              return false;
            }
          }

          const config = {
            type: Phaser.AUTO,
            width: CANVAS_WIDTH,
            height: CANVAS_HEIGHT,
            parent: "gameCanvas",
            backgroundColor: "#001100",
            scale: {
              mode: Phaser.Scale.RESIZE,
              parent: "gameCanvas",
              autoCenter: Phaser.Scale.CENTER_BOTH,
            },
            scene: [GameScene],
            render: {
              antialias: false,
              pixelArt: true,
              roundPixels: true,
              transparent: false,
              clearBeforeRender: true,
              powerPreference: "high-performance",
              batchSize: 2048,
            },
            physics: {
              default: "arcade",
              arcade: {
                fps: 60,
                fixedStep: false,
              },
            },
            fps: {
              target: 60,
              forceSetTimeOut: true,
            },
          };

          try {
            gameRef.current = new Phaser.Game(config);
          } catch (error) {
            console.error("Failed to create Phaser game:", error);
            gameOver(
              "Failed to initialize game. Please refresh and try again."
            );
            setIsLoading(false);
          }
        })
        .catch((error) => {
          console.error("Failed to load Phaser:", error);
          gameOver("Failed to load game engine. Please refresh and try again.");
          setIsLoading(false);
        });
    }

    return () => {
      if (gameRef.current && !gameRef.current.isDestroyed) {
        try {
          gameRef.current.destroy(true);
        } catch (error) {
          console.warn("Error destroying game:", error);
        }
        gameRef.current = null;
      }
    };
  }, [isGameStarted, isClient, questions, questionsLoading]); // Add questionsLoading to dependency array

  return {
    handleResize,
    changeDirection,
    handlePointerStart,
    handlePointerMove,
    handlePointerEnd,
    handleKeyDown,
    questions,
    questionsLoading,
    questionsError,
  };
}
