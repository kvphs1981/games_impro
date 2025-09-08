import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, AlertCircle, Home } from "lucide-react";
import CityRunMain from "./CityRunMain";
import LoadingSpinner from "@/components/LoadingSpinner";

// MCQ type for wrong answers
type MCQ = {
  question: string;
  choices: string[];
  correctAnswer: string;
};

interface CityRunWrapperProps {
  channelName: string;
  playlistId: string;
  videoId: string;
  onBackToVideo?: () => void;
  onBackToHome?: () => void;
}

const CityRunWrapper: React.FC<CityRunWrapperProps> = ({
  channelName,
  playlistId,
  videoId,
  onBackToVideo,
  onBackToHome,
}) => {
  // Game type constant
  const GAME_TYPE = "cityRun";

  // Hardcoded questions - no API calls needed (3 choices each for City Run)
  const HARDCODED_QUESTIONS: MCQ[] = [
    {
      question: "What is the capital of Canada?",
      choices: ["Ottawa", "Toronto", "Vancouver"],
      correctAnswer: "Ottawa",
    },
    {
      question: "Which gas do plants absorb?",
      choices: ["Carbon Dioxide", "Oxygen", "Nitrogen"],
      correctAnswer: "Carbon Dioxide",
    },
    {
      question: "Who painted the Mona Lisa?",
      choices: ["Da Vinci", "Van Gogh", "Picasso"],
      correctAnswer: "Da Vinci",
    },
    {
      question: "What is the boiling point of water?",
      choices: ["100°C", "90°C", "80°C"],
      correctAnswer: "100°C",
    },
    {
      question: "Which planet is closest to the Sun?",
      choices: ["Mercury", "Venus", "Earth"],
      correctAnswer: "Mercury",
    },
    {
      question: "What is the largest mammal?",
      choices: ["Blue Whale", "Elephant", "Giraffe"],
      correctAnswer: "Blue Whale",
    },
    {
      question: "Which continent is Egypt in?",
      choices: ["Africa", "Asia", "Europe"],
      correctAnswer: "Africa",
    },
    {
      question: "How many states in the USA?",
      choices: ["50", "48", "52"],
      correctAnswer: "50",
    },
    {
      question: "What do bees produce?",
      choices: ["Honey", "Wax", "Milk"],
      correctAnswer: "Honey",
    },
    {
      question: "Who is known as the father of modern physics?",
      choices: ["Einstein", "Newton", "Tesla"],
      correctAnswer: "Einstein",
    },
  ];

  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [gameActive, setGameActive] = useState(false);
  const [wrongAnswersFromPrevious, setWrongAnswersFromPrevious] = useState<
    MCQ[]
  >([]);
  const [loadingState, setLoadingState] = useState<string>("Initializing...");

  // Mock video data since we're not making API calls
  const mockVideoData = {
    title: "Sample Educational Video - City Run",
    video_id: videoId,
    transcript: "Sample transcript content for educational purposes",
  };

  // Load hardcoded questions
  const loadHardcodedQuestions = useCallback(async () => {
    try {
      setLoadingState("Loading questions...");

      // Set the hardcoded questions
      setMcqs(HARDCODED_QUESTIONS);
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

  // Initialize game data
  useEffect(() => {
    loadGameData();
  }, [loadGameData]);

  // Handle game start
  const handleGameStart = () => {
    setGameActive(true);
  };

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
  if (mcqs.length > 0) {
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
                🏃 {mcqs.length} questions ready ({GAME_TYPE})
              </p>
            </div>
          </div>
        )}

        {/* Game Component */}
        <div className="w-full h-full flex items-center justify-center overflow-auto">
          <CityRunMain
            mcqs={mcqs}
            onGameStart={handleGameStart}
            onGameEnd={(wrongAnswers) => {
              handleGameEnd(wrongAnswers);
            }}
            previousWrongAnswersCount={0}
          />
        </div>
      </div>
    );
  }

  return null;
};

export default CityRunWrapper;
