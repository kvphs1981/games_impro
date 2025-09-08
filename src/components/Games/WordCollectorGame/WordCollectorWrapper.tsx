import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, AlertCircle, Home } from "lucide-react";
import WordCollectorGame from "./WordCollectorGame";
import LoadingSpinner from "@/components/LoadingSpinner";

// Question type for Word Collector game (matching the game's expectation)
export interface WordCollectorQuestion {
  question: string;
  answer: string;
}

// MCQ type for backend storage (same as BasketCatchingWrapper)
export interface MCQ {
  question: string;
  choices: string[];
  correctAnswer: string;
  userAnswer?: string;
}

// Wrong answer interface for Word Collector
export interface WordCollectorWrongAnswer {
  question: string;
  correctAnswer: string;
  userAnswer: string;
}

interface WordCollectorWrapperProps {
  channelName: string;
  playlistId: string;
  videoId: string;
  onBackToVideo?: () => void;
  onBackToHome?: () => void;
}

const WordCollectorWrapper: React.FC<WordCollectorWrapperProps> = ({
  channelName,
  playlistId,
  videoId,
  onBackToVideo,
  onBackToHome,
}) => {
  const searchParams = useSearchParams();

  // Game type constant
  const GAME_TYPE = "wordCollector";

  // Hardcoded questions - exactly 10 fill-in-the-blank questions with single word answers
  const HARDCODED_QUESTIONS: WordCollectorQuestion[] = [
    {
      question: "The process by which plants make food is called ____.",
      answer: "PHOTOSYNTHESIS",
    },
    {
      question: "The largest planet in our solar system is ____.",
      answer: "JUPITER",
    },
    {
      question: "The capital of France is ____.",
      answer: "PARIS",
    },
    {
      question: "Water freezes at ____ degrees Celsius.",
      answer: "ZERO",
    },
    {
      question: "The hardest natural substance is ____.",
      answer: "DIAMOND",
    },
    {
      question: "The ____ protects our planet from harmful radiation.",
      answer: "OZONE",
    },
    {
      question: "The red planet is called ____.",
      answer: "MARS",
    },
    {
      question: "The powerhouse of the cell is the ____.",
      answer: "MITOCHONDRIA",
    },
    {
      question: "The study of stars and planets is called ____.",
      answer: "ASTRONOMY",
    },
    {
      question: "The ____ is the closest star to Earth.",
      answer: "SUN",
    },
  ];

  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [wordCollectorQuestions, setWordCollectorQuestions] = useState<
    WordCollectorQuestion[]
  >([]);
  const [gameActive, setGameActive] = useState(false);
  const [wrongAnswersFromPrevious, setWrongAnswersFromPrevious] = useState<
    MCQ[]
  >([]);
  const [loadingState, setLoadingState] = useState<string>("Initializing...");

  // Mock video data since we're not making API calls
  const mockVideoData = {
    title: "Sample Educational Video - Word Collector",
    video_id: videoId,
    transcript: "Sample transcript content for educational purposes",
  };

  // Load hardcoded questions
  const loadHardcodedQuestions = useCallback(async () => {
    try {
      setLoadingState("Loading word puzzle questions...");

      // Set the hardcoded questions
      setWordCollectorQuestions(HARDCODED_QUESTIONS);
    } catch (err) {
      console.error("Error loading hardcoded word collector questions:", err);
      throw new Error("Failed to load questions");
    }
  }, []);

  // Load game data without any external dependencies
  const loadGameData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setLoadingState("Loading game data...");

      // Set empty previous wrong answers since we're not using API
      setWrongAnswersFromPrevious([]);

      // Load hardcoded questions
      await loadHardcodedQuestions();
    } catch (err) {
      console.error(`Error loading game data for ${GAME_TYPE}:`, err);
      setError(err instanceof Error ? err.message : "Failed to load game data");
    } finally {
      setLoading(false);
    }
  }, [GAME_TYPE, loadHardcodedQuestions]);

  // Initialize game data on component mount
  useEffect(() => {
    loadGameData();
  }, [loadGameData]);

  // Handle game end (simplified without API calls)
  const handleGameEnd = useCallback(
    async (wrongAnswers?: WordCollectorWrongAnswer[]) => {
      setGameActive(false);

      // Log wrong answers to console for debugging (since we're not storing them)
      if (wrongAnswers && wrongAnswers.length > 0) {
        console.log(
          `Word Collector game ended with ${wrongAnswers.length} wrong answers:`,
          wrongAnswers
        );
      }
    },
    []
  );

  // Handle game state changes
  const handleGameStateChange = useCallback((isActive: boolean) => {
    setGameActive(isActive);
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="text-center">
        <LoadingSpinner />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-full bg-gradient-to-br from-gray-900 via-red-900 to-pink-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-4">
            Game Loading Failed
          </h2>
          <p className="text-red-200 mb-6">{error}</p>
          <div className="flex gap-3 justify-center flex-wrap">
            {onBackToVideo && (
              <button
                onClick={onBackToVideo}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Video
              </button>
            )}
            {onBackToHome && (
              <button
                onClick={onBackToHome}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                <Home className="w-4 h-4" />
                Home
              </button>
            )}
            <button
              onClick={loadGameData}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Game ready state
  if (wordCollectorQuestions.length > 0) {
    return (
      <div className="min-h-full bg-gradient-to-br from-gray-900 via-purple-900 to-indigo-900 relative">
        {/* Navigation Header - Only show when game is not active */}
        {!gameActive && onBackToVideo && (
          <div className="absolute top-4 left-4 z-50">
            <button
              onClick={onBackToVideo}
              className="flex items-center gap-2 px-4 py-2 bg-black/50 hover:bg-black/70 text-white rounded-lg transition-colors backdrop-blur-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Video
            </button>
          </div>
        )}

        {/* Info about loaded questions */}
        {!gameActive && (
          <div className="absolute top-4 right-4 z-50">
            <div className="bg-green-500/20 backdrop-blur-sm border border-green-400/30 text-green-100 px-4 py-2 rounded-lg">
              <p className="text-sm">
                📝 {wordCollectorQuestions.length} word puzzles ready (
                {GAME_TYPE})
              </p>
            </div>
          </div>
        )}

        {/* Game Component */}
        <div className="w-full h-full">
          <WordCollectorGame
            questions={wordCollectorQuestions}
            onGameEnd={handleGameEnd}
            onGameStateChange={handleGameStateChange}
          />
        </div>
      </div>
    );
  }

  // Fallback loading state
  return (
    <div className="text-center">
      <LoadingSpinner />
      <p className="text-white mt-4">Preparing game...</p>
    </div>
  );
};

export default WordCollectorWrapper;
