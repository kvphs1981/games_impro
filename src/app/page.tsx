"use client";

import React, { useState } from "react";
import BasketCatchingWrapper from "@/components/Games/BasketCatching/BasketCatchingWrapper";
import BubbleQuizWrapper from "@/components/Games/BubbleQuizGame/BubbleQuizWrapper";
import CityRunWrapper from "@/components/Games/CityRunGame/CityRunWrapper";
import FlipMatchWrapper from "@/components/Games/FlipCardGame/FlipMatchWrapper";
import MindMazeWrapper from "@/components/Games/MindMaze/MindMazeWrapper";
import KnifeGameWrapper from "@/components/Games/QuizSpinnerGame/KnifeGameWrapper";
import QuizShooterWrapper from "@/components/Games/Quizz-Shooter/QuizShooterWrapper";
import RocketDefenderWrapper from "@/components/Games/RocketDefender/GameWrapper";
import SlidingPuzzleWrapper from "@/components/Games/SlidingPuzzleGame/SlidingPuzzleWrapper";
import SnakeGameWrapper from "@/components/Games/SnakeGame/SnakeGameWrapper";
import WordCollectorWrapper from "@/components/Games/WordCollectorGame/WordCollectorWrapper";
import WordGridWrapper from "@/components/Games/WordHuntGame/WordGridWrapper";

export default function GamePage() {
  const [showBasketGame, setShowBasketGame] = useState(false);
  const [showBubbleQuiz, setShowBubbleQuiz] = useState(false);
  const [showCityRun, setShowCityRun] = useState(false);
  const [showFlipMatch, setShowFlipMatch] = useState(false);
  const [showMindMaze, setShowMindMaze] = useState(false);
  const [showKnifeGame, setShowKnifeGame] = useState(false);
  const [showQuizShooter, setShowQuizShooter] = useState(false);
  const [showRocketDefender, setShowRocketDefender] = useState(false);
  const [showSlidingPuzzle, setShowSlidingPuzzle] = useState(false);
  const [showSnakeGame, setShowSnakeGame] = useState(false);
  const [showWordCollector, setShowWordCollector] = useState(false);
  const [showWordGrid, setShowWordGrid] = useState(false);

  // Show BasketCatchingWrapper
  if (showBasketGame) {
    return (
      <BasketCatchingWrapper
        channelName="sample-channel"
        playlistId="sample-playlist"
        videoId="sample-video"
        onBackToVideo={() => setShowBasketGame(false)}
        onBackToHome={() => setShowBasketGame(false)}
      />
    );
  }

  // Show BubbleQuizWrapper
  if (showBubbleQuiz) {
    return (
      <BubbleQuizWrapper
        channelName="sample-channel"
        playlistId="sample-playlist"
        videoId="sample-video"
        onBackToVideo={() => setShowBubbleQuiz(false)}
        onBackToHome={() => setShowBubbleQuiz(false)}
      />
    );
  }

  // Show CityRunWrapper
  if (showCityRun) {
    return (
      <CityRunWrapper
        channelName="sample-channel"
        playlistId="sample-playlist"
        videoId="sample-video"
        onBackToVideo={() => setShowCityRun(false)}
        onBackToHome={() => setShowCityRun(false)}
      />
    );
  }

  // Show FlipMatchWrapper
  if (showFlipMatch) {
    return (
      <FlipMatchWrapper
        channelName="sample-channel"
        playlistId="sample-playlist"
        videoId="sample-video"
        onBackToVideo={() => setShowFlipMatch(false)}
        onBackToHome={() => setShowFlipMatch(false)}
      />
    );
  }

  // Show MindMazeWrapper
  if (showMindMaze) {
    return (
      <MindMazeWrapper
        channelName="sample-channel"
        playlistId="sample-playlist"
        videoId="sample-video"
        onBackToVideo={() => setShowMindMaze(false)}
        onBackToHome={() => setShowMindMaze(false)}
      />
    );
  }

  // Show KnifeGameWrapper
  if (showKnifeGame) {
    return (
      <KnifeGameWrapper
        channelName="sample-channel"
        playlistId="sample-playlist"
        videoId="sample-video"
        onBackToVideo={() => setShowKnifeGame(false)}
        onBackToHome={() => setShowKnifeGame(false)}
      />
    );
  }

  // Show QuizShooterWrapper
  if (showQuizShooter) {
    return (
      <QuizShooterWrapper
        channelName="sample-channel"
        playlistId="sample-playlist"
        videoId="sample-video"
        onBackToVideo={() => setShowQuizShooter(false)}
        onBackToHome={() => setShowQuizShooter(false)}
      />
    );
  }

  // Show RocketDefenderWrapper
  if (showRocketDefender) {
    return (
      <RocketDefenderWrapper
        channelName="sample-channel"
        playlistId="sample-playlist"
        videoId="sample-video"
        onBackToVideo={() => setShowRocketDefender(false)}
        onBackToHome={() => setShowRocketDefender(false)}
      />
    );
  }

  // Show SlidingPuzzleWrapper
  if (showSlidingPuzzle) {
    return (
      <SlidingPuzzleWrapper
        channelName="sample-channel"
        playlistId="sample-playlist"
        videoId="sample-video"
        onBackToVideo={() => setShowSlidingPuzzle(false)}
        onBackToHome={() => setShowSlidingPuzzle(false)}
      />
    );
  }

  // Show SnakeGameWrapper
  if (showSnakeGame) {
    return (
      <SnakeGameWrapper
        channelName="sample-channel"
        playlistId="sample-playlist"
        videoId="sample-video"
        onBackToVideo={() => setShowSnakeGame(false)}
        onBackToHome={() => setShowSnakeGame(false)}
      />
    );
  }

  // Show WordCollectorWrapper
  if (showWordCollector) {
    return (
      <WordCollectorWrapper
        channelName="sample-channel"
        playlistId="sample-playlist"
        videoId="sample-video"
        onBackToVideo={() => setShowWordCollector(false)}
        onBackToHome={() => setShowWordCollector(false)}
      />
    );
  }

  // Show WordGridWrapper
  if (showWordGrid) {
    return (
      <WordGridWrapper
        channelName="sample-channel"
        playlistId="sample-playlist"
        videoId="sample-video"
        onBackToVideo={() => setShowWordGrid(false)}
        onBackToHome={() => setShowWordGrid(false)}
      />
    );
  }

  return (
    <div className="flex flex-wrap gap-4">
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => setShowBasketGame(true)}
      >
        basket catching
      </button>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => setShowBubbleQuiz(true)}
      >
        bubblequiz
      </button>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => setShowCityRun(true)}
      >
        cityrun
      </button>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => setShowFlipMatch(true)}
      >
        flipmatch
      </button>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => setShowMindMaze(true)}
      >
        mindmaze
      </button>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => setShowKnifeGame(true)}
      >
        knifegame
      </button>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => setShowQuizShooter(true)}
      >
        quizshooter
      </button>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => setShowRocketDefender(true)}
      >
        rocketdefender
      </button>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => setShowSlidingPuzzle(true)}
      >
        slidingpuzzle
      </button>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => setShowSnakeGame(true)}
      >
        snakegame
      </button>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => setShowWordCollector(true)}
      >
        wordcollector
      </button>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => setShowWordGrid(true)}
      >
        wordgrid
      </button>
    </div>
  );
}
