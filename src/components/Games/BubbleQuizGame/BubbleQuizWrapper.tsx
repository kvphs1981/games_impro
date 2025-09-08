import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, AlertCircle, Home } from "lucide-react";
import BubbleQuizGameMain from "./BubbleQuizGameMain";
import LoadingSpinner from "@/components/LoadingSpinner";

// MCQ type for wrong answers
type MCQ = {
  question: string;
  choices: string[];
  correctAnswer: string;
};

// QuizQuestion interface matching BubbleQuizGameMain
export interface QuizQuestion {
  question: string;
  correctAnswer: string;
  answers: string[];
}

interface BubbleQuizWrapperProps {
  channelName: string;
  playlistId: string;
  videoId: string;
  onBackToVideo?: () => void;
  onBackToHome?: () => void;
}

const BubbleQuizWrapper: React.FC<BubbleQuizWrapperProps> = ({
  channelName,
  playlistId,
  videoId,
  onBackToVideo,
  onBackToHome,
}) => {
  // Game type constant
  const GAME_TYPE = "bubbleQuiz";

  // Hardcoded questions - no API calls needed
  const HARDCODED_QUESTIONS: MCQ[] = [
    {
      question: "What is the capital of Germany?",
      choices: ["Berlin", "Paris", "Madrid", "Rome"],
      correctAnswer: "Berlin",
    },
    {
      question: "Which planet is known as the Earth's twin?",
      choices: ["Venus", "Mars", "Jupiter", "Saturn"],
      correctAnswer: "Venus",
    },
    {
      question: "Who discovered gravity?",
      choices: ["Newton", "Einstein", "Galileo", "Tesla"],
      correctAnswer: "Newton",
    },
    {
      question: "What gas do humans breathe in?",
      choices: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Helium"],
      correctAnswer: "Oxygen",
    },
    {
      question: "What is the largest continent?",
      choices: ["Asia", "Africa", "Europe", "Antarctica"],
      correctAnswer: "Asia",
    },
    {
      question: "Which animal is known as the King of the Jungle?",
      choices: ["Lion", "Tiger", "Elephant", "Cheetah"],
      correctAnswer: "Lion",
    },
    {
      question: "What is H2O commonly called?",
      choices: ["Water", "Salt", "Sugar", "Oxygen"],
      correctAnswer: "Water",
    },
    {
      question: "What color do you get by mixing red and white?",
      choices: ["Pink", "Purple", "Orange", "Brown"],
      correctAnswer: "Pink",
    },
    {
      question: "Which planet has a ring system?",
      choices: ["Saturn", "Mars", "Earth", "Jupiter"],
      correctAnswer: "Saturn",
    },
    {
      question: "Who wrote 'Hamlet'?",
      choices: ["Shakespeare", "Dickens", "Twain", "Austen"],
      correctAnswer: "Shakespeare",
    },
  ];

  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [gameActive, setGameActive] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [wrongAnswersFromPrevious, setWrongAnswersFromPrevious] = useState<
    MCQ[]
  >([]);
  const [loadingState, setLoadingState] = useState<string>("Initializing...");

  // Mock video data since we're not making API calls
  const mockVideoData = {
    title: "Sample Educational Video - Bubble Quiz",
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

  // Convert MCQ format to QuizQuestion format
  const quizQuestions: QuizQuestion[] = mcqs.map((mcq) => ({
    question: mcq.question,
    correctAnswer: mcq.correctAnswer,
    answers: mcq.choices,
  }));

  // Handle game start
  const handleGameStart = () => {
    setGameStarted(true);
    setGameActive(true);
  };

  // Handle game end (simplified without API calls)
  const handleGameEnd = useCallback(async (wrongAnswers: MCQ[] = []) => {
    console.log(
      `Game ended with ${wrongAnswers.length} wrong answers:`,
      wrongAnswers
    );

    setGameActive(false);
    setGameEnded(true);
  }, []);

  // Enhanced game component with questions
  const BubbleQuizWithQuestions = () => {
    useEffect(() => {
      (window as any).__BUBBLE_QUIZ_QUESTIONS__ = quizQuestions;
      (window as any).__BUBBLE_QUIZ_CONFIG__ = {
        questions: quizQuestions,
        loading: false,
        error: null,
      };
      (window as any).__BUBBLE_QUIZ_ON_END__ = (
        wrongAnswers: QuizQuestion[] = []
      ) => {
        const wrongMCQs: MCQ[] = wrongAnswers.map((q) => ({
          question: q.question,
          choices: q.answers,
          correctAnswer: q.correctAnswer,
        }));
        handleGameEnd(wrongMCQs);
      };

      return () => {
        delete (window as any).__BUBBLE_QUIZ_ON_END__;
        delete (window as any).__BUBBLE_QUIZ_QUESTIONS__;
        delete (window as any).__BUBBLE_QUIZ_CONFIG__;
      };
    }, [quizQuestions]);

    return <BubbleQuizGameMain />;
  };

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

  // Game start screen
  if (!gameStarted && mcqs.length > 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 flex items-center justify-center p-4">
        {/* Navigation Header */}
        {onBackToVideo && (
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
        <div className="absolute top-4 right-4 z-50">
          <div className="bg-green-500/20 backdrop-blur-sm border border-green-400/30 text-green-100 px-4 py-2 rounded-lg">
            <p className="text-sm">
              🎮 {mcqs.length} questions ready ({GAME_TYPE})
            </p>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 text-center max-w-md w-full">
          <div className="mb-6">
            <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-full flex items-center justify-center text-3xl">
              🌊
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Bubble Quiz</h1>
            <p className="text-blue-200">
              Pop underwater bubbles to answer questions correctly!
            </p>
          </div>

          <div className="mb-6 p-4 bg-white/5 rounded-xl">
            <h3 className="text-lg font-semibold text-white mb-2">
              Video Topic:
            </h3>
            <p className="text-blue-200 text-sm">{mockVideoData.title}</p>
          </div>

          <div className="mb-6 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-blue-200">Questions Ready:</span>
              <span className="text-white font-semibold">{mcqs.length}</span>
            </div>
          </div>

          <div className="mb-6 text-left text-sm text-blue-200 space-y-2">
            <h4 className="text-white font-semibold mb-2">How to Play:</h4>
            <p>• Click on bubbles containing correct answers</p>
            <p>• Avoid wrong answers or lose a life</p>
            <p>• Bubbles move underwater with realistic physics</p>
            <p>• Complete all questions to win</p>
          </div>

          <button
            onClick={handleGameStart}
            className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-bold rounded-xl transition-all duration-200 transform hover:scale-105"
          >
            Dive In!
          </button>
        </div>
      </div>
    );
  }

  // Game ended screen
  if (gameEnded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-blue-900 to-purple-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 text-center max-w-md w-full">
          <div className="mb-6">
            <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center text-3xl">
              🏆
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Game Complete!
            </h1>
            <p className="text-green-200">
              You've surfaced from the underwater quiz!
            </p>
          </div>

          <button
            onClick={() => {
              setGameStarted(false);
              setGameEnded(false);
            }}
            className="w-full py-3 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-bold rounded-xl transition-all duration-200 transform hover:scale-105 mb-3"
          >
            Play Again
          </button>
        </div>
      </div>
    );
  }

  // Render the actual game
  if (mcqs.length > 0 && gameStarted) {
    return <BubbleQuizWithQuestions />;
  }

  return null;
};

export default BubbleQuizWrapper;
