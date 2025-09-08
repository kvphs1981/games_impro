import { MutableRefObject } from "react";
import { GameState, Enemy, Position } from "../types/gameTypes";
import { Cannon, FloatingPoints } from "../classes/gameClasses";
import {
  checkHover,
  handleCollisionAvoidance,
  handleQuestionFail,
  loadNextQuestion,
} from "../logic/gameLogic";
import { soundManager } from "../utils/soundManager";
import {
  renderStars,
  renderQuestion,
  renderEnemies,
  renderFloatingPoints,
  renderHUD,
  renderGameOver,
  renderCannons,
  renderArms,
  renderCrosshair,
  renderFooter,
} from "../renderers/gameRenderer";

// ENHANCED: Simplified menu rendering without pause/continue/restart logic
const renderMenu = (ctx: CanvasRenderingContext2D, gs: GameState): void => {
  ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
  ctx.fillRect(0, 0, gs.stage.w, gs.stage.h);

  const centerX = gs.stage.w / 2;
  // ENHANCED MENU SIZES: Increased all font sizes for mobile/tablet
  const titleSize = gs.isMobile
    ? 42 * gs.scaleFactor
    : gs.isTablet
    ? 48 * gs.scaleFactor
    : 48;
  const fontSize = gs.isMobile
    ? 18 * gs.scaleFactor
    : gs.isTablet
    ? 20 * gs.scaleFactor
    : 20;

  // Game title
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold ${titleSize}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Quiz Shooter", centerX, gs.stage.h * 0.25);
  ctx.font = `${fontSize * 0.8}px Arial`;
  ctx.fillStyle = "#cccccc";
  ctx.fillText(
    "Aim and shoot the correct answers!",
    centerX,
    gs.stage.h * 0.25 + titleSize * 0.8
  );

  // Main menu instructions
  ctx.font = `${fontSize * 0.7}px Arial`;
  ctx.fillStyle = "#999999";
  ctx.textAlign = "center";

  const instructionY = gs.stage.h * 0.8;
  const lineHeight = fontSize * 0.9;

  if (gs.isMobile) {
    ctx.fillText("Tap to aim and shoot", centerX, instructionY);
  } else {
    ctx.fillText("Move mouse to aim, click to shoot", centerX, instructionY);
  }
};

export const updateArmPositions = (
  gameStateRef: MutableRefObject<GameState>
) => {
  const gs = gameStateRef.current;

  if (gs.showMenu || gs.gameover) return;

  if (gs.hoverTarget && !gs.gameover) {
    gs.arm.x = Math.floor(Math.random() * 50) - 25 + gs.stage.w;
    gs.arm.y = Math.floor(Math.random() * 50) - 25 + gs.stage.h;
    gs.arm2.x = Math.floor(Math.random() * 30) - 15;
    gs.arm2.y = Math.floor(Math.random() * 30) - 15 + gs.stage.h;
  } else {
    gs.arm.x = gs.stage.w;
    gs.arm.y = gs.stage.h;
    gs.arm2.x = 0;
    gs.arm2.y = gs.stage.h;
  }
};

export const handleBulletCollisions = (
  gameStateRef: MutableRefObject<GameState>,
  canvasRef: React.RefObject<HTMLCanvasElement>
) => {
  const gs = gameStateRef.current;

  for (let i = gs.cannons.length - 1; i >= 0; i--) {
    const can = gs.cannons[i];
    can.x += (can.tx - can.x) / 5;
    can.y += (can.ty - can.y) / 5;
    can.r += (0 - can.r) / 5;

    let bulletVanished = Math.abs(can.tx - can.x) < 1;

    if (can.r < 2 && !gs.gameover && !gs.questionAnswered) {
      let hitSomething = false;
      for (let a = 0; a < gs.enemies.length; a++) {
        const en = gs.enemies[a];
        const dx = can.x - en.x;
        const dy = can.y - en.y;
        const dis = dx * dx + dy * dy;
        if (dis < en.r * en.r && !en.des) {
          hitSomething = true;
          en.des = true;
          if (en.isCorrect) {
            gs.questionAnswered = true;
            gs.score += 10;
            gs.pointsDisplay.push(new FloatingPoints(en.x, en.y, "+10", true));

            // Play correct hit sound
            soundManager.playSound("correctHit");

            setTimeout(() => {
              gs.currentQuestionIndex++;
              loadNextQuestion(gameStateRef, canvasRef);
            }, 1500);
          } else {
            // Play wrong hit sound
            soundManager.playSound("wrongHit");

            if (gs.shots <= 0) {
              handleQuestionFail(gameStateRef, canvasRef);
            }
          }
          bulletVanished = true;
          break;
        }
      }
    }

    if (bulletVanished) {
      gs.cannons.splice(i, 1);
      if (!gs.questionAnswered && gs.shots <= 0 && gs.cannons.length === 0) {
        handleQuestionFail(gameStateRef, canvasRef);
      }
    }
  }
};

