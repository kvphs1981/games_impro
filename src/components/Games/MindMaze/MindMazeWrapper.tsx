import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, AlertCircle, Home } from "lucide-react";
import { MindMazeExplorer } from "./MindMazeExplorer";
import LoadingSpinner from "@/components/LoadingSpinner";

// MCQ type for wrong answers
type MCQ = {
  question: string;
  choices: string[];
  correctAnswer: string;
};

interface MindMazeWrapperProps {
  channelName: string;
  playlistId: string;
  videoId: string;
  onBackToVideo?: () => void;
  onBackToHome?: () => void;
}

const MindMazeWrapper: React.FC<MindMazeWrapperProps> = ({
  channelName,
  playlistId,
  videoId,
  onBackToVideo,
  onBackToHome,
}) => {
  // Game type constant
  const GAME_TYPE = "mindMaze";

  // Hardcoded questions - exactly 20 questions with 4 choices each
  const HARDCODED_QUESTIONS: MCQ[] = [
    {
      question: "What is the capital of Italy?",
      choices: ["Rome", "Milan", "Naples", "Venice"],
      correctAnswer: "Rome",
    },
    {
      question: "Which gas is essential for breathing?",
      choices: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Helium"],
      correctAnswer: "Oxygen",
    },
    {
      question: "Who wrote '1984'?",
      choices: ["Orwell", "Huxley", "Bradbury", "Atwood"],
      correctAnswer: "Orwell",
    },
    {
      question: "What is the largest planet?",
      choices: ["Jupiter", "Saturn", "Earth", "Mars"],
      correctAnswer: "Jupiter",
    },
    {
      question: "What is H2O commonly known as?",
      choices: ["Water", "Hydrogen Peroxide", "Salt Water", "Oxygen"],
      correctAnswer: "Water",
    },
    {
      question: "How many colors in a rainbow?",
      choices: ["7", "6", "8", "5"],
      correctAnswer: "7",
    },
    {
      question: "Who painted the Starry Night?",
      choices: ["Van Gogh", "Picasso", "Da Vinci", "Rembrandt"],
      correctAnswer: "Van Gogh",
    },
    {
      question: "Capital of Australia?",
      choices: ["Canberra", "Sydney", "Melbourne", "Brisbane"],
      correctAnswer: "Canberra",
    },
    {
      question: "Which organ pumps blood?",
      choices: ["Heart", "Lung", "Kidney", "Liver"],
      correctAnswer: "Heart",
    },
    {
      question: "Speed of light is?",
      choices: ["299,792 km/s", "150,000 km/s", "1,000 km/s", "300 km/s"],
      correctAnswer: "299,792 km/s",
    },
    {
      question: "What is the chemical symbol for Gold?",
      choices: ["Au", "Ag", "Fe", "Pb"],
      correctAnswer: "Au",
    },
    {
      question: "Who invented the telephone?",
      choices: ["Bell", "Edison", "Tesla", "Marconi"],
      correctAnswer: "Bell",
    },
    {
      question: "What planet is famous for rings?",
      choices: ["Saturn", "Jupiter", "Neptune", "Mars"],
      correctAnswer: "Saturn",
    },
    {
      question: "Currency of Japan?",
      choices: ["Yen", "Dollar", "Euro", "Won"],
      correctAnswer: "Yen",
    },
    {
      question: "What unit measures temperature?",
      choices: ["Celsius", "Kelvin", "Fahrenheit", "Pascal"],
      correctAnswer: "Celsius",
    },
    {
      question: "What year did WW2 end?",
      choices: ["1945", "1939", "1918", "1963"],
      correctAnswer: "1945",
    },
    {
      question: "Which element is in water?",
      choices: ["Hydrogen", "Oxygen", "Carbon", "Nitrogen"],
      correctAnswer: "Oxygen",
    },
    {
      question: "Fastest land animal?",
      choices: ["Cheetah", "Lion", "Tiger", "Leopard"],
      correctAnswer: "Cheetah",
    },
    {
      question: "What is the tallest mountain?",
      choices: ["Everest", "K2", "Kangchenjunga", "Lhotse"],
      correctAnswer: "Everest",
    },
    {
      question: "How many planets in solar system?",
      choices: ["8", "9", "7", "6"],
      correctAnswer: "8",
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
    title: "Sample Educational Video - Mind Maze",
    video_id: videoId,
    transcript: "Sample transcript content for educational purposes",
  };

  // Load hardcoded questions
  const loadHardcodedQuestions = useCallback(async () => {
    try {
      setLoadingState("Loading questions...");

      // Validate we have exactly 20 questions
      if (HARDCODED_QUESTIONS.length !== 20) {
        throw new Error(
          `MindMaze requires exactly 20 questions, got ${HARDCODED_QUESTIONS.length}`
        );
      }

      // Set the hardcoded questions
      setMcqs(HARDCODED_QUESTIONS);
    } catch (err) {
      console.error("Error loading hardcoded MindMaze questions:", err);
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

  // Transform MCQs to Mind Maze format
  const transformedQuestions = mcqs.map((mcq) => ({
    question: mcq.question,
    answers: mcq.choices,
    correctAnswer: mcq.correctAnswer,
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
      setGameActive(false);

      // Log wrong answers to console for debugging (since we're not storing them)
      if (wrongAnswers && wrongAnswers.length > 0) {
        console.log(
          `MindMaze game ended with ${wrongAnswers.length} wrong answers:`,
          wrongAnswers
        );
      }
    },
    [wrongAnswers]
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
                🧭 {transformedQuestions.length} knowledge gems ready (
                {GAME_TYPE})
              </p>
            </div>
          </div>
        )}

        {/* Game Component */}
        <div className="w-full h-full flex items-center justify-center overflow-auto">
          <MindMazeExplorer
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

export default MindMazeWrapper;
