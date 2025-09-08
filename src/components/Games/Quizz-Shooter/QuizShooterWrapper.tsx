import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, AlertCircle, Home } from "lucide-react";
import QuizShooterGame from "./QuizShooterGame";
import LoadingSpinner from "@/components/LoadingSpinner";

// MCQ type for wrong answers
type MCQ = {
  question: string;
  choices: string[];
  correctAnswer: string;
};

interface QuizShooterWrapperProps {
  channelName: string;
  playlistId: string;
  videoId: string;
  onBackToVideo?: () => void;
  onBackToHome?: () => void;
}

const QuizShooterWrapper: React.FC<QuizShooterWrapperProps> = ({
  channelName,
  playlistId,
  videoId,
  onBackToVideo,
  onBackToHome,
}) => {
  // Game type constant
  const GAME_TYPE = "quizShooter";

  // Hardcoded questions - exactly 10 questions with 4 choices each
  const HARDCODED_QUESTIONS: MCQ[] = [
    {
      question: "What is the fastest land animal?",
      choices: ["Cheetah", "Lion", "Tiger", "Leopard"],
      correctAnswer: "Cheetah",
    },
    {
      question: "Capital of France?",
      choices: ["Paris", "Lyon", "Marseille", "Nice"],
      correctAnswer: "Paris",
    },
    {
      question: "What is 6 x 7?",
      choices: ["42", "36", "48", "40"],
      correctAnswer: "42",
    },
    {
      question: "Who painted the Mona Lisa?",
      choices: ["Da Vinci", "Van Gogh", "Picasso", "Rembrandt"],
      correctAnswer: "Da Vinci",
    },
    {
      question: "What is the chemical symbol for water?",
      choices: ["H2O", "CO2", "NaCl", "O2"],
      correctAnswer: "H2O",
    },
    {
      question: "Which planet is known as the Red Planet?",
      choices: ["Mars", "Earth", "Jupiter", "Saturn"],
      correctAnswer: "Mars",
    },
    {
      question: "What is the largest mammal?",
      choices: ["Blue Whale", "Elephant", "Giraffe", "Hippo"],
      correctAnswer: "Blue Whale",
    },
    {
      question: "Which gas do plants absorb?",
      choices: ["Carbon Dioxide", "Oxygen", "Nitrogen", "Methane"],
      correctAnswer: "Carbon Dioxide",
    },
    {
      question: "Which continent is Australia in?",
      choices: ["Australia", "Asia", "Europe", "Africa"],
      correctAnswer: "Australia",
    },
    {
      question: "How many states are in the United States?",
      choices: ["50", "48", "52", "51"],
      correctAnswer: "50",
    },
  ];

  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [gameActive, setGameActive] = useState(false);
  const [wrongAnswers, setWrongAnswers] = useState<MCQ[]>([]);
  const [wrongAnswersFromPrevious, setWrongAnswersFromPrevious] = useState<
    MCQ[]
  >([]);
  const [loadingState, setLoadingState] = useState<string>("Initializing...");

  // Mock video data since we're not making API calls
  const mockVideoData = {
    title: "Sample Educational Video - Quiz Shooter",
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

      console.log(`🎯 Loading game data for ${GAME_TYPE} game`);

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

  // Transform MCQs to Quiz Shooter format
  const transformedQuestions = mcqs.map((mcq) => ({
    question: mcq.question,
    choices: mcq.choices,
    correctAnswer: mcq.correctAnswer,
    answers: mcq.choices, // For compatibility
  }));

  // Handle game start
  const handleGameStart = () => {
    setGameActive(true);
  };

  // Handle wrong answer
  const handleWrongAnswer = (question: any) => {
    // Find the original MCQ that matches this question
    const originalMCQ = mcqs.find((mcq) => mcq.question === question.question);
    if (
      originalMCQ &&
      !wrongAnswers.find((wa) => wa.question === originalMCQ.question)
    ) {
      setWrongAnswers((prev) => [...prev, originalMCQ]);
    }
  };

  // Handle game end (simplified without API calls)
  const handleGameEnd = useCallback(
    async (gameEndData?: any) => {
      console.log(`🏁 Game ending for ${GAME_TYPE}`);

      setGameActive(false);

      // Log wrong answers to console for debugging (since we're not storing them)
      if (wrongAnswers && wrongAnswers.length > 0) {
        console.log(
          `Quiz Shooter game ended with ${wrongAnswers.length} wrong answers:`,
          wrongAnswers
        );
      }
    },
    [wrongAnswers, GAME_TYPE]
  );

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

        {/* Show info about questions when game is not active */}
        {!gameActive && (
          <div className="absolute top-4 right-4 z-50">
            <div className="bg-green-500/20 backdrop-blur-sm border border-green-400/30 text-green-100 px-4 py-2 rounded-lg">
              <p className="text-sm">
                🎯 {transformedQuestions.length} target questions ready (
                {GAME_TYPE})
              </p>
            </div>
          </div>
        )}

        {/* Game Component */}
        <div className="w-full h-full flex items-center justify-center overflow-auto">
          <QuizShooterGame
            questions={transformedQuestions}
            onGameStart={handleGameStart}
            onGameEnd={handleGameEnd}
            onWrongAnswer={handleWrongAnswer}
            video={mockVideoData}
          />
        </div>
      </div>
    );
  }

  return null;
};

export default QuizShooterWrapper;