export const engineStep = (
  gameStateRef: MutableRefObject<GameState>,
  canvasRef: React.RefObject<HTMLCanvasElement>
) => {
  const canvas = canvasRef.current;
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const gs = gameStateRef.current;

  ctx.clearRect(0, 0, gs.stage.w, gs.stage.h);
  renderStars(ctx, gameStateRef);

  if (gs.showMenu) {
    renderMenu(ctx, gs);
    return;
  }

  if (!gs.gameover) {
    gs.hoverTarget = checkHover(gameStateRef);
    handleCollisionAvoidance(gameStateRef);

    renderQuestion(ctx, gs);
    renderEnemies(ctx, gs);
    renderFloatingPoints(ctx, gs);
    renderHUD(ctx, gs);

    if (gs.lives <= 0) gs.gameover = true;
  } else {
    // Game is over - render game over screen
    renderGameOver(ctx, gs);
    // Don't call updateArmPositions here - arms should stay fixed
  }

  handleBulletCollisions(gameStateRef, canvasRef);
  renderCannons(ctx, gs);

  // Only update arm positions if game is not over
  if (!gs.gameover) {
    updateArmPositions(gameStateRef);
  }

  renderArms(ctx, gs);
  renderCrosshair(ctx, gs);
  renderFooter(ctx, gs);
};

/**
 * Handle collision between cannons and enemies
 * This should be called from your main game loop
 */
export const handleCannonCollisions = (
  gameStateRef: React.MutableRefObject<GameState>,
  canvasRef: React.RefObject<HTMLCanvasElement>
) => {
  const gs = gameStateRef.current;

  if (gs.questionAnswered || gs.gameover) return;

  // Check collisions between cannons and enemies
  for (let i = gs.cannons.length - 1; i >= 0; i--) {
    const cannon = gs.cannons[i];

    for (let j = 0; j < gs.enemies.length; j++) {
      const enemy = gs.enemies[j];

      if (enemy.des) continue; // Skip destroyed enemies

      const dx = cannon.x - enemy.x;
      const dy = cannon.y - enemy.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < enemy.r) {
        // Remove the cannon
        gs.cannons.splice(i, 1);

        // Mark enemy as destroyed
        enemy.des = true;

        // Handle correct/incorrect answer
        if (enemy.isCorrect) {
          // Calculate points based on remaining shots (bonus for efficiency)
          const basePoints = 100;
          const shotBonus = gs.shots * 25; // 25 points per remaining shot
          const totalPoints = basePoints + shotBonus;

          // Play correct sound - FIXED: Using 'correctHit' instead of 'correctAnswer'
          soundManager.playSound("correctHit");

          // Show floating points
          gs.pointsDisplay.push(
            new FloatingPoints(enemy.x, enemy.y - 30, `+${totalPoints}`, true)
          );

          // Add score
          gs.score += totalPoints;

          // Mark question as answered
          gs.questionAnswered = true;
          gs.showingResult = true;

          // Move to next question after delay
          setTimeout(() => {
            gs.showingResult = false;
            gs.currentQuestionIndex++;

            if (gs.currentQuestionIndex < gs.questions.length) {
              loadNextQuestion(gameStateRef, canvasRef);
            } else {
              gs.gameWon = true;
              gs.gameover = true;
              gs.gameStarted = false;
              gs.savedGameState = null;
              gs.hasSavedGame = false;
              soundManager.stopSound("backgroundMusic");
              soundManager.playSound("gameWin");
            }
          }, 2000);
        } else {
          // Play wrong sound - FIXED: Using 'wrongHit' instead of 'wrongAnswer'
          soundManager.playSound("wrongHit");

          // Show negative points
          gs.pointsDisplay.push(
            new FloatingPoints(enemy.x, enemy.y - 30, "WRONG!", false)
          );

          // Continue game - player can try again with remaining shots
          // Don't mark question as answered yet, let them use remaining shots
        }

        break; // Exit enemy loop since cannon hit something
      }
    }
  }
};

/**
 * Check if player has run out of shots for current question
 * This should be called from your main game loop
 */
export const checkShotDepletion = (
  gameStateRef: React.MutableRefObject<GameState>,
  canvasRef: React.RefObject<HTMLCanvasElement>
) => {
  const gs = gameStateRef.current;

  if (gs.questionAnswered || gs.gameover) return;

  // Check if player is out of shots and there are no cannons in flight
  if (gs.shots <= 0 && gs.cannons.length === 0) {
    handleQuestionFail(gameStateRef, canvasRef);
  }
};

/**
 * Enhanced game step function that should be called from your main game loop
 * Add these checks to your existing engineStep function
 */
export const addToEngineStep = (
  gameStateRef: React.MutableRefObject<GameState>,
  canvasRef: React.RefObject<HTMLCanvasElement>
) => {
  // Add these function calls to your existing engineStep function:

  // 1. Handle cannon-enemy collisions
  handleCannonCollisions(gameStateRef, canvasRef);

  // 2. Check if player has run out of shots
  checkShotDepletion(gameStateRef, canvasRef);

  // Note: Make sure to call these AFTER your existing collision detection
  // and BEFORE your rendering code
};
