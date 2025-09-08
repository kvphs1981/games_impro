import { useCallback, MutableRefObject, useRef } from "react";
import { GameState } from "../types/gameTypes";
import { Cannon } from "../classes/gameClasses";
import { newGame, hasValidQuestions } from "../logic/gameLogic";
import { soundManager } from "../utils/soundManager";
import {
  constrainToBoundary,
  calculateCanvasResize,
} from "../utils/Orientation";

// Helper: keep pointer within stage boundaries
const constrainPointerToBoundary = (x: number, y: number, gs: GameState) =>
  constrainToBoundary(x, y, gs);

// Helper: should we use on-screen mobile controls?
const shouldUseMobileControls = (gs: GameState) =>
  (gs.isMobile || gs.isTablet) &&
  gs.gameStarted &&
  !gs.showMenu &&
  !gs.gameover;

export const useEventHandlers = (
  gameStateRef: MutableRefObject<GameState>,
  canvasRef: React.RefObject<HTMLCanvasElement>,
  showQuestionUICallback?: () => void, // Made optional since we removed AI generation
  onRequestNewGame?: () => Promise<void> // NEW: Callback to request new game from component
) => {
  // FIXED: Shot timing control to prevent double shots
  const lastShotTimeRef = useRef<number>(0);
  const lastTouchTimeRef = useRef<number>(0);
  const shotCooldownMs = 300; // Minimum time between shots
  const touchToClickDelay = 500; // Time to ignore synthetic clicks after touch

  /** Handle menu clicks (canvas-rendered menu) - Removed pause/continue/restart logic **/
  const handleMenuClick = useCallback(
    (x: number, y: number): boolean => {
      const gs = gameStateRef.current;
      if (!gs.showMenu) return false;

      // No menu buttons to click anymore, just return false
      return false;
    },
    [gameStateRef, canvasRef]
  );

  /** FIXED: Safe game restart function that uses component's question management **/
  const handleGameRestart = useCallback(async () => {
    const gs = gameStateRef.current;

    // Check if we have questions available in game state
    if (hasValidQuestions(gameStateRef)) {
      try {
        // Use questions that are already loaded in game state
        await newGame(gameStateRef, canvasRef, gs.questions);
      } catch (error) {
        console.error(
          "❌ Failed to restart game with existing questions:",
          error
        );
        // Fallback to component's new game handler
        if (onRequestNewGame) {
          await onRequestNewGame();
        }
      }
    } else {
      // No questions available, request component to handle new game
      if (onRequestNewGame) {
        await onRequestNewGame();
      } else {
        console.error(
          "❌ No questions available and no callback to request new game"
        );
      }
    }
  }, [gameStateRef, canvasRef, onRequestNewGame]);

  // FIXED: Enhanced shooting logic with proper cooldown and duplicate prevention
  const performShot = useCallback(
    (clientX: number, clientY: number, isTouch: boolean = false): boolean => {
      const gs = gameStateRef.current;
      const canvas = canvasRef.current;
      if (!canvas) return false;

      const now = Date.now();

      // FIXED: Prevent double shots with cooldown
      if (now - lastShotTimeRef.current < shotCooldownMs) {
        return false;
      }

      // FIXED: For touch events, mark the time to prevent synthetic clicks
      if (isTouch) {
        lastTouchTimeRef.current = now;
      }

      // Calculate canvas coordinates
      const rect = canvas.getBoundingClientRect();
      const rawX = (clientX - rect.left) * gs.scale;
      const rawY = (clientY - rect.top) * gs.scale;

      // Check if we can shoot - removed isPaused check
      const canShoot =
        gs.gameStarted &&
        !gs.showMenu &&
        !gs.gameover &&
        !gs.questionAnswered &&
        gs.shots > 0;

      // FIXED: Update shot timestamp BEFORE decrementing to prevent race conditions
      lastShotTimeRef.current = now;

      // Update pointer position if not using mobile controls
      if (!shouldUseMobileControls(gs)) {
        const constrainedPos = constrainPointerToBoundary(rawX, rawY, gs);
        gs.pointer.x = constrainedPos.x;
        gs.pointer.y = constrainedPos.y;
      }

      // Always update mouse position for game mechanics
      gs.mxpos = rawX;
      gs.mypos = rawY;

      // FIXED: Decrement shots ONCE per successful shot
      gs.shots--;
      gs.fireTimer = 0;

      // Play sound and create cannons
      soundManager.playSound("shoot");

      const cannon1_startX = gs.pointer.x + (gs.stage.w - gs.pointer.x) / 2.5;
      const cannon1_startY = gs.pointer.y + (gs.stage.h - gs.pointer.y) / 2.5;
      const cannon2_startX = gs.pointer.x - gs.pointer.x / 2.5;
      const cannon2_startY = gs.pointer.y + (gs.stage.h - gs.pointer.y) / 2.5;

      gs.cannons.push(
        new Cannon(cannon1_startX, cannon1_startY, gs.pointer.x, gs.pointer.y)
      );
      gs.cannons.push(
        new Cannon(cannon2_startX, cannon2_startY, gs.pointer.x, gs.pointer.y)
      );

      return true;
    },
    [gameStateRef, canvasRef]
  );

  // FIXED: Mouse start handler with synthetic click prevention
  const mousestart = useCallback(
    (e: MouseEvent) => {
      const gs = gameStateRef.current;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const now = Date.now();

      // FIXED: Ignore synthetic mouse events that come after touch events
      if (now - lastTouchTimeRef.current < touchToClickDelay) {
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const rawX = (e.clientX - rect.left) * gs.scale;
      const rawY = (e.clientY - rect.top) * gs.scale;

      // Always update mouse position for UI interactions
      gs.mxpos = rawX;
      gs.mypos = rawY;

      // === Menu click - removed menu logic ===
      if (gs.showMenu) {
        return;
      }

      // === FIXED: Game over click ("Play Again") ===
      if (gs.gameover) {
        const buttonWidth = gs.isMobile
          ? 160 * gs.scaleFactor
          : gs.isTablet
          ? 190 * gs.scaleFactor
          : 220;
        const buttonHeight = gs.isMobile
          ? 35 * gs.scaleFactor
          : gs.isTablet
          ? 42 * gs.scaleFactor
          : 50;

        if (
          rawX > (gs.stage.w - buttonWidth) / 2 &&
          rawY > gs.stage.h * 0.65 - buttonHeight / 2 &&
          rawX < (gs.stage.w - buttonWidth) / 2 + buttonWidth &&
          rawY < gs.stage.h * 0.65 - buttonHeight / 2 + buttonHeight
        ) {
          // FIXED: Use the safe restart function instead of calling newGame directly
          handleGameRestart().catch((error) => {
            console.error("❌ Failed to restart game from mouse click:", error);
          });
        }
        return;
      }

      // FIXED: Shooting logic for desktop/non-mobile
      if (!shouldUseMobileControls(gs)) {
        // Update pointer for aiming
        const constrainedPos = constrainPointerToBoundary(rawX, rawY, gs);
        gs.pointer.x = constrainedPos.x;
        gs.pointer.y = constrainedPos.y;

        // Attempt to shoot
        performShot(e.clientX, e.clientY, false);
      }
    },
    [gameStateRef, canvasRef, handleMenuClick, performShot, handleGameRestart]
  );

  /** MOUSE MOVE **/
  const mousemove = useCallback(
    (e: MouseEvent) => {
      const gs = gameStateRef.current;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const rawX = (e.clientX - rect.left) * gs.scale;
      const rawY = (e.clientY - rect.top) * gs.scale;

      gs.mxpos = rawX;
      gs.mypos = rawY;

      // Always update pointer position, but apply boundary constraint only during active gameplay
      if (!gs.showMenu && !gs.gameover) {
        // During active gameplay - for mobile, let mobile controls handle precise aiming
        if (!shouldUseMobileControls(gs)) {
          // Desktop/tablet - constrain pointer to game boundaries
          const constrainedPos = constrainPointerToBoundary(rawX, rawY, gs);
          gs.pointer.x = constrainedPos.x;
          gs.pointer.y = constrainedPos.y;
        }
      } else {
        // During game over or menu - allow free pointer movement
        gs.pointer.x = rawX;
        gs.pointer.y = rawY;
      }
    },
    [gameStateRef, canvasRef]
  );

  /** FIXED: Touch start with proper event handling **/
  const touchstart = useCallback(
    (e: TouchEvent) => {
      const gs = gameStateRef.current;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const now = Date.now();
      lastTouchTimeRef.current = now; // Mark touch time to prevent synthetic clicks

      const touch = e.touches[0];
      if (!touch) return;

      const rect = canvas.getBoundingClientRect();
      const rawX = (touch.clientX - rect.left) * gs.scale;
      const rawY = (touch.clientY - rect.top) * gs.scale;

      // Always update mouse position for UI interactions
      gs.mxpos = rawX;
      gs.mypos = rawY;

      // === Menu, or game over interactions - removed pause ===
      if (gs.showMenu || gs.gameover) {
        if (gs.showMenu) {
          // No menu buttons to handle anymore
          return;
        }

        if (gs.gameover) {
          const buttonWidth = gs.isMobile
            ? 160 * gs.scaleFactor
            : gs.isTablet
            ? 190 * gs.scaleFactor
            : 220;
          const buttonHeight = gs.isMobile
            ? 35 * gs.scaleFactor
            : gs.isTablet
            ? 42 * gs.scaleFactor
            : 50;

          if (
            rawX > (gs.stage.w - buttonWidth) / 2 &&
            rawY > gs.stage.h * 0.65 - buttonHeight / 2 &&
            rawX < (gs.stage.w - buttonWidth) / 2 + buttonWidth &&
            rawY < gs.stage.h * 0.65 - buttonHeight / 2 + buttonHeight
          ) {
            // FIXED: Use the safe restart function instead of calling newGame directly
            handleGameRestart().catch((error) => {
              console.error("❌ Failed to restart game from touch:", error);
            });
          }
        }
        return;
      }

      // FIXED: Active gameplay touch handling
      if (gs.gameStarted && !gs.showMenu && !gs.gameover) {
        // For mobile with controls, allow touch shooting but don't move pointer automatically
        if (shouldUseMobileControls(gs)) {
          // Let mobile joystick handle pointer positioning, just allow shooting
          performShot(touch.clientX, touch.clientY, true);
        } else {
          // Update pointer position and shoot
          const constrainedPos = constrainPointerToBoundary(rawX, rawY, gs);
          gs.pointer.x = constrainedPos.x;
          gs.pointer.y = constrainedPos.y;

          performShot(touch.clientX, touch.clientY, true);
        }
      }
    },
    [gameStateRef, canvasRef, handleMenuClick, performShot, handleGameRestart]
  );

  /** TOUCH MOVE → simulate mouse move **/
  const touchmove = useCallback(
    (e: TouchEvent) => {
      const gs = gameStateRef.current;

      const touch = e.touches[0];
      if (!touch) return;

      // Update mouse position but don't interfere with mobile controls during gameplay
      if (gs.showMenu || gs.gameover || !shouldUseMobileControls(gs)) {
        const mouseEvent = new MouseEvent("mousemove", {
          clientX: touch.clientX,
          clientY: touch.clientY,
          bubbles: true,
        });
        mousemove({ ...mouseEvent } as MouseEvent);
      }
    },
    [mousemove, gameStateRef]
  );

  const touchend = useCallback((e: TouchEvent) => {
    // Let touch events complete naturally
  }, []);

  /** KEYBOARD SHORTCUTS - Removed pause functionality **/
  const keydown = useCallback(
    (e: KeyboardEvent) => {
      // Remove all pause/resume keyboard shortcuts
      // Keep only essential game controls if any
    },
    [gameStateRef]
  );

  /** WINDOW RESIZE **/
  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    const gs = gameStateRef.current;
    if (!canvas) return;
    calculateCanvasResize(gs, canvas);
  }, [gameStateRef, canvasRef]);

  return {
    handleMenuClick,
    handleGameRestart, // NEW: Export the restart function
    mousestart,
    mousemove,
    touchstart,
    touchmove,
    touchend,
    keydown,
    resize,
  };
};
