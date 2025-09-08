import { useCallback, useEffect, useRef } from "react";
import { GameState, Question } from "../types/gameTypes";

import { soundManager } from "../utils/soundManager";

export const useGameHandlers = (
  gameStateRef: React.MutableRefObject<GameState>,
  canvasRef: React.RefObject<HTMLCanvasElement>,
  isClient: boolean,
  showQuestionUI: boolean,
  setShowQuestionUI: React.Dispatch<React.SetStateAction<boolean>>,
  setShowPauseButton: React.Dispatch<React.SetStateAction<boolean>>,
  toggleMute: () => boolean,
  setIsMuted: React.Dispatch<React.SetStateAction<boolean>>,
  mousestart: (e: MouseEvent) => void,
  keydown: (e: KeyboardEvent) => void
) => {
  // FIXED: Timing refs for preventing double interactions
  const lastTouchTimeRef = useRef<number>(0);
  const touchToClickDelay = 500; // ms to ignore clicks after touch

  /** Toggle question selection UI **/
  const handleQuestionUIToggle = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();

      // FIXED: Mark touch time to prevent synthetic clicks
      if ("touches" in e) {
        lastTouchTimeRef.current = Date.now();
      }

      setShowQuestionUI(!showQuestionUI);
    },
    [showQuestionUI, setShowQuestionUI]
  );

  /** Pause button **/
  const handlePauseClick = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      const gs = gameStateRef.current;
      e.preventDefault();
      e.stopPropagation();

      // FIXED: Mark touch time and ignore if recent touch for synthetic clicks
      if ("touches" in e) {
        lastTouchTimeRef.current = Date.now();
      } else if ("clientX" in e) {
        // Mouse click - check if it's synthetic
        if (Date.now() - lastTouchTimeRef.current < touchToClickDelay) {
          return;
        }
      }

      if (gs.gameStarted && !gs.gameover && !gs.showMenu) {
        gs.savedGameState = {
          score: gs.score,
          lives: gs.lives,
          currentQuestionIndex: gs.currentQuestionIndex,
          shots: gs.shots,
          questionAnswered: gs.questionAnswered,
          showingResult: gs.showingResult,
          enemies: [...gs.enemies],
          cannons: [...gs.cannons],
          pointsDisplay: [...gs.pointsDisplay],
          currentQuestion: gs.currentQuestion,
          hoverTarget: gs.hoverTarget,
        };
        gs.hasSavedGame = true;
        gs.isPaused = true;
        gs.showMenu = true;
        soundManager.pauseSound("backgroundMusic");
        setShowPauseButton(false);
      }
    },
    [gameStateRef, setShowPauseButton]
  );

  /** Mute **/
  const handleMuteToggle = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();

      // FIXED: Mark touch time to prevent synthetic clicks
      if ("touches" in e) {
        lastTouchTimeRef.current = Date.now();
      } else if ("clientX" in e) {
        // Mouse click - check if it's synthetic
        if (Date.now() - lastTouchTimeRef.current < touchToClickDelay) {
          return;
        }
      }

      const m = toggleMute();
      setIsMuted(m);
      gameStateRef.current.soundEnabled = !m;
    },
    [toggleMute, setIsMuted, gameStateRef]
  );

  // REMOVED: Menu click handler is now in useEventHandlers

  // REMOVED: Canvas click event listener effect - now handled by useEventHandlers

  // Enhanced keyboard handling for pause/resume functionality
  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => {
      if (!isClient) return;

      const gs = gameStateRef.current;

      if (event.key === "Escape" || event.key === " ") {
        event.preventDefault();

        if (gs.gameStarted && !gs.gameover) {
          if (gs.showMenu) {
            gs.showMenu = false;
            gs.isPaused = false;
            setShowPauseButton(true);
            soundManager.resumeSound("backgroundMusic");
          } else if (gs.isPaused) {
            gs.isPaused = false;
            setShowPauseButton(true);
            soundManager.resumeSound("backgroundMusic");
          } else {
            const saveState = {
              score: gs.score,
              lives: gs.lives,
              currentQuestionIndex: gs.currentQuestionIndex,
              shots: gs.shots,
              questionAnswered: gs.questionAnswered,
              showingResult: gs.showingResult,
              enemies: [...gs.enemies],
              cannons: [...gs.cannons],
              pointsDisplay: [...gs.pointsDisplay],
              currentQuestion: gs.currentQuestion,
              hoverTarget: gs.hoverTarget,
            };

            gs.savedGameState = saveState;
            gs.hasSavedGame = true;
            gs.isPaused = true;
            setShowPauseButton(false);
            soundManager.pauseSound("backgroundMusic");
          }
        }
      }

      // Call the original keydown handler for other keys
      keydown(event);
    },
    [isClient, gameStateRef, setShowPauseButton, keydown]
  );

  return {
    handleQuestionUIToggle,
    handlePauseClick,
    //handleNewGameWithOptions,
    handleMuteToggle,
    handleKeyPress,
  };
};
