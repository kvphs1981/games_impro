import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Gamepad2,
  Target,
  Zap,
  Trophy,
  Play,
  ArrowRight,
  Car, // For city run icon
  Zap as Snake, // Using Zap as snake icon, you can change this
  Crosshair, // For quiz shooter icon
  Grid3X3, // For sliding puzzle icon
  RotateCw, // For flipmatch icon
  Compass, // For mind maze icon
  Search, // For word grid icon
  ShoppingBasket, // For basket catching icon
  Waves,
  Clock,
  Gauge,
  CheckCircle2,
  Activity,
  Circle, // For word collector icon
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { VideoData } from "@/lib/videoApi";

interface GamesModalProps {
  isOpen: boolean;
  video: VideoData;
  onClose: () => void;
  onGameStateChange?: (isActive: boolean) => void;
}

// Available games data with updated status
const AVAILABLE_GAMES = [
  {
    id: "basket-catching",
    title: "Basket Catching",
    icon: ShoppingBasket,
    color: "bg-gradient-to-r from-yellow-500 to-orange-500",
    iconColor: "text-yellow-100",
    available: true,
    selfContained: true, // Handles its own data loading
  },
  // {
  //   id: "bubble-quiz",
  //   title: "Bubble Quiz",
  //   icon: Waves,
  //   color: "bg-gradient-to-r from-blue-500 to-cyan-500",
  //   iconColor: "text-blue-100",
  //   available: true,
  //   selfContained: true,
  // },
  {
    id: "flipmatch",
    title: "FlipMatch",
    icon: RotateCw,
    color: "bg-gradient-to-r from-pink-500 to-rose-500",
    iconColor: "text-pink-100",
    available: true,
    selfContained: true,
  },
  {
    id: "mind-maze",
    title: "Mind Maze",
    icon: Compass,
    color: "bg-gradient-to-r from-teal-500 to-emerald-500",
    iconColor: "text-teal-100",
    available: true,
    selfContained: true,
  },
  // {
  //   id: "quiz-shooter",
  //   title: "Quiz Shooter",
  //   icon: Crosshair,
  //   color: "bg-gradient-to-r from-blue-500 to-cyan-500",
  //   iconColor: "text-blue-100",
  //   available: true,
  //   selfContained: true,
  // },
  {
    id: "sliding-puzzle",
    title: "Sliding Puzzle",
    icon: Grid3X3,
    color: "bg-gradient-to-r from-orange-500 to-yellow-500",
    iconColor: "text-orange-100",
    available: true,
    selfContained: true,
  },
  {
    id: "word-grid",
    title: "Word Grid",
    icon: Search,
    color: "bg-gradient-to-r from-indigo-500 to-purple-500",
    iconColor: "text-indigo-100",
    available: true,
    selfContained: true,
  },
  {
    id: "word-collector",
    title: "Word Collector",
    icon: Circle,
    color: "bg-gradient-to-r from-violet-500 to-purple-500",
    iconColor: "text-violet-100",
    available: true,
    selfContained: true,
  },
  {
    id: "knife-game",
    title: "Knife Game",
    icon: Activity,
    color: "bg-gradient-to-r from-red-500 to-pink-500",
    iconColor: "text-red-100",
    available: true,
    selfContained: true,
  },
  {
    id: "city-run",
    title: "City Run",
    icon: Car,
    color: "bg-gradient-to-r from-green-500 to-emerald-500",
    iconColor: "text-green-100",
    available: true,
    selfContained: true,
  },
  // {
  //   id: "educational-snake",
  //   title: "Educational Snake",
  //   icon: Snake,
  //   color: "bg-gradient-to-r from-purple-500 to-indigo-500",
  //   iconColor: "text-purple-100",
  //   available: true,
  //   selfContained: true,
  // },
  {
    id: "rocket-defender",
    title: "Rocket Defender",
    icon: Target,
    color: "bg-gradient-to-r from-red-500 to-orange-500",
    iconColor: "text-red-100",
    available: true,
    selfContained: true,
  },
];

