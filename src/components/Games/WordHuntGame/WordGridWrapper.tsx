import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, AlertCircle, Home } from "lucide-react";
import WordGridGame from "./WordGridGame";
import LoadingSpinner from "@/components/LoadingSpinner";

type MCQ = {
  question: string;
  choices: string[];
  correctAnswer: string;
};

interface WordGridWrapperProps {
  channelName: string;
  playlistId: string;
  videoId: string;
  onBackToVideo?: () => void;
  onBackToHome?: () => void;
}

const WordGridWrapper: React.FC<WordGridWrapperProps> = ({
  channelName,
  playlistId,
  videoId,
  onBackToVideo,
  onBackToHome,
}) => {
  // Game type constant
  const GAME_TYPE = "wordGrid";

  // Hardcoded questions - exactly 10 questions with empty choices arrays and single word answers
  const HARDCODED_QUESTIONS: MCQ[] = [
    {
      question: "____ is the process of water cycle.",
      choices: [],
      correctAnswer: "EVAPORATION",
    },
    {
      question: "Largest planet is _____.",
      choices: [],
      correctAnswer: "JUPITER",
    },
    {
      question: "The capital of France is _____.",
      choices: [],
      correctAnswer: "PARIS",
    },
    {
      question: "____ helps plants make food.",
      choices: [],
      correctAnswer: "PHOTOSYNTHESIS",
    },
    {
      question: "Strongest natural substance is _____.",
      choices: [],
      correctAnswer: "DIAMOND",
    },
    {
      question: "____ protects earth from UV rays.",
      choices: [],
      correctAnswer: "OZONE",
    },
    {
      question: "____ is known as Red Planet.",
      choices: [],
      correctAnswer: "MARS",
    },
    {
      question: "____ is the powerhouse of the cell.",
      choices: [],
      correctAnswer: "MITOCHONDRIA",
    },
    {
      question: "____ is the study of stars.",
      choices: [],
      correctAnswer: "ASTRONOMY",
    },
    {
      question: "____ is the closest star to Earth.",
      choices: [],
      correctAnswer: "SUN",
    },
  ];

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
    title: "Sample Educational Video - Word Grid",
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
      console.error("Error loading hardcoded word grid questions:", err);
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

  useEffect(() => {
    loadGameData();
  }, [loadGameData]);

  // Transform MCQs to Word Grid format
  const transformedQuestions = mcqs.map((mcq) => ({
    question: mcq.question,
    answer: mcq.correctAnswer,
  }));

  const handleGameStart = () => {
    setGameActive(true);
  };

  // Handle game end (simplified without API calls)
  const handleGameEnd = useCallback(async (wrongAnswersParam?: any) => {
    // Convert wrongAnswersParam to array if it's not already
    let wrongAnswers: MCQ[] = [];

    if (wrongAnswersParam) {
      if (Array.isArray(wrongAnswersParam)) {
        // It's already an array of wrong answers
        wrongAnswers = wrongAnswersParam;
      } else if (
        wrongAnswersParam.wrongAnswers &&
        Array.isArray(wrongAnswersParam.wrongAnswers)
      ) {
        // Wrong answers are nested in an object
        wrongAnswers = wrongAnswersParam.wrongAnswers;
      } else if (typeof wrongAnswersParam === "object") {
        // If it's a single wrong answer object
        if (wrongAnswersParam.question && wrongAnswersParam.correctAnswer) {
          wrongAnswers = [wrongAnswersParam];
        }
      }
    }

    setGameActive(false);

    // Log wrong answers to console for debugging (since we're not storing them)
    if (wrongAnswers.length > 0) {
      console.log(
        `Word Grid game ended with ${wrongAnswers.length} wrong answers:`,
        wrongAnswers
      );
    }
  }, []);

  const handleWrongAnswer = (question: any) => {
    // Log wrong answer to console for debugging
    const originalMCQ = mcqs.find((mcq) => mcq.question === question.question);
    if (originalMCQ) {
      console.log(
        "Wrong answer:",
        originalMCQ.question,
        "Correct:",
        originalMCQ.correctAnswer
      );
    }
  };

  const handleGameReset = () => {
    setGameActive(false);
    // Call handleGameEnd with empty array to indicate no wrong answers for this session
    handleGameEnd([]);
  };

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
                🔤 {mcqs.length} word grid puzzles ready ({GAME_TYPE})
              </p>
            </div>
          </div>
        )}

        <div className="w-full h-full flex items-center justify-center overflow-auto">
          <WordGridGame
            questions={transformedQuestions}
            onGameStart={handleGameStart}
            onGameEnd={(wrongAnswers) => {
              handleGameEnd(wrongAnswers);
            }}
            onWrongAnswer={handleWrongAnswer}
            onGameReset={handleGameReset}
            video={mockVideoData}
          />
        </div>
      </div>
    );
  }

  return null;
};

export default WordGridWrapper;
