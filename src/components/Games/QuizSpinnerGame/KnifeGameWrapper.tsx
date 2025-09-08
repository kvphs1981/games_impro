import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, AlertCircle, Home } from "lucide-react";
import KnifeEducationGame from "./KnifeEducationGame";
import LoadingSpinner from "@/components/LoadingSpinner";

// Question type for Knife Game
export interface KnifeGameQuestion {
  question: string;
  choices: string[];
  correctAnswer: string;
  answers: string[]; // For compatibility with existing game logic
}

// MCQ type for backend storage (same as other wrappers)
export interface MCQ {
  question: string;
  choices: string[];
  correctAnswer: string;
  userAnswer?: string;
}

// Wrong answer interface for Knife Game
export interface KnifeGameWrongAnswer {
  question: string;
  correctAnswer: string;
  userAnswer: string;
}

interface KnifeGameWrapperProps {
  channelName: string;
  playlistId: string;
  videoId: string;
  onBackToVideo?: () => void;
  onBackToHome?: () => void;
}

const KnifeGameWrapper: React.FC<KnifeGameWrapperProps> = ({
  channelName,
  playlistId,
  videoId,
  onBackToVideo,
  onBackToHome,
}) => {
  const searchParams = useSearchParams();

  // Game type constant
  const GAME_TYPE = "knifeGame";

  // Hardcoded questions - exactly 10 questions with 4 choices each
  const HARDCODED_QUESTIONS: MCQ[] = [
    {
      question: "What color is the sky?",
      choices: ["Blue", "Red", "Green", "Yellow"],
      correctAnswer: "Blue",
    },
    {
      question: "What do bees produce?",
      choices: ["Honey", "Wax", "Milk", "Sugar"],
      correctAnswer: "Honey",
    },
    {
      question: "Which animal barks?",
      choices: ["Dog", "Cat", "Cow", "Sheep"],
      correctAnswer: "Dog",
    },
    {
      question: "What is 5 + 3?",
      choices: ["8", "7", "6", "9"],
      correctAnswer: "8",
    },
    {
      question: "What fruit is red and often associated with doctors?",
      choices: ["Apple", "Banana", "Grapes", "Orange"],
      correctAnswer: "Apple",
    },
    {
      question: "How many legs does a spider have?",
      choices: ["8", "6", "4", "10"],
      correctAnswer: "8",
    },
    {
      question: "What gas do we breathe?",
      choices: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"],
      correctAnswer: "Oxygen",
    },
    {
      question: "Where does the sun rise?",
      choices: ["East", "West", "North", "South"],
      correctAnswer: "East",
    },
    {
      question: "What is the largest planet?",
      choices: ["Jupiter", "Mars", "Earth", "Venus"],
      correctAnswer: "Jupiter",
    },
    {
      question: "What do we call water in its solid form?",
      choices: ["Ice", "Steam", "Liquid", "Gas"],
      correctAnswer: "Ice",
    },
  ];

  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [knifeGameQuestions, setKnifeGameQuestions] = useState<
    KnifeGameQuestion[]
  >([]);
  const [gameActive, setGameActive] = useState(false);
  const [wrongAnswersFromPrevious, setWrongAnswersFromPrevious] = useState<
    MCQ[]
  >([]);
  const [loadingState, setLoadingState] = useState<string>("Initializing...");

  // Mock video data since we're not making API calls
  const mockVideoData = {
    title: "Sample Educational Video - Knife Game",
    video_id: videoId,
    transcript: "Sample transcript content for educational purposes",
  };

  // Transform MCQ to KnifeGameQuestion format
  const transformMCQToKnifeGameQuestion = (mcq: MCQ): KnifeGameQuestion => {
    return {
      question: mcq.question,
      choices: mcq.choices,
      correctAnswer: mcq.correctAnswer,
      answers: mcq.choices, // For compatibility with existing game logic
    };
  };

  // Load hardcoded questions
  const loadHardcodedQuestions = useCallback(async () => {
    try {
      setLoadingState("Loading knife game questions...");

      // Transform hardcoded MCQs to KnifeGameQuestion format
      const transformedQuestions = HARDCODED_QUESTIONS.map(
        transformMCQToKnifeGameQuestion
      );

      setKnifeGameQuestions(transformedQuestions);
    } catch (err) {
      console.error("Error loading hardcoded knife game questions:", err);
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
    async (wrongAnswers?: KnifeGameWrongAnswer[]) => {
      setGameActive(false);

      // Log wrong answers to console for debugging (since we're not storing them)
      if (wrongAnswers && wrongAnswers.length > 0) {
        console.log(
          `Knife game ended with ${wrongAnswers.length} wrong answers:`,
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
      <div className="h-full w-full flex items-center justify-center min-h-full ">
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
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Game ready state
  if (knifeGameQuestions.length > 0) {
    return (
      <div className="min-h-full bg-gradient-to-br from-purple-600 via-blue-500 to-purple-800 relative">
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
                🔪 {knifeGameQuestions.length} questions ready ({GAME_TYPE})
              </p>
            </div>
          </div>
        )}

        {/* Game Component */}
        <div className="w-full h-full">
          <KnifeEducationGame
            questions={knifeGameQuestions}
            onGameEnd={handleGameEnd}
            onGameStateChange={handleGameStateChange}
          />
        </div>
      </div>
    );
  }

  // Fallback loading state
  return (
    <div className="min-h-full bg-gradient-to-br from-purple-600 via-blue-500 to-purple-800 flex items-center justify-center">
      <div className="text-center">
        <LoadingSpinner />
        <p className="text-white mt-4">Preparing knife game...</p>
      </div>
    </div>
  );
};

export default KnifeGameWrapper;