const GamesModal: React.FC<GamesModalProps> = ({
  isOpen,
  video,
  onClose,
  onGameStateChange,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Extract channel and playlist from current URL path
  const [channelName, setChannelName] = useState<string>("ITI");
  const [playlistName, setPlaylistName] = useState<string>(
    "mechanic-motor-vehicle-trade"
  );
  const [isNavigating, setIsNavigating] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);

  const playlistId = searchParams?.get("playlistId");
  const videoId = video?.video_id;

  // Extract channel and playlist from current URL
  useEffect(() => {
    const currentPath = window.location.pathname;
    const pathParts = currentPath.split("/").filter((part) => part.length > 0);

    // Expected URL structure: /video-library/[channel]/[playlist]
    if (pathParts.length >= 3 && pathParts[0] === "video-library") {
      const extractedChannel = pathParts[1] || "ITI";
      const extractedPlaylist = pathParts[2] || "mechanic-motor-vehicle-trade";

      setChannelName(extractedChannel);
      setPlaylistName(extractedPlaylist);
    }
  }, []);

  // Override the onClose to also handle game state
  const handleModalClose = () => {
    if (isNavigating) return; // Prevent closing during navigation
    onGameStateChange?.(false); // Ensure game state is reset when modal closes
    setIsNavigating(false);
    setSelectedGameId(null);
    onClose();
  };

  // Use useEffect to handle game state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      // When modal closes, ensure game state is reset
      onGameStateChange?.(false);
      setIsNavigating(false);
      setSelectedGameId(null);
    }
  }, [isOpen, onGameStateChange]);

  // Handle game selection - Direct navigation for available games
  const handleGameSelection = async (gameId: string) => {
    const game = AVAILABLE_GAMES.find((g) => g.id === gameId);
    if (!game || !game.available) return;

    if (!playlistId || !videoId) {
      console.error("Missing required parameters for game navigation");
      return;
    }

    // Set states to show loading
    setIsNavigating(true);
    setSelectedGameId(gameId);

    try {
      // Get current language from URL or default to english
      const currentLanguage = searchParams?.get("language") || "english";

      // Build the games URL - same structure for all games
      const gamesUrl = `/video-library/games/${channelName}/${playlistName}?playlistId=${playlistId}&language=${currentLanguage}&video=${videoId}&gameId=${gameId}`;

      // Set game state to active before navigation
      onGameStateChange?.(true);

      // Navigate to games page immediately
      router.push(gamesUrl);

      // Close modal after a short delay to ensure navigation starts
      setTimeout(() => {
        handleModalClose();
      }, 100);
    } catch (error) {
      console.error("Error navigating to game:", error);
      setIsNavigating(false);
      setSelectedGameId(null);
      // Reset game state on error
      onGameStateChange?.(false);
    }
  };

  // Don't render if not open
  if (!isOpen) return null;

  // Check if we have required data
  const hasRequiredData = playlistId && videoId && video?.title;

  // Get status badge component
  const StatusBadge = ({ status }: { status?: string }) => {
    if (!status) return null;

    const badges = {
      optimized: {
        text: "Optimized",
        icon: CheckCircle2,
        className:
          "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
      },
      new: {
        text: "New",
        icon: Trophy,
        className:
          "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
      },
    };

    const badge = badges[status as keyof typeof badges];
    if (!badge) return null;

    const IconComponent = badge.icon;

    return (
      <span
        className={`px-2 py-1 text-xs rounded-full flex items-center gap-1 ${badge.className}`}
      >
        <IconComponent className="w-3 h-3" />
        {badge.text}
      </span>
    );
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        onClick={handleModalClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                  <Gamepad2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Games
                  </h2>
                </div>
              </div>
              <button
                onClick={handleModalClose}
                disabled={isNavigating}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-4 overflow-y-auto max-h-[calc(90vh-140px)]">
            {!hasRequiredData ? (
              // Show error if required data is missing
              <div className="text-center py-8">
                <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
                    Unable to Load Games
                  </h3>
                  <p className="text-red-600 dark:text-red-300">
                    Missing required video or playlist information. Please try
                    refreshing the page.
                  </p>
                </div>
              </div>
            ) : (
              // Game Selection View
              <div className="space-y-4">
                {/* Navigation Status */}
                {isNavigating && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      <p className="text-blue-800 dark:text-blue-200 text-sm">
                        Loading{" "}
                        {AVAILABLE_GAMES.find((g) => g.id === selectedGameId)
                          ?.title || "game"}
                        ...
                      </p>
                    </div>
                  </div>
                )}

                {/* Games Grid */}
                <div className="grid gap-4 md:grid-cols-3">
                  {AVAILABLE_GAMES.map((game) => {
                    const IconComponent = game.icon;
                    const isDisabled = !game.available || isNavigating;
                    const isCurrentlyLoading =
                      isNavigating && selectedGameId === game.id;

                    return (
                      <motion.button
                        key={game.id}
                        onClick={() => handleGameSelection(game.id)}
                        disabled={isDisabled}
                        className={`relative p-4 rounded-xl border-2 transition-all duration-200 text-left group ${
                          isDisabled
                            ? "border-gray-100 dark:border-gray-800 opacity-60 cursor-not-allowed"
                            : "border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600 hover:shadow-lg cursor-pointer"
                        }`}
                        whileHover={!isDisabled ? { scale: 1.02 } : {}}
                        whileTap={!isDisabled ? { scale: 0.98 } : {}}
                      >
                        <div className="flex items-center gap-4">
                          {/* Game Icon */}
                          <div
                            className={`p-3 rounded-lg ${game.color} flex-shrink-0`}
                          >
                            <IconComponent
                              className={`w-6 h-6 ${game.iconColor}`}
                            />
                          </div>

                          {/* Game Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                              <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {game.title}
                              </h4>
                              {!game.available && (
                                <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full">
                                  Coming Soon
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Loading overlay for current selection */}
                        {isCurrentlyLoading && (
                          <div className="absolute inset-0 bg-white/50 dark:bg-gray-800/50 rounded-xl flex items-center justify-center">
                            <div className="flex items-center gap-2">
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-600"></div>
                              <span className="text-sm text-purple-600 dark:text-purple-400">
                                Loading...
                              </span>
                            </div>
                          </div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default GamesModal;
