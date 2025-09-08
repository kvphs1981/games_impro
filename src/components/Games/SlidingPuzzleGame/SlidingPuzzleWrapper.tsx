import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, AlertCircle, Home } from "lucide-react";
import SlidingPuzzle from "./SlidingPuzzle";
import LoadingSpinner from "@/components/LoadingSpinner";

interface SlidingPuzzleWrapperProps {
  channelName: string;
  playlistId: string;
  videoId: string;
  onBackToVideo?: () => void;
  onBackToHome?: () => void;
}

const SlidingPuzzleWrapper: React.FC<SlidingPuzzleWrapperProps> = ({
  channelName,
  playlistId,
  videoId,
  onBackToVideo,
  onBackToHome,
}) => {
  // Hardcoded steps - exactly 8 steps for sliding puzzle
  const HARDCODED_STEPS: string[] = [
    "Choose an image for the puzzle",
    "Divide the image into equal square tiles",
    "Shuffle the tiles randomly",
    "Leave one tile empty",
    "Slide tiles to rearrange",
    "Check if tiles are in correct order",
    "Continue sliding until solved",
    "Celebrate your success!",
  ];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [puzzleSteps, setPuzzleSteps] = useState<string[]>([]);
  const [gameActive, setGameActive] = useState(false);
  const [loadingState, setLoadingState] = useState<string>("Initializing...");

  // Mock video data since we're not making API calls
  const mockVideoData = {
    title: "Sample Educational Video - Sliding Puzzle",
    video_id: videoId,
    transcript: "Sample transcript content for educational purposes",
  };

  // Load hardcoded steps
  const loadHardcodedSteps = useCallback(async () => {
    try {
      setLoadingState("Loading puzzle steps...");

      // Validate we have exactly 8 steps
      if (HARDCODED_STEPS.length !== 8) {
        throw new Error(
          `Sliding puzzle requires exactly 8 steps, got ${HARDCODED_STEPS.length}`
        );
      }

      // Set the hardcoded steps
      setPuzzleSteps(HARDCODED_STEPS);
    } catch (err) {
      console.error("Error loading hardcoded sliding puzzle steps:", err);
      throw new Error("Failed to load steps");
    }
  }, []);

  // Load game data without any external dependencies
  const loadGameData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setLoadingState("Loading game data...");

      // Load hardcoded steps
      await loadHardcodedSteps();
    } catch (err) {
      console.error("Error loading game data:", err);
      setError(err instanceof Error ? err.message : "Failed to load game data");
    } finally {
      setLoading(false);
    }
  }, [loadHardcodedSteps]);

  useEffect(() => {
    loadGameData();
  }, [loadGameData]);

  const handleGameStart = () => {
    setGameActive(true);
  };

  const handleGameEnd = useCallback(() => {
    setGameActive(false);
    console.log("Sliding puzzle game completed!");
  }, []);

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

  if (puzzleSteps.length > 0) {
    return (
      <div className="min-h-full bg-gradient-to-br from-gray-900 via-purple-900 to-indigo-900 relative flex justify-center items-center">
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

        {/* Info about loaded steps */}
        {!gameActive && (
          <div className="absolute top-4 right-4 z-50">
            <div className="bg-green-500/20 backdrop-blur-sm border border-green-400/30 text-green-100 px-4 py-2 rounded-lg">
              <p className="text-sm">
                🧩 {puzzleSteps.length} steps ready (Sliding Puzzle)
              </p>
            </div>
          </div>
        )}

        <div className="w-full h-[80vh] flex items-center justify-center m-6 ">
          <SlidingPuzzle
            steps={puzzleSteps}
            onGameStart={handleGameStart}
            onGameEnd={handleGameEnd}
            video={mockVideoData}
            topic={mockVideoData.title}
          />
        </div>
      </div>
    );
  }

  return null;
};

export default SlidingPuzzleWrapper;
