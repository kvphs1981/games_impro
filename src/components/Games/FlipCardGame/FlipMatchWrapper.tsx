import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, AlertCircle, Home } from "lucide-react";
import PhaserGame from "./PhaserGame";
import LoadingSpinner from "@/components/LoadingSpinner";

type MCQ = {
  question: string;
  choices: string[];
  correctAnswer: string;
};

interface FlipMatchWrapperProps {
  channelName: string;
  playlistId: string;
  videoId: string;
  onBackToVideo?: () => void;
  onBackToHome?: () => void;
}

const FlipMatchWrapper: React.FC<FlipMatchWrapperProps> = ({
  channelName,
  playlistId,
  videoId,
  onBackToVideo,
  onBackToHome,
}) => {
  // Hardcoded questions - exactly 18 questions with empty choices arrays and short answers
  const HARDCODED_QUESTIONS: MCQ[] = [
    {
      question: "What is the capital of France?",
      choices: [],
      correctAnswer: "Paris",
    },
    {
      question: "Who painted the Mona Lisa?",
      choices: [],
      correctAnswer: "Leonardo da Vinci",
    },
    { question: "What is 2 + 2?", choices: [], correctAnswer: "4" },
    {
      question: "Which planet is known as the Red Planet?",
      choices: [],
      correctAnswer: "Mars",
    },
    {
      question: "What is the largest ocean on Earth?",
      choices: [],
      correctAnswer: "Pacific",
    },
    {
      question: "Who wrote 'Hamlet'?",
      choices: [],
      correctAnswer: "Shakespeare",
    },
    {
      question: "What gas do plants absorb?",
      choices: [],
      correctAnswer: "Carbon Dioxide",
    },
    {
      question: "Which element has symbol 'O'?",
      choices: [],
      correctAnswer: "Oxygen",
    },
    {
      question: "How many continents are there?",
      choices: [],
      correctAnswer: "7",
    },
    {
      question: "What color do you get by mixing red and white?",
      choices: [],
      correctAnswer: "Pink",
    },
    {
      question: "What is the boiling point of water?",
      choices: [],
      correctAnswer: "100°C",
    },
    {
      question: "Which country is known for Maple syrup?",
      choices: [],
      correctAnswer: "Canada",
    },
    {
      question: "What is Earth's largest continent?",
      choices: [],
      correctAnswer: "Asia",
    },
    {
      question: "Who discovered gravity?",
      choices: [],
      correctAnswer: "Newton",
    },
    { question: "What do bees produce?", choices: [], correctAnswer: "Honey" },
    {
      question: "What is the capital of Japan?",
      choices: [],
      correctAnswer: "Tokyo",
    },
    {
      question: "What is the currency of USA?",
      choices: [],
      correctAnswer: "Dollar",
    },
    {
      question: "Which ocean is the Bermuda Triangle in?",
      choices: [],
      correctAnswer: "Atlantic",
    },
  ];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [gameActive, setGameActive] = useState(false);
  const [wrongAnswers, setWrongAnswers] = useState<MCQ[]>([]);
  const [loadingState, setLoadingState] = useState<string>("Initializing...");

  // Mock video data since we're not making API calls
  const mockVideoData = {
    title: "Sample Educational Video - FlipMatch",
    video_id: videoId,
    transcript: "Sample transcript content for educational purposes",
  };

  // Load hardcoded questions
  const loadHardcodedQuestions = useCallback(async () => {
    try {
      setLoadingState("Loading questions...");

      // Validate we have exactly 18 questions
      if (HARDCODED_QUESTIONS.length !== 18) {
        throw new Error(
          `FlipMatch requires exactly 18 questions, got ${HARDCODED_QUESTIONS.length}`
        );
      }

      // Set the hardcoded questions
      setMcqs(HARDCODED_QUESTIONS);
    } catch (err) {
      console.error("Error loading hardcoded FlipMatch questions:", err);
      throw new Error("Failed to load questions");
    }
  }, []);

  // Load game data without any external dependencies
  const loadGameData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setLoadingState("Loading game data...");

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

  // Transform MCQ format to PhaserGame format
  const transformedQuestions = mcqs.map((mcq) => ({
    question: mcq.question,
    answer: mcq.correctAnswer,
  }));

  const handleGameStart = () => {
    setGameActive(true);
  };

  const handleWrongAnswer = (question: any) => {
    const originalMCQ = mcqs.find((mcq) => mcq.question === question.question);
    if (
      originalMCQ &&
      !wrongAnswers.find((wa) => wa.question === originalMCQ.question)
    ) {
      setWrongAnswers((prev) => [...prev, originalMCQ]);
    }
  };

  const handleGameEnd = useCallback(async () => {
    setGameActive(false);
    // Log wrong answers to console for debugging (since we're not storing them)
    if (wrongAnswers.length > 0) {
      console.log(
        `FlipMatch game ended with ${wrongAnswers.length} wrong answers:`,
        wrongAnswers
      );
    }
  }, [wrongAnswers]);

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <LoadingSpinner />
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
          </div>
        </div>
      </div>
    );
  }

  if (mcqs.length === 18) {
    return (
      <div className="min-h-full bg-gradient-to-br from-gray-900 via-purple-900 to-indigo-900 relative">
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
                🎯 {mcqs.length} questions ready (FlipMatch)
              </p>
            </div>
          </div>
        )}

        <div className="w-full h-full flex items-center justify-center overflow-auto">
          <PhaserGame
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

export default FlipMatchWrapper;
