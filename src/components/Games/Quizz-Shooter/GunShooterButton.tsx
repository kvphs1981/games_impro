import React, { useState, useEffect, useRef } from "react";

interface GunShooterButtonProps {
  onShoot: () => void;
  isVisible: boolean;
  disabled?: boolean;
  shots: number;
  size?: number;
  gameStarted?: boolean;
  gameOver?: boolean;
  showMenu?: boolean;
  isPaused?: boolean;
  questionAnswered?: boolean;
  currentQuestion?: number;
  questionsCompleted?: number;
}

const GunShooterButton: React.FC<GunShooterButtonProps> = ({
  onShoot,
  isVisible,
  disabled = false,
  shots,
  size = 80,
  gameStarted = false,
  gameOver = false,
  showMenu = false,
  isPaused = false,
  questionAnswered = false,
  currentQuestion = 0,
  questionsCompleted = 0,
}) => {
  const [isPressed, setIsPressed] = useState(false);
  const [localShots, setLocalShots] = useState(shots);
  const [showReloadNotification, setShowReloadNotification] = useState(false);
  const [lastReloadTrigger, setLastReloadTrigger] = useState("");

  const prevGameStateRef = useRef({
    gameStarted: false,
    gameOver: false,
    showMenu: false,
    questionAnswered: false,
    shots: 0,
    currentQuestion: 0,
    questionsCompleted: 0,
  });

  useEffect(() => {
    const prevState = prevGameStateRef.current;

    const gameStartingFresh =
      !prevState.gameStarted && gameStarted && !gameOver && !showMenu;
    const gameRestarted =
      (prevState.gameOver || prevState.showMenu) &&
      gameStarted &&
      !gameOver &&
      !showMenu;
    const newQuestionStarted =
      prevState.questionAnswered &&
      !questionAnswered &&
      gameStarted &&
      !gameOver;
    const questionAdvanced =
      currentQuestion > 0 &&
      currentQuestion !== prevState.currentQuestion &&
      gameStarted &&
      !gameOver;
    const gameProvidedMoreShots =
      shots > localShots && gameStarted && !gameOver && !showMenu;
    const shouldHave2Shots =
      gameStarted && !gameOver && !showMenu && !questionAnswered && shots === 2;
    const needsForcedSync = shouldHave2Shots && localShots !== 2;

    let reloadReason = "";
    let shouldReload = false;

    if (gameStartingFresh) {
      reloadReason = "Game Starting Fresh";
      shouldReload = true;
    } else if (gameRestarted) {
      reloadReason = "Game Restarted";
      shouldReload = true;
    } else if (newQuestionStarted) {
      reloadReason = "New Question Started";
      shouldReload = true;
    } else if (questionAdvanced) {
      reloadReason = `Question Advanced to ${currentQuestion}`;
      shouldReload = true;
    } else if (gameProvidedMoreShots) {
      reloadReason = "Game Provided More Shots";
      shouldReload = true;
    } else if (needsForcedSync) {
      reloadReason = "Forced Sync to Game State";
      shouldReload = true;
    }

    if (shouldReload) {
      setLocalShots(shots);
      setLastReloadTrigger(reloadReason);
      setShowReloadNotification(true);

      const notificationTime = reloadReason.includes("Game") ? 3000 : 2500;
      setTimeout(() => setShowReloadNotification(false), notificationTime);
    } else if (shots < localShots) {
      setLocalShots(shots);
    }

    prevGameStateRef.current = {
      gameStarted,
      gameOver,
      showMenu,
      questionAnswered,
      shots,
      currentQuestion,
      questionsCompleted,
    };
  }, [
    shots,
    gameStarted,
    gameOver,
    showMenu,
    isPaused,
    questionAnswered,
    currentQuestion,
    questionsCompleted,
    localShots,
  ]);

  const shouldBeVisible = () => {
    const baseVisibility =
      isVisible && gameStarted && !gameOver && !showMenu && !isPaused;
    return baseVisibility;
  };

  const handleShoot = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const canShoot =
      gameStarted &&
      !gameOver &&
      !showMenu &&
      !isPaused &&
      !disabled &&
      localShots > 0 &&
      !questionAnswered;

    if (!canShoot) return;

    const newShotCount = Math.max(0, localShots - 1);
    setLocalShots(newShotCount);
    onShoot();
  };

  if (!shouldBeVisible()) return null;

  const isDisabled = disabled || localShots <= 0 || questionAnswered;

  return (
    <div
      className="gun-shooter-button"
      style={{
        position: "relative",
        zIndex: 1002,
      }}
    >
      {/* Shot Counter */}
      <div
        style={{
          position: "absolute",
          bottom: `${size + 10}px`,
          right: "0",
          backgroundColor: "rgba(0, 0, 0, 0.95)",
          color: localShots > 0 ? "#00ffff" : "#ff4444",
          border: `2px solid ${
            localShots > 0 ? "rgba(0, 255, 255, 0.7)" : "rgba(255, 68, 68, 0.7)"
          }`,
          borderRadius: "12px",
          padding: "8px 12px",
          fontSize: "12px",
          fontWeight: "bold",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div>{localShots}/2</div>
        <div style={{ fontSize: "8px", opacity: 0.8, marginTop: "2px" }}>
          Q{currentQuestion || 1}
        </div>
      </div>

      {/* Main Shooter Button */}
      <button
        onClick={handleShoot}
        disabled={isDisabled}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: "50%",
          backgroundColor: isDisabled
            ? "rgba(64, 64, 64, 0.6)"
            : "rgba(0, 0, 0, 0.8)",
          color: isDisabled ? "#888888" : "#00ffff",
        }}
      >
        {isDisabled ? (localShots === 0 ? "🔒" : "🔫") : "🔫"}
      </button>
    </div>
  );
};

export default GunShooterButton;
