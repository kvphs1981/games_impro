"use client";
import React, { useCallback } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, Home } from "lucide-react";

// Import all self-contained wrappers
import BasketCatchingWrapper from "@/Components/VideoLibrary/Games/BasketCatching/BasketCatchingWrapper";
import BubbleQuizWrapper from "@/Components/VideoLibrary/Games/BubbleQuizGame/BubbleQuizWrapper";
import FlipMatchWrapper from "@/Components/VideoLibrary/Games/FlipCardGame/FlipMatchWrapper";
import MindMazeWrapper from "@/Components/VideoLibrary/Games/MindMaze/MindMazeWrapper";
// import QuizShooterWrapper from "@/Components/VideoLibrary/Games/Quizz-Shooter/QuizShooterWrapper";
import SlidingPuzzleWrapper from "@/Components/VideoLibrary/Games/SlidingPuzzleGame/SlidingPuzzleWrapper";
import WordGridWrapper from "@/Components/VideoLibrary/Games/WordHuntGame/WordGridWrapper";
import CityRunWrapper from "@/Components/VideoLibrary/Games/CityRunGame/CityRunWrapper";
import SnakeGame from "@/Components/VideoLibrary/Games/SnakeGame/SnakeGame";
import RocketDefenderWrapper from "@/Components/VideoLibrary/Games/RocketDefender/GameWrapper";
import WordCollectorWrapper from "@/Components/VideoLibrary/Games/WordCollectorGame/WordCollectorWrapper";
import KnifeGameWrapper from "./QuizSpinnerGame/KnifeGameWrapper";

interface PageProps {
  params?: {
    game: string | string[];
  };
  searchParams?: {
    [key: string]: string | string[] | undefined;
  };
}

const GamesClientWrapper: React.FC<PageProps> = ({ params, searchParams }) => {
  const router = useRouter();
  const urlParams = useParams();
  const urlSearchParams = useSearchParams();

  // Extract URL parameters
  const slugs = Array.isArray(params?.game)
    ? params.game
    : Array.isArray(urlParams?.game)
    ? urlParams.game
    : [];

  const channelName = slugs[0] || "default-channel";
  const playlistName = slugs[1] || "default-playlist";

  const playlistId =
    (searchParams?.playlistId as string) || urlSearchParams?.get("playlistId");
  const videoId =
    (searchParams?.video as string) || urlSearchParams?.get("video");
  const gameId =
    (searchParams?.gameId as string) ||
    urlSearchParams?.get("gameId") ||
    "rocket-defender";

  // Navigation handlers
  const handleBackToVideo = useCallback(() => {
    if (channelName && playlistName && playlistId && videoId) {
      const language = urlSearchParams?.get("language") || "english";
      const backUrl = `/video-library/${channelName}/${playlistName}?playlistId=${playlistId}&language=${language}&video=${videoId}`;
      router.push(backUrl);
    } else {
      router.back();
    }
  }, [router, channelName, playlistName, playlistId, videoId, urlSearchParams]);

  const handleBackToHome = useCallback(() => {
    router.push("/video-library");
  }, [router]);

  // Validate required parameters
  if (!channelName || !playlistId || !videoId) {
    return (
      <div className="min-h-full bg-gradient-to-br from-gray-900 via-red-900 to-pink-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold text-white mb-4">
            Missing Parameters
          </h2>
          <p className="text-red-200 mb-6">
            Required game parameters are missing. Please navigate back to the
            video.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button
              onClick={handleBackToHome}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              <Home className="w-4 h-4" />
              Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Simple router - renders the appropriate self-contained wrapper
  const renderGameComponent = () => {
    switch (gameId) {
      case "basket-catching":
        return (
          <BasketCatchingWrapper
            channelName={channelName}
            playlistId={playlistId}
            videoId={videoId}
            onBackToVideo={handleBackToVideo}
            onBackToHome={handleBackToHome}
          />
        );

      case "bubble-quiz":
        return (
          <BubbleQuizWrapper
            channelName={channelName}
            playlistId={playlistId}
            videoId={videoId}
            onBackToVideo={handleBackToVideo}
            onBackToHome={handleBackToHome}
          />
        );

      case "flipmatch":
        return (
          <FlipMatchWrapper
            channelName={channelName}
            playlistId={playlistId}
            videoId={videoId}
            onBackToVideo={handleBackToVideo}
            onBackToHome={handleBackToHome}
          />
        );

      case "mind-maze":
        return (
          <MindMazeWrapper
            channelName={channelName}
            playlistId={playlistId}
            videoId={videoId}
            onBackToVideo={handleBackToVideo}
            onBackToHome={handleBackToHome}
          />
        );

      // case "quiz-shooter":
      //   return (
      //     <QuizShooterWrapper
      //       channelName={channelName}
      //       playlistId={playlistId}
      //       videoId={videoId}
      //       onBackToVideo={handleBackToVideo}
      //       onBackToHome={handleBackToHome}
      //     />
      //   );

      case "sliding-puzzle":
        return (
          <SlidingPuzzleWrapper
            channelName={channelName}
            playlistId={playlistId}
            videoId={videoId}
            onBackToVideo={handleBackToVideo}
            onBackToHome={handleBackToHome}
          />
        );

      case "word-grid":
        return (
          <WordGridWrapper
            channelName={channelName}
            playlistId={playlistId}
            videoId={videoId}
            onBackToVideo={handleBackToVideo}
            onBackToHome={handleBackToHome}
          />
        );

      case "word-collector":
        return (
          <WordCollectorWrapper
            channelName={channelName}
            playlistId={playlistId}
            videoId={videoId}
            onBackToVideo={handleBackToVideo}
            onBackToHome={handleBackToHome}
          />
        );

      case "knife-game":
        return (
          <KnifeGameWrapper
            channelName={channelName}
            playlistId={playlistId}
            videoId={videoId}
            onBackToVideo={handleBackToVideo}
            onBackToHome={handleBackToHome}
          />
        );

      case "city-run":
        return (
          <CityRunWrapper
            channelName={channelName}
            playlistId={playlistId}
            videoId={videoId}
            onBackToVideo={handleBackToVideo}
            onBackToHome={handleBackToHome}
          />
        );

      // case "educational-snake":
      //   return (
      //     <SnakeGame
      //       channelName={channelName}
      //       playlistId={playlistId}
      //       videoId={videoId}
      //       onBackToVideo={handleBackToVideo}
      //       onBackToHome={handleBackToHome}
      //     />
      //   );

      case "rocket-defender":
        return (
          <RocketDefenderWrapper
            channelName={channelName}
            playlistId={playlistId}
            videoId={videoId}
            onBackToVideo={handleBackToVideo}
            onBackToHome={handleBackToHome}
          />
        );

      default:
        return (
          <div className="min-h-full bg-gradient-to-br from-gray-900 via-red-900 to-pink-900 flex items-center justify-center p-4">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center max-w-md">
              <h2 className="text-2xl font-bold text-white mb-4">
                Game Not Found
              </h2>
              <p className="text-red-200 mb-6">
                The requested game "{gameId}" is not available.
              </p>
              <div className="flex gap-3 justify-center flex-wrap">
                <button
                  onClick={handleBackToVideo}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Video
                </button>
                <button
                  onClick={handleBackToHome}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  <Home className="w-4 h-4" />
                  Home
                </button>
              </div>
            </div>
          </div>
        );
    }
  };

  return renderGameComponent();
};

export default GamesClientWrapper;
