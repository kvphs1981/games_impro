"use client";
import React, {
  useState,
  useCallback,
  useEffect,
  useRef,
  Suspense,
} from "react";
import { Canvas } from "@react-three/fiber";
import {
  Model,
  McqUI,
  useMcqState,
  HeartsDisplay,
  HeartBreakAnimation,
} from "./Model";
import InstructionsModal from "./InstructionsModal";
import TouchControls from "./TouchControls";
// import { VideoData } from "@/lib/videoApi";

// Type definitions
type GameState = "instructions" | "playing" | "gameOver" | "paused";
type GameOverReason = "default" | "completed" | "hearts";

interface McqItem {
  question: string;
  answers: string[];
  correctAnswer: string;
}

interface MCQ {
  question: string;
  choices: string[];
  correctAnswer: string;
}

interface CityRunMainProps {
  mcqs: MCQ[];
  onGameStart?: () => void;
  onGameEnd?: (wrongAnswers?: MCQ[]) => void;
  onFullscreenToggle?: (isFullscreen: boolean) => void;
  externalFullscreenControl?: boolean;
  previousWrongAnswersCount?: number;
}

interface GameSession {
  startIndex: number;
  questionsAnswered: number;
  totalQuestionsAnswered: number;
  isFirstAttempt: boolean;
}

// Resume Modal Component
function ResumeModal({ onResume }: { onResume: () => void }) {
  return (
    <div className="fixed inset-0 z-[10000] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl border border-gray-200 dark:border-gray-700">
        <div className="text-center mb-6">
          <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4">
            <svg
              className="w-8 h-8 text-blue-600 dark:text-blue-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.5a2.5 2.5 0 015 0H17"
              />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            City Run Paused
          </h3>
          <p className="text-gray-600 dark:text-gray-300">
            You exited fullscreen mode. Click resume to continue playing where
            you left off.
          </p>
        </div>

        <button
          onClick={onResume}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.5a2.5 2.5 0 015 0H17"
            />
          </svg>
          Resume Now
        </button>

        <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-3">
          The game will resume in fullscreen mode
        </p>
      </div>
    </div>
  );
}

// Enhanced MCQ state hook
function useEnhancedMcqState(
  gameState: any,
  mcqData: any,
  gameSession: any,
  prevGameState: any
) {
  const [currentMcqIndex, setCurrentMcqIndex] = useState(0);
  const [actualQuestionIndex, setActualQuestionIndex] = useState(0);
  const [showQuestion, setShowQuestion] = useState(false);
  const [showChoices, setShowChoices] = useState(false);
  const [choiceFlashes, setChoiceFlashes] = useState({
    0: "",
    1: "",
    2: "",
    3: "",
    4: "",
  });
  const [distanceTraveled, setDistanceTraveled] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [showHeartBreak, setShowHeartBreak] = useState(false);
  const [completedAllQuestions, setCompletedAllQuestions] = useState(false);
  const [questionsAnsweredInSession, setQuestionsAnsweredInSession] =
    useState(0);

  const distanceThreshold = 100;

  const getCircularIndex = useCallback(
    (offset: any) => {
      if (!mcqData || mcqData.length === 0) return 0;
      return (gameSession.startIndex + offset) % mcqData.length;
    },
    [mcqData, gameSession.startIndex]
  );

  useEffect(() => {
    const isResumingFromPause =
      prevGameState === "paused" && gameState === "playing";
    const isStartingFresh =
      gameState === "playing" &&
      (prevGameState === "instructions" || prevGameState === "gameOver");

    if (isStartingFresh) {
      setCurrentMcqIndex(0);
      setActualQuestionIndex(gameSession.startIndex);
      setQuestionsAnsweredInSession(0);
      setDistanceTraveled(0);
      setShowChoices(false);
      setShowQuestion(true);
      setChoiceFlashes({ 0: "", 1: "", 2: "", 3: "", 4: "" });
      setHearts(3);
      setShowHeartBreak(false);
      setCompletedAllQuestions(false);
    } else if (isResumingFromPause) {
      if (!showChoices) {
        setShowQuestion(true);
      }
    } else if (gameState === "loading") {
      setShowQuestion(false);
      setShowChoices(false);
    } else if (gameState !== "playing") {
      setShowQuestion(false);
      setShowChoices(false);
    }
  }, [gameState, prevGameState, gameSession.startIndex, showChoices]);

  useEffect(() => {
    if (mcqData && mcqData.length > 0) {
      setActualQuestionIndex(getCircularIndex(currentMcqIndex));
    }
  }, [currentMcqIndex, getCircularIndex, mcqData]);

  return {
    currentMcqIndex,
    setCurrentMcqIndex,
    actualQuestionIndex,
    showQuestion,
    setShowQuestion,
    showChoices,
    setShowChoices,
    choiceFlashes,
    setChoiceFlashes,
    distanceTraveled,
    setDistanceTraveled,
    distanceThreshold,
    hearts,
    setHearts,
    showHeartBreak,
    setShowHeartBreak,
    completedAllQuestions,
    setCompletedAllQuestions,
    questionsAnsweredInSession,
    setQuestionsAnsweredInSession,
    getCircularIndex,
  };
}

