"use client";
import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, AlertCircle, Home } from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";
import RocketDefenderGame from "./RocketDefenderGame";

// MCQ type for the game
interface MCQ {
  question: string;
  choices: string[];
  correctAnswer: string;
}

interface RocketDefenderWrapperProps {
  channelName: string;
  playlistId: string;
  videoId: string;
  onBackToVideo?: () => void;
  onBackToHome?: () => void;
}

const RocketDefenderWrapper: React.FC<RocketDefenderWrapperProps> = ({
  channelName,
  playlistId,
  videoId,
  onBackToVideo,
  onBackToHome,
}) => {
  // Game type constant
  const GAME_TYPE = "rocketDefender";

  // Hardcoded questions - exactly 10 questions with 4 choices each
  const HARDCODED_QUESTIONS: MCQ[] = [
    {
      question: "What is the capital of USA?",
      choices: ["Washington DC", "New York", "Los Angeles", "Chicago"],
      correctAnswer: "Washington DC",
    },
    {
      question: "Which gas do humans breathe?",
      choices: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Helium"],
      correctAnswer: "Oxygen",
    },
    {
      question: "How many legs does a spider have?",
      choices: ["8", "6", "4", "10"],
      correctAnswer: "8",
    },
    {
      question: "What planet is known as the Red Planet?",
      choices: ["Mars", "Earth", "Jupiter", "Saturn"],
      correctAnswer: "Mars",
    },
    {
      question: "What is the hottest planet?",
      choices: ["Venus", "Mercury", "Mars", "Jupiter"],
      correctAnswer: "Venus",
    },
    {
      question: "Who invented the light bulb?",
      choices: ["Edison", "Tesla", "Newton", "Bell"],
      correctAnswer: "Edison",
    },
    {
      question: "What color is a ripe banana?",
      choices: ["Yellow", "Green", "Red", "Purple"],
      correctAnswer: "Yellow",
    },
    {
      question: "Which ocean is the largest?",
      choices: ["Pacific", "Atlantic", "Indian", "Arctic"],
      correctAnswer: "Pacific",
    },
    {
      question: "What is the smallest continent?",
      choices: ["Australia", "Europe", "Antarctica", "South America"],
      correctAnswer: "Australia",
    },
    {
      question: "What is H2O?",
      choices: ["Water", "Oxygen", "Hydrogen", "Salt"],
      correctAnswer: "Water",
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
    title: "Sample Educational Video - Rocket Defender",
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
      console.error(`❌ Error loading game data for ${GAME_TYPE}:`, err);
      setError(err instanceof Error ? err.message : "Failed to load game data");
    } finally {
      setLoading(false);
    }
  }, [GAME_TYPE, loadHardcodedQuestions]);

  // Initialize game data on component mount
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
        `Rocket Defender game ended with ${wrongAnswers.length} wrong answers:`,
        wrongAnswers
      );
    }
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-center">
          <LoadingSpinner />
          <div className="text-white text-xl mt-4">{loadingState}</div>
        </div>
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

        {/* Game status info */}
        {!gameActive && (
          <div className="absolute top-4 right-4 z-50">
            <div className="bg-green-500/20 backdrop-blur-sm border border-green-400/30 text-green-100 px-4 py-2 rounded-lg">
              <p className="text-sm">
                🚀 {mcqs.length} questions ready for Rocket Defender! (
                {GAME_TYPE})
              </p>
            </div>
          </div>
        )}

        {/* Game Component */}
        <div className="w-full h-full flex items-center justify-center overflow-auto">
          <RocketDefenderGame
            mcqs={mcqs}
            onGameStart={handleGameStart}
            onGameEnd={handleGameEnd}
          />
        </div>
      </div>
    );
  }

  return null;
};

export default RocketDefenderWrapper;
