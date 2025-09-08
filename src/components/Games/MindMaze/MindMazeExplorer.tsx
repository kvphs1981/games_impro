"use client";

import React, { useState, useEffect, useRef } from "react";

import { MazeGrid } from "./MazeGrid";
import { QuestionPopup } from "./QuestionPopup";
import { GameModal } from "./GameModal";
import { PlayerStatsModal } from "./PlayerStatsModal";
import { useGameState } from "./hooks/useGameState";
import { usePlayerStats } from "./hooks/usePlayerStats";
import { useGameAudio } from "./hooks/useGameAudio";
import { MindMazeControls } from "./MindMazeControls";
import "./styles/module.css";

// Question interface
interface Question {
  question: string;
  answers: string[];
  correctAnswer: string;
}

interface MindMazeExplorerProps {
  questions: Question[];
  onGameStart?: () => void;
  onGameEnd?: (data?: any) => void;
  onWrongAnswer?: (question: Question) => void;
  video?: any;
}

export const MindMazeExplorer: React.FC<MindMazeExplorerProps> = ({
  questions,
  onGameStart,
  onGameEnd,
  onWrongAnswer,
  video,
}) => {
  // State for managing loading and errors
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionsError, setQuestionsError] = useState<string | null>(null);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);

  // Use provided questions instead of fetching from API
  useEffect(() => {
    if (questions && questions.length > 0) {
      setAllQuestions(questions);
      setQuestionsLoading(false);
      setQuestionsError(null);
    } else {
      setQuestionsError("No questions provided");
      setQuestionsLoading(false);
    }
  }, [questions]);

  const {
    gameState,
    formatTime,
    startNewMaze,
    buildMaze,
    moveExplorer,
    collectGem,
    nextLevel,
    pauseGame,
    resetGame,
  } = useGameState();

  const { playerStats, recordGameSession, resetStats } = usePlayerStats();
  const {
    playSound,
    startBackgroundAmbient,
    stopBackgroundAmbient,
    toggleSound,
    isEnabled,
    volume,
    setVolume,
  } = useGameAudio();

  const [question, setQuestion] = useState<Question | null>(null);
  const [showQ, setShowQ] = useState(false);
  const [gemIdx, setGemIdx] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modal, setModal] = useState({
    title: "",
    message: "",
    type: "" as "success" | "failure" | "",
  });
  const [showWelcomeModal, setShowWelcomeModal] = useState(true);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showCongratsModal, setShowCongratsModal] = useState(false);

  const [levelQuestions, setLevelQuestions] = useState<Question[]>([]);
  const [questionIndex, setQuestionIndex] = useState<number>(0);

  const lastGemRef = useRef<string | null>(null);
  const firstRender = useRef(true);
  const gameEndedRef = useRef(false);

  const handleStartPlaying = () => {
    setShowWelcomeModal(false);
    setTimeout(() => buildMaze(1), 100);

    // Call onGameStart callback if provided
    if (onGameStart) {
      onGameStart();
    }
  };

  const handleSubjectSelect = () => {};

  const handleNewAdventure = () => {
    resetGame();
    setShowWelcomeModal(true);
    setShowCongratsModal(false);
    gameEndedRef.current = false;
  };

  // Set level questions based on current level and available questions
  useEffect(() => {
    // Don't try to set questions if they haven't been loaded yet
    if (questionsLoading || allQuestions.length === 0) return;

    // This logic is moved from the old getQuestionsForLevel function
    let startIndex = 0;
    let questionsNeeded = 0;
    const cycleLevel = ((gameState.currentLevel - 1) % 5) + 1;

    switch (cycleLevel) {
      case 1:
        startIndex = 0;
        questionsNeeded = 3;
        break;
      case 2:
        startIndex = 3;
        questionsNeeded = 4;
        break;
      case 3:
        startIndex = 7;
        questionsNeeded = 5;
        break;
      case 4:
        startIndex = 12;
        questionsNeeded = 6;
        break;
      case 5:
        startIndex = 18;
        questionsNeeded = 7;
        break;
      default:
        startIndex = 0;
        questionsNeeded = 3;
    }

    const endIndex = Math.min(
      startIndex + questionsNeeded,
      allQuestions.length
    );

    // Slice the available questions and set them for the current level
    setLevelQuestions(allQuestions.slice(startIndex, endIndex));
    setQuestionIndex(0);
  }, [gameState.currentLevel, allQuestions, questionsLoading]);

  useEffect(() => {
    if (!gameState.gameRunning) return;
    const idx = gameState.gems.findIndex(
      (g) => g.x === gameState.explorerPos.x && g.y === gameState.explorerPos.y
    );
    if (idx === -1) {
      lastGemRef.current = null;
      return;
    }
    if (showQ) return;
    const key = `${gameState.gems[idx].x},${gameState.gems[idx].y}`;
    if (lastGemRef.current === key) return;
    if (levelQuestions.length > 0 && questionIndex < levelQuestions.length) {
      playSound("gem");
      lastGemRef.current = key;
      setGemIdx(idx);
      setQuestion(levelQuestions[questionIndex]);
      setShowQ(true);
      setQuestionIndex(questionIndex + 1);
    }
  }, [
    gameState.explorerPos,
    gameState.gems,
    gameState.gameRunning,
    showQ,
    playSound,
    levelQuestions,
    questionIndex,
  ]);

  useEffect(() => {
    if (gameState.gameRunning) {
      startBackgroundAmbient();
    } else {
      stopBackgroundAmbient();
    }
  }, [gameState.gameRunning, startBackgroundAmbient, stopBackgroundAmbient]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (gameState.currentLevel > 0) {
      buildMaze(gameState.currentLevel);
    }
  }, [gameState.currentLevel, buildMaze]);

  useEffect(() => {
    if (!gameState.gameRunning) return;
    const exitX = gameState.mazeSize;
    const exitY = gameState.mazeSize - 2;
    if (
      gameState.explorerPos.x === exitX &&
      gameState.explorerPos.y === exitY
    ) {
      openWinModal();
    }
  }, [gameState.gameRunning, gameState.explorerPos, gameState.mazeSize]);

  useEffect(() => {
    if (gameState.timeLeft === 0 && !gameState.gameRunning) {
      openLoseModal();
    }
  }, [gameState.timeLeft, gameState.gameRunning]);

  useEffect(() => {
    const c = document.getElementById("stars");
    if (!c) return;
    c.innerHTML = "";
    for (let i = 0; i < 50; i++) {
      const s = document.createElement("div");
      s.className = "star";
      s.style.left = Math.random() * 100 + "%";
      s.style.top = Math.random() * 100 + "%";
      s.style.animationDelay = Math.random() * 3 + "s";
      s.style.animationDuration = Math.random() * 2 + 2 + "s";
      c.appendChild(s);
    }
  }, []);

  const saveCurrentSession = (completed: boolean) => {
    recordGameSession({
      subject: "all",
      level: gameState.currentLevel,
      score: gameState.totalScore,
      gems: gameState.inventory.gems,
      completed,
      timestamp: new Date().toISOString(),
    });
  };

  // Call onGameEnd when the game actually ends (level 5 complete or game over)
  const callGameEndCallback = () => {
    if (gameEndedRef.current) return; // Prevent multiple calls
    gameEndedRef.current = true;

    if (onGameEnd) {
      onGameEnd({
        level: gameState.currentLevel,
        score: gameState.totalScore,
        gems: gameState.inventory.gems,
        completed: gameState.currentLevel >= 5,
      });
    }
  };

  const openWinModal = () => {
    pauseGame();
    playSound("complete");
    saveCurrentSession(true);

    if (gameState.currentLevel >= 5) {
      // Game fully completed - call onGameEnd
      setShowCongratsModal(true);
      callGameEndCallback();
    } else {
      setModal({
        title: `Level ${gameState.currentLevel} Complete!`,
        message: `Exit Door Reached!\n\nGems Collected: ${gameState.inventory.gems}/${gameState.gemsRequired}\nTotal Score: ${gameState.totalScore}\n\nReady for the next challenge?`,
        type: "success",
      });
      setShowModal(true);
    }
  };

  const openLoseModal = () => {
    playSound("gameOver");
    saveCurrentSession(false);

    // Game ended (time up or failed) - call onGameEnd
    callGameEndCallback();

    if (gameState.currentLevel >= 5) {
      setShowCongratsModal(true);
    } else {
      setModal({
        title: "Time's Up!",
        message: `Level: ${gameState.currentLevel}\nGems Collected: ${gameState.inventory.gems}/${gameState.gemsRequired}\nScore: ${gameState.totalScore}\n\nDon't worry! Ready for the next challenge?`,
        type: "success",
      });
      setShowModal(true);
    }
  };

  const handleAnswer = (correct: boolean) => {
    playSound(correct ? "correct" : "wrong");

    // Track wrong answers if callback provided
    if (!correct && question && onWrongAnswer) {
      onWrongAnswer(question);
    }

    if (gemIdx !== null) collectGem(gemIdx, correct);
    setShowQ(false);
    setQuestion(null);
    setGemIdx(null);
    lastGemRef.current = null;
  };

  const nextLevelBtn = () => {
    setShowModal(false);
    nextLevel();
  };

  if (questionsLoading) {
    return (
      <div className="h-screen w-full grid place-items-center bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
        <h2 className="text-white text-2xl md:text-3xl font-bold text-center mx-4">
          Loading questions for your adventure...
        </h2>
      </div>
    );
  }

  if (questionsError) {
    return (
      <div className="h-screen w-full grid place-items-center bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
        <div className="text-center text-white">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Error Loading Mind Maze
          </h2>
          <p className="text-red-400">{questionsError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="body1">
      <div id="stars" className="stars" />
      <div className="containermain">
        <MindMazeControls
          gameState={gameState}
          formatTime={formatTime}
          moveExplorer={moveExplorer}
          startNewMaze={startNewMaze}
          playSound={playSound}
          setShowStatsModal={setShowStatsModal}
          newAdventure={handleNewAdventure}
        />
        <div className="game-area">
          <MazeGrid gameState={gameState} onGemClick={() => {}} />
        </div>
      </div>
      <QuestionPopup
        question={question}
        isVisible={showQ}
        onAnswer={handleAnswer}
        onClose={() => setShowQ(false)}
      />

      {showCongratsModal && (
        <div className="modal show">
          <div className="modal-content congratulations-modal">
            <h2 className="modal-title">Congratulations!</h2>
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ fontSize: "1.5rem", marginBottom: "20px" }}>
                YOU COMPLETED ALL 5 LEVELS!
              </div>
              <p
                style={{
                  fontSize: "1.2rem",
                  margin: "24px 0",
                  color: "#64ffda",
                }}
              >
                <strong>Final Score: {gameState.totalScore}</strong>
              </p>
              <p
                style={{
                  fontSize: "1.1rem",
                  marginBottom: "30px",
                  lineHeight: "1.6",
                }}
              >
                Amazing work navigating through all the mazes and answering the
                challenging questions!
                <br />
                You've mastered the Mind Maze Explorer!
              </p>
              <div
                style={{
                  display: "flex",
                  gap: "15px",
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                <button
                  className="btn"
                  onClick={handleNewAdventure}
                  style={{
                    fontSize: "1.1rem",
                    padding: "12px 24px",
                    backgroundColor: "#4CAF50",
                    border: "none",
                    borderRadius: "8px",
                    color: "white",
                    cursor: "pointer",
                  }}
                >
                  Play Again
                </button>
                <button
                  className="btn"
                  onClick={() => setShowStatsModal(true)}
                  style={{
                    fontSize: "1.1rem",
                    padding: "12px 24px",
                    backgroundColor: "#2196F3",
                    border: "none",
                    borderRadius: "8px",
                    color: "white",
                    cursor: "pointer",
                  }}
                >
                  View Stats
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <PlayerStatsModal
        isVisible={showStatsModal}
        playerStats={playerStats}
        onClose={() => setShowStatsModal(false)}
        onResetStats={() => {
          resetStats();
          setShowStatsModal(false);
        }}
      />

      <GameModal
        isVisible={showModal}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        onNextLevel={modal.type === "success" ? nextLevelBtn : undefined}
        onClose={() => setShowModal(false)}
      />
    </div>
  );
};
