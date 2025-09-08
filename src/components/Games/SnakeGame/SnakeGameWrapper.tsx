import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, AlertCircle, Home } from "lucide-react";
import SnakeGame from "./SnakeGame";
import LoadingSpinner from "@/components/LoadingSpinner";

interface Question {
  question: string;
  choices: string[];
  correctAnswer: string;
  answers?: string[]; // For compatibility with existing SnakeGame
}

interface SnakeGameWrapperProps {
  channelName: string;
  playlistId: string;
  videoId: string;
  onBackToVideo?: () => void;
  onBackToHome?: () => void;
  numQuestions?: number;
  numOptions?: number;
}

const SnakeGameWrapper: React.FC<SnakeGameWrapperProps> = ({
  channelName,
  playlistId,
  videoId,
  onBackToVideo,
  onBackToHome,
  numQuestions = 10,
  numOptions = 2,
}) => {
  // Hardcoded questions - 10 questions with 2 choices each (Snake Game format)
  const HARDCODED_QUESTIONS: Question[] = [
    {
      question: "What is the capital of France?",
      choices: ["Paris", "London"],
      correctAnswer: "Paris",
      answers: ["Paris", "London"],
    },
    {
      question: "What is 2 + 2?",
      choices: ["4", "5"],
      correctAnswer: "4",
      answers: ["4", "5"],
    },
    {
      question: "What color is the sky?",
      choices: ["Blue", "Red"],
      correctAnswer: "Blue",
      answers: ["Blue", "Red"],
    },
    {
      question: "How many days in a week?",
      choices: ["7", "8"],
      correctAnswer: "7",
      answers: ["7", "8"],
    },
    {
      question: "What is the largest planet?",
      choices: ["Jupiter", "Earth"],
      correctAnswer: "Jupiter",
      answers: ["Jupiter", "Earth"],
    },
    {
      question: "Which gas do we breathe?",
      choices: ["Oxygen", "Carbon Dioxide"],
      correctAnswer: "Oxygen",
      answers: ["Oxygen", "Carbon Dioxide"],
    },
    {
      question: "How many legs does a spider have?",
      choices: ["8", "6"],
      correctAnswer: "8",
      answers: ["8", "6"],
    },
    {
      question: "What is the hottest planet?",
      choices: ["Venus", "Mercury"],
      correctAnswer: "Venus",
      answers: ["Venus", "Mercury"],
    },
    {
      question: "Which ocean is the largest?",
      choices: ["Pacific", "Atlantic"],
      correctAnswer: "Pacific",
      answers: ["Pacific", "Atlantic"],
    },
    {
      question: "What do bees produce?",
      choices: ["Honey", "Wax"],
      correctAnswer: "Honey",
      answers: ["Honey", "Wax"],
    },
  ];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [gameActive, setGameActive] = useState(false);
  const [loadingState, setLoadingState] = useState<string>("Initializing...");
  const [wrongAnswers, setWrongAnswers] = useState<Question[]>([]);

  // Mock video data since we're not making API calls
  const mockVideoData = {
    title: "Sample Educational Video - Snake Game",
    video_id: videoId,
    transcript: "Sample transcript content for educational purposes",
  };

  // Load hardcoded questions
  const loadHardcodedQuestions = useCallback(async () => {
    try {
      setLoadingState("Loading questions...");

      // Take only the number of questions needed
      const questionsToUse = HARDCODED_QUESTIONS.slice(0, numQuestions);

      setQuestions(questionsToUse);
    } catch (err) {
      console.error("Error loading hardcoded snake game questions:", err);
      throw new Error("Failed to load questions");
    }
  }, [numQuestions]);

  // Load game data without any external dependencies
  const loadGameData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setLoadingState("Loading game data...");

      // Set empty wrong answers since we're not using localStorage
      setWrongAnswers([]);

      // Load hardcoded questions
      await loadHardcodedQuestions();
    } catch (err) {
      console.error("Error loading game data:", err);
      setError(err instanceof Error ? err.message : "Failed to load game data");
    } finally {
      setLoading(false);
    }
  }, [loadHardcodedQuestions]);

  useEffect(() => {
    loadGameData();
  }, [loadGameData]);

  // Monitor questions state changes
  useEffect(() => {
    console.log("Questions updated:", questions.length);
  }, [questions]);

  const handleGameStart = () => {
    setGameActive(true);
  };

  const handleGameEnd = useCallback(() => {
    setGameActive(false);
    console.log("Snake game completed!");
  }, []);

  const handleWrongAnswer = useCallback((question: Question) => {
    // Log wrong answer to console for debugging (since we're not storing them)
    console.log(
      "Wrong answer:",
      question.question,
      "Correct:",
      question.correctAnswer
    );
  }, []);

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center">
        <LoadingSpinner />
        <p className="text-white mt-4 text-center">{loadingState}</p>
      </div>
    );
  }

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
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Only render game when we have questions
  if (questions.length > 0) {
    return (
      <div className="min-h-full bg-gradient-to-br from-gray-900 via-green-900 to-emerald-900 relative">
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
                🐍 {questions.length} questions ready (Snake Game)
              </p>
            </div>
          </div>
        )}

        <SnakeGame
          customQuestions={questions}
          onGameStart={handleGameStart}
          onGameEnd={handleGameEnd}
          onWrongAnswer={handleWrongAnswer}
          topic={mockVideoData.title}
        />
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col items-center justify-center">
      <LoadingSpinner />
      <p className="text-white mt-4 text-center">Loading questions...</p>
    </div>
  );
};

export default SnakeGameWrapper;