const CityRunMain: React.FC<CityRunMainProps> = ({
  mcqs,
  onGameStart,
  onGameEnd,
  onFullscreenToggle,
  externalFullscreenControl = false,
  previousWrongAnswersCount = 0,
}) => {
  const [score, setScore] = useState<number>(0);
  const [gameState, setGameState] = useState<GameState>("instructions");
  const [prevGameState, setPrevGameState] = useState<GameState>("instructions");
  const [showGameOver, setShowGameOver] = useState<boolean>(false);
  const [gameOverReason, setGameOverReason] =
    useState<GameOverReason>("default");
  const [showInstructions, setShowInstructions] = useState<boolean>(true);
  const [gameError, setGameError] = useState<string | null>(null);
  const [mcqData, setMcqData] = useState<McqItem[]>([]);
  const [dataLoaded, setDataLoaded] = useState<boolean>(false);
  const [modelsLoaded, setModelsLoaded] = useState<boolean>(false);
  const [currentLane, setCurrentLane] = useState<number>(1);
  const [wrongAnswers, setWrongAnswers] = useState<MCQ[]>([]);

  // Fullscreen and pause state
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showResumeModal, setShowResumeModal] = useState<boolean>(false);
  const [pausedByFullscreenExit, setPausedByFullscreenExit] =
    useState<boolean>(false);

  const gameContainerRef = useRef<HTMLDivElement>(null);
  const exitedByUserRef = useRef<boolean>(false);

  const [gameSession, setGameSession] = useState<GameSession>({
    startIndex: 0,
    questionsAnswered: 0,
    totalQuestionsAnswered: 0,
    isFirstAttempt: true,
  });

  // Transform MCQs when component receives them
  useEffect(() => {
    if (mcqs && mcqs.length > 0) {
      const transformedQuestions: McqItem[] = mcqs.map((mcq) => ({
        question: mcq.question,
        answers: mcq.choices,
        correctAnswer: mcq.correctAnswer,
      }));

      setMcqData(transformedQuestions);
      setDataLoaded(true);
    } else {
      setGameError("No questions available for the game.");
    }
  }, [mcqs]);

  // Track previous game state
  useEffect(() => {
    setPrevGameState(gameState);
  }, [gameState]);

  const mcqState = useEnhancedMcqState(
    gameState,
    mcqData,
    gameSession,
    prevGameState
  );

  // Browser fullscreen functions
  const requestFullscreen = async (element?: HTMLElement) => {
    try {
      const targetElement =
        element || gameContainerRef.current || document.body;

      if (targetElement.requestFullscreen) {
        await targetElement.requestFullscreen();
      } else if ((targetElement as any).webkitRequestFullscreen) {
        await (targetElement as any).webkitRequestFullscreen();
      } else if ((targetElement as any).mozRequestFullScreen) {
        await (targetElement as any).mozRequestFullScreen();
      } else if ((targetElement as any).msRequestFullscreen) {
        await (targetElement as any).msRequestFullscreen();
      }
    } catch (error) {
      console.error("❌ Failed to enter fullscreen:", error);
    }
  };

  const exitFullscreen = async () => {
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen();
      } else if ((document as any).mozCancelFullScreen) {
        await (document as any).mozCancelFullScreen();
      } else if ((document as any).msExitFullscreen) {
        await (document as any).msExitFullscreen();
      }
    } catch (error) {
      console.error("❌ Failed to exit fullscreen:", error);
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      const fullscreenElement =
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement;

      const isCurrentlyFullscreen = !!fullscreenElement;
      const wasFullscreen = isFullscreen;

      setIsFullscreen(isCurrentlyFullscreen);

      // If we exited fullscreen and game is playing, pause the game
      if (
        !isCurrentlyFullscreen &&
        wasFullscreen &&
        gameState === "playing" &&
        !exitedByUserRef.current
      ) {
        setGameState("paused");
        setPausedByFullscreenExit(true);
        setShowResumeModal(true);
      }

      // Reset the user exit flag
      exitedByUserRef.current = false;

      // Notify parent components
      if (onFullscreenToggle) {
        onFullscreenToggle(isCurrentlyFullscreen);
      }
    };

    // Add event listeners for fullscreen changes
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange
      );
    };
  }, [isFullscreen, gameState, onFullscreenToggle]);

  // Auto-trigger fullscreen when game starts playing
  useEffect(() => {
    if (
      gameState === "playing" &&
      modelsLoaded &&
      !isFullscreen &&
      !externalFullscreenControl
    ) {
      const timer = setTimeout(() => {
        requestFullscreen();
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [gameState, modelsLoaded, isFullscreen, externalFullscreenControl]);

  // Resume game functionality
  const handleResumeGame = useCallback(async () => {
    setShowResumeModal(false);
    setPausedByFullscreenExit(false);

    // Re-enter fullscreen first, then resume game
    await requestFullscreen();

    // Small delay to ensure fullscreen is active before resuming
    setTimeout(() => {
      setGameState("playing");
    }, 200);
  }, []);

  // Handle manual pause (same as ESC key behavior)
  const handleManualPause = useCallback(() => {
    if (gameState === "playing") {
      setGameState("paused");
      setPausedByFullscreenExit(true);
      setShowResumeModal(true);

      // Exit fullscreen when manually paused
      if (isFullscreen) {
        exitedByUserRef.current = true;
        exitFullscreen();
      }
    }
  }, [gameState, isFullscreen]);

  // Handle score updates
  const handleScoreUpdate = useCallback(
    (scoreOrUpdater: React.SetStateAction<number>): void => {
      setScore(scoreOrUpdater);
    },
    []
  );

  // Handle game state changes
  const handleGameStateChange = useCallback(
    (
      state: GameState,
      reason: GameOverReason = "default",
      questionsAnswered: number = 0
    ): void => {
      if (gameState === "paused" && state !== "playing") {
        return;
      }

      setPrevGameState(gameState);
      setGameState(state);

      if (state === "gameOver") {
        setGameOverReason(reason);
        setShowGameOver(true);

        // Exit fullscreen when game ends
        if (isFullscreen) {
          exitedByUserRef.current = true;
          exitFullscreen();
        }

        // Call the onGameEnd callback with wrong answers
        if (onGameEnd) {
          onGameEnd(wrongAnswers);
        }

        setGameSession((prev) => ({
          ...prev,
          questionsAnswered,
          totalQuestionsAnswered:
            prev.totalQuestionsAnswered + questionsAnswered,
        }));
      }
    },
    [gameState, onGameEnd, isFullscreen, wrongAnswers]
  );

  // Handle wrong answers
  const handleWrongAnswer = useCallback((question: MCQ) => {
    setWrongAnswers((prev) => {
      const exists = prev.some((q) => q.question === question.question);
      if (!exists) {
        return [...prev, question];
      }
      return prev;
    });
  }, []);

  // Restart game
  const restartGame = useCallback((): void => {
    setScore(0);
    setGameState("playing");
    setShowGameOver(false);
    setGameOverReason("default");
    setGameError(null);
    setCurrentLane(1);
    setShowResumeModal(false);
    setPausedByFullscreenExit(false);
    setWrongAnswers([]);

    if (gameOverReason === "completed") {
      setGameSession((prev) => ({
        startIndex: 0,
        questionsAnswered: 0,
        totalQuestionsAnswered: prev.totalQuestionsAnswered,
        isFirstAttempt: true,
      }));
    } else if (gameOverReason === "hearts") {
      const actualIndex = mcqState.actualQuestionIndex;
      setGameSession((prev) => ({
        startIndex: actualIndex,
        questionsAnswered: 0,
        totalQuestionsAnswered: prev.totalQuestionsAnswered,
        isFirstAttempt: true,
      }));
    } else {
      setGameSession((prev) => ({
        startIndex: 0,
        questionsAnswered: 0,
        totalQuestionsAnswered: prev.totalQuestionsAnswered,
        isFirstAttempt: true,
      }));
    }
  }, [gameOverReason, mcqState.actualQuestionIndex]);

  // Handle models loaded
  const handleModelsLoaded = useCallback((): void => {
    setModelsLoaded(true);
  }, []);

  // Handle start game
  const handleStartGame = useCallback((): void => {
    const canStartGame = dataLoaded && mcqData.length > 0;

    if (!canStartGame) {
      setGameError(
        "Questions are still loading. Please wait a moment and try again."
      );
      return;
    }

    setShowInstructions(false);
    setGameSession((prev) => ({ ...prev, isFirstAttempt: true }));
    setGameState("playing");

    if (onGameStart) {
      onGameStart();
    }
  }, [dataLoaded, mcqData.length, onGameStart]);

  // Handle retry
  const handleRetry = useCallback((): void => {
    setGameError(null);
    setGameState("instructions");
    setShowInstructions(true);
    setModelsLoaded(false);
    setDataLoaded(false);
    setCurrentLane(1);
    setShowResumeModal(false);
    setPausedByFullscreenExit(false);

    setGameSession({
      startIndex: 0,
      questionsAnswered: 0,
      totalQuestionsAnswered: 0,
      isFirstAttempt: true,
    });

    if (typeof window !== "undefined") {
      window.location.reload();
    }
  }, []);

  const canStartGame = dataLoaded && mcqData.length > 0;
  const gameReady = canStartGame && modelsLoaded;

  // Show error if no MCQs provided
  if (!mcqs || mcqs.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-900 to-pink-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center max-w-md">
          <div className="text-6xl mb-4">⚠</div>
          <h2 className="text-2xl font-bold text-white mb-4">
            No Questions Available
          </h2>
          <p className="text-red-200 mb-6">
            No questions available. Please generate questions first.
          </p>
          <button
            onClick={handleRetry}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={gameContainerRef}
      className="w-full h-screen bg-black relative overflow-hidden"
      style={{ minHeight: "100vh" }}
    >
      {/* Resume Modal */}
      {showResumeModal && pausedByFullscreenExit && (
        <ResumeModal onResume={handleResumeGame} />
      )}

      {/* Instructions Modal */}
      {showInstructions && gameState === "instructions" && (
        <div className="absolute inset-0 z-50">
          <InstructionsModal
            isVisible={true}
            onStartGame={handleStartGame}
            isDataLoading={!canStartGame}
            questionsCount={mcqData.length}
            previousWrongAnswersCount={previousWrongAnswersCount}
          />
        </div>
      )}

      {/* Error Display */}
      {gameError && (
        <div className="absolute inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center max-w-md border border-red-500/30">
            <div className="text-6xl mb-4">⚠</div>
            <h2 className="text-2xl font-bold text-white mb-4">
              Error Loading Game
            </h2>
            <p className="text-red-200 mb-6">{gameError}</p>
            <button
              onClick={handleRetry}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {showGameOver && (
        <div className="absolute inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 text-center max-w-md shadow-2xl">
            <h1
              className={`text-3xl font-bold mb-4 ${
                gameOverReason === "completed"
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {gameOverReason === "completed"
                ? "Congratulations! 🎉"
                : gameOverReason === "hearts"
                ? "Out of Hearts! 💔"
                : "Game Over!"}
            </h1>
            <p className="text-gray-700 text-lg mb-6">
              {gameOverReason === "completed"
                ? `You completed all ${mcqData.length} questions!\nFinal Score: ${score}`
                : gameOverReason === "hearts"
                ? `You answered ${gameSession.questionsAnswered} out of ${mcqData.length} questions\nFinal Score: ${score}`
                : `Final Score: ${score}`}
            </p>
            <button
              onClick={restartGame}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
            >
              Play Again
            </button>
          </div>
        </div>
      )}

      {/* Loading Screen */}
      {gameState === "playing" && !gameReady && !gameError && (
        <div className="absolute inset-0 z-40 bg-black flex items-center justify-center">
          <div className="text-center text-white">
            <div className="text-6xl mb-4">🎮</div>
            <div className="text-2xl mb-4">Loading City Run...</div>
            <div className="text-lg opacity-75">
              Questions ready ({mcqData.length}), loading game world...
            </div>
            <div className="flex justify-center gap-2 mt-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 0.2}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Game UI Elements */}
      {gameReady && (gameState === "playing" || gameState === "paused") && (
        <>
          {/* Pause Button - positioned to the left of score */}
          {gameState === "playing" && (
            <button
              onClick={handleManualPause}
              className="absolute top-4 right-40 z-30 bg-black/70 hover:bg-black/90 text-white px-4 py-2 rounded-lg border-2 border-white font-bold text-xl transition-all duration-200 flex items-center gap-2"
              title="Pause Game (ESC)"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
              </svg>
              PAUSE
            </button>
          )}

          {/* Score Display */}
          <div className="absolute top-4 right-4 z-30 bg-black/70 text-white px-4 py-2 rounded-lg border-2 border-white font-bold text-xl">
            Score: {score}
          </div>

          {/* Hearts Display */}
          <HeartsDisplay hearts={mcqState.hearts} />

          {/* Heart Break Animation */}
          {gameState === "playing" && (
            <HeartBreakAnimation show={mcqState.showHeartBreak} />
          )}

          {/* MCQ UI */}
          <McqUI
            gameState={gameState}
            mcqData={mcqData}
            currentMcqIndex={mcqState.currentMcqIndex}
            showQuestion={mcqState.showQuestion}
            showChoices={mcqState.showChoices}
            choiceFlashes={mcqState.choiceFlashes}
            distanceTraveled={mcqState.distanceTraveled}
            distanceThreshold={mcqState.distanceThreshold}
            completedAllQuestions={mcqState.completedAllQuestions}
            gameSession={gameSession}
            previousWrongAnswersCount={previousWrongAnswersCount}
          />
        </>
      )}

      {/* Touch Controls */}
      <TouchControls
        setCurrentLane={setCurrentLane}
        gameState={gameState}
        isLoading={!gameReady}
        sensitivity={50}
        preventScroll={true}
      />

      {/* 3D Game Canvas */}
      {gameState !== "instructions" && (
        <div className="w-full h-full">
          <Canvas
            camera={{ position: [0, 4, 8], fov: 75 }}
            style={{ background: "#87CEEB" }}
          >
            <Suspense fallback={null}>
              <Model
                onLoaded={handleModelsLoaded}
                onScoreUpdate={handleScoreUpdate}
                onGameStateChange={handleGameStateChange}
                gameState={gameState}
                score={score}
                mcqData={mcqData}
                mcqState={mcqState}
                isLoading={!modelsLoaded}
                gameSession={gameSession}
                currentLane={currentLane}
                setCurrentLane={setCurrentLane}
                onWrongAnswer={handleWrongAnswer}
              />
            </Suspense>
          </Canvas>
        </div>
      )}
    </div>
  );
};

export default CityRunMain;
