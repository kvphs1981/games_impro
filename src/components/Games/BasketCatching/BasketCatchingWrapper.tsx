import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, AlertCircle, Home } from "lucide-react";
import GameLogic from "./BasketCatchingGame";
import LoadingSpinner from "@/components/LoadingSpinner";

// Question type for Basket Catching game
export interface BasketQuestion {
  question: string;
  answers: string[];
  correctAnswer: string;
}

// MCQ type (from GamesClientWrapper)
export interface MCQ {
  question: string;
  choices: string[];
  correctAnswer: string;
}

interface BasketCatchingWrapperProps {
  channelName: string;
  playlistId: string;
  videoId: string;
  onBackToVideo?: () => void;
  onBackToHome?: () => void;
}

const BasketCatchingWrapper: React.FC<BasketCatchingWrapperProps> = ({
  channelName,
  playlistId,
  videoId,
  onBackToVideo,
  onBackToHome,
}) => {
  const searchParams = useSearchParams();

  // Game type constant
  const GAME_TYPE = "basketCatching";

  // Hardcoded questions - no API calls or JSON files needed
  const HARDCODED_QUESTIONS: MCQ[] = [
    {
      question: "What is the capital of France?",
      choices: ["Paris", "Berlin", "Madrid", "Rome"],
      correctAnswer: "Paris",
    },
    {
      question: "Which element has the chemical symbol 'O'?",
      choices: ["Gold", "Oxygen", "Silver", "Iron"],
      correctAnswer: "Oxygen",
    },
    {
      question: "What planet is known as the Red Planet?",
      choices: ["Earth", "Mars", "Saturn", "Venus"],
      correctAnswer: "Mars",
    },
    {
      question: "Who wrote 'Romeo and Juliet'?",
      choices: ["Shakespeare", "Dickens", "Hemingway", "Austen"],
      correctAnswer: "Shakespeare",
    },
    {
      question: "What is the largest ocean on Earth?",
      choices: ["Atlantic", "Indian", "Arctic", "Pacific"],
      correctAnswer: "Pacific",
    },
    {
      question: "How many continents are there?",
      choices: ["5", "6", "7", "8"],
      correctAnswer: "7",
    },
    {
      question: "Which is a mammal?",
      choices: ["Shark", "Dolphin", "Salmon", "Frog"],
      correctAnswer: "Dolphin",
    },
    {
      question: "What is H2O more commonly known as?",
      choices: ["Salt", "Water", "Oxygen", "Hydrogen"],
      correctAnswer: "Water",
    },
    {
      question: "What gas do plants absorb from the atmosphere?",
      choices: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Methane"],
      correctAnswer: "Carbon Dioxide",
    },
    {
      question: "What is the main ingredient in bread?",
      choices: ["Rice", "Flour", "Sugar", "Salt"],
      correctAnswer: "Flour",
    },
  ];

  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [basketQuestions, setBasketQuestions] = useState<BasketQuestion[]>([]);
  const [gameActive, setGameActive] = useState(false);
  const [wrongAnswersFromPrevious, setWrongAnswersFromPrevious] = useState<
    MCQ[]
  >([]);
  const [loadingState, setLoadingState] = useState<string>("Initializing...");

  // Mock video data since we're not making API calls
  const mockVideoData = {
    title: "Sample Educational Video",
    video_id: videoId,
    transcript: "Sample transcript content for educational purposes",
  };

  // Load hardcoded questions
  const loadHardcodedQuestions = useCallback(async () => {
    try {
      setLoadingState("Loading questions...");

      // Transform MCQ format to BasketQuestion format
      const basketQuestions: BasketQuestion[] = HARDCODED_QUESTIONS.map(
        (mcq) => ({
          question: mcq.question,
          answers: mcq.choices, // Convert choices to answers
          correctAnswer: mcq.correctAnswer,
        })
      );

      setBasketQuestions(basketQuestions);
    } catch (err) {
      console.error(`Error loading hardcoded questions for ${GAME_TYPE}:`, err);
      throw new Error("Failed to load questions");
    }
  }, [GAME_TYPE]);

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
  const handleGameEnd = useCallback(async (wrongAnswers?: MCQ[]) => {
    setGameActive(false);

    // Log wrong answers to console for debugging (since we're not storing them)
    if (wrongAnswers && wrongAnswers.length > 0) {
      console.log(
        `Game ended with ${wrongAnswers.length} wrong answers:`,
        wrongAnswers
      );
    }
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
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
          </div>
        </div>
      </div>
    );
  }

  // Game ready state
  if (basketQuestions.length > 0) {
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
                🎮 {basketQuestions.length} questions ready ({GAME_TYPE})
              </p>
            </div>
          </div>
        )}

        {/* Game Component */}
        <div className="w-full h-full flex items-center justify-center overflow-auto">
          <GameLogic
            questions={basketQuestions}
            video={mockVideoData}
            previousWrongAnswersCount={0}
            onGameEnd={(wrongAnswers) => {
              handleGameEnd(wrongAnswers);
            }}
          />
        </div>
      </div>
    );
  }

  return null;
};

export default BasketCatchingWrapper;
