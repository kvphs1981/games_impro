import { MutableRefObject } from 'react';
import { GameState, Enemy, Question } from '../types/gameTypes';
import { Enemy as EnemyClass, FloatingPoints } from '../classes/gameClasses';
import { calculateUniformSizing, generateNonOverlappingPositions, getGameBoundary, constrainToBoundary } from '../utils/gameUtils';
import { soundManager } from '../utils/soundManager';

// Extended Question type that includes all possible properties
type ExtendedQuestion = Question & {
  correctAnswer?: string;
  correct?: string;
  choices?: string[];
  answers?: string[];
  options?: string[];
};

// Extend the soundManager interface locally to avoid type errors
interface ExtendedSoundManager {
  playSound: (soundName: string, volume?: number) => void;
  stopSound: (soundName: string) => void;
  pauseSound: (soundName: string) => void;
  resumeSound: (soundName: string) => void;
  enableUserInteraction: () => Promise<void>;
}

const extendedSoundManager = soundManager as unknown as ExtendedSoundManager;

export const SHOTS_PER_QUESTION = 2;

/**
 * Initialize questions with AI-generated questions passed from the component
 */
export const initializeQuestionsAsync = async (
  gameStateRef: MutableRefObject<GameState>, 
  aiQuestions: Question[]
): Promise<void> => {
  const gs = gameStateRef.current;
  
  console.log('🎮 Loading AI-generated questions');
  
  if (!aiQuestions || aiQuestions.length === 0) {
    throw new Error('No AI questions provided to initialize');
  }
  
  // Transform AI questions to match game format if needed
  gs.questions = aiQuestions.map(q => {
    const extQ = q as ExtendedQuestion;
    return {
      question: q.question,
      correct: extQ.correctAnswer || extQ.correct || '',
      options: extQ.choices || extQ.answers || [], // Support both field names
      choices: extQ.choices || extQ.answers || [],
      correctAnswer: extQ.correctAnswer || extQ.correct || '',
      answers: extQ.choices || extQ.answers || []
    };
  });
  
  console.log(`✅ Loaded ${gs.questions.length} AI-generated questions`);
};

/**
 * Validate question format for game compatibility
 */
const validateQuestion = (question: Question): boolean => {
  const extQuestion = question as ExtendedQuestion;
  
  if (!question.question || !extQuestion.correctAnswer) {
    console.error('❌ Invalid question format: missing question or correctAnswer', question);
    return false;
  }
  
  const options = extQuestion.choices || extQuestion.answers || extQuestion.options || [];
  if (!options || options.length < 2) {
    console.error('❌ Invalid question format: insufficient options', question);
    return false;
  }
  
  if (!options.includes(extQuestion.correctAnswer)) {
    console.error('❌ Invalid question format: correct answer not in options', question);
    return false;
  }
  
  return true;
};

// FIXED: Enhanced loadNextQuestion with proper shot reloading
export const loadNextQuestion = (gameStateRef: MutableRefObject<GameState>, canvasRef: React.RefObject<HTMLCanvasElement>) => {
  const gs = gameStateRef.current;
  const canvas = canvasRef.current;
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  
  console.log(`🎮 Loading question ${gs.currentQuestionIndex + 1} of ${gs.questions.length}`);
  
  // Check if we have questions loaded
  if (!gs.questions || gs.questions.length === 0) {
    console.error('❌ No questions available to load');
    gs.gameover = true;
    gs.gameStarted = false;
    extendedSoundManager.playSound('gameOver');
    autoFocusPlayAgainButton(gameStateRef);
    return;
  }
  
  // Check if we have completed all questions
  if (gs.currentQuestionIndex >= gs.questions.length) {
    gs.gameWon = true;
    gs.gameover = true;
    gs.gameStarted = false; 
    
    extendedSoundManager.playSound('gameWin');
    
    autoFocusPlayAgainButton(gameStateRef);
    return;
  }
  
  gs.currentQuestion = gs.questions[gs.currentQuestionIndex];
  
  // Validate current question
  if (!validateQuestion(gs.currentQuestion)) {
    console.error('❌ Invalid question detected, skipping...');
    gs.currentQuestionIndex++;
    loadNextQuestion(gameStateRef, canvasRef);
    return;
  }
  
  gs.questionAnswered = false;
  gs.showingResult = false;
  gs.hoverTarget = null;
  
  // CRITICAL FIX: Always reload shots to 2 for each new question
  gs.shots = SHOTS_PER_QUESTION;
  console.log(`🔫 Reloaded gun with ${SHOTS_PER_QUESTION} shots for question ${gs.currentQuestionIndex + 1}`);
  
  const extCurrentQuestion = gs.currentQuestion as ExtendedQuestion;
  console.log('📝 Current question:', gs.currentQuestion.question);
  console.log('✅ Correct answer:', extCurrentQuestion.correctAnswer);
  
  extendedSoundManager.playSound('questionAppear');
  
  gs.enemies = [];
  
  // Get options from various possible field names
  const options = extCurrentQuestion.choices || extCurrentQuestion.answers || extCurrentQuestion.options || [];
  const shuffledOptions = [...options].sort(() => Math.random() - 0.5);
  
  const { radius: uniformRadius, fontSize: uniformFontSize } = calculateUniformSizing(shuffledOptions, ctx, gs);
  
  for (let i = 0; i < shuffledOptions.length && i < 4; i++) {
    const enemy = new EnemyClass(gameStateRef);
    enemy.optionText = shuffledOptions[i];
    enemy.isCorrect = (shuffledOptions[i] === extCurrentQuestion.correctAnswer);
    enemy.r = uniformRadius;
    enemy.baseR = uniformRadius;
    enemy.fontSize = uniformFontSize;
    gs.enemies.push(enemy);
    
    console.log(`🎯 Enemy ${i}: ${enemy.optionText} (${enemy.isCorrect ? 'CORRECT' : 'wrong'})`);
  }
  
  const positions = generateNonOverlappingPositions(gs.enemies, gs);
  for (let i = 0; i < gs.enemies.length; i++) {
    gs.enemies[i].x = positions[i].x;
    gs.enemies[i].y = positions[i].y;
  }
  
  console.log(`✅ Question loaded successfully with ${gs.enemies.length} answer options and ${gs.shots} shots available`);
};

/**
 * Enhanced new game function that uses AI-generated questions
 * FIXED: Now properly calls loadNextQuestion to display the first question with proper shot initialization
 */
export const newGame = async (
  gameStateRef: MutableRefObject<GameState>, 
  canvasRef: React.RefObject<HTMLCanvasElement>,
  aiQuestions?: Question[]
) => {
  const gs = gameStateRef.current;
  
  console.log('🎮 Starting new game with AI-generated questions...');
  
  // Validate that we have questions
  if (!aiQuestions || aiQuestions.length === 0) {
    console.error('❌ No AI questions provided for new game');
    throw new Error('No questions available to start the game');
  }
  
  // Initialize questions from AI
  try {
    await initializeQuestionsAsync(gameStateRef, aiQuestions);
  } catch (error) {
    console.error('❌ Failed to initialize AI questions:', error);
    throw error;
  }
  
  console.log(`✅ Using ${gs.questions.length} AI-generated questions`);
  
  // Reset game state
  gs.score = 0;
  gs.lives = 3;
  gs.currentQuestionIndex = 0;
  gs.enemies = [];
  gs.cannons = [];
  gs.pointsDisplay = [];
  gs.gameover = false;
  gs.gameWon = false;
  gs.hoverTarget = null;
  gs.isPaused = false; // Keep this property but don't use pause functionality
  gs.gameStarted = true;
  gs.showMenu = false; // Hide menu when starting game
  
  // CRITICAL FIX: Initialize shots properly for the first question
  gs.shots = SHOTS_PER_QUESTION;
  console.log(`🔫 Initialized game with ${SHOTS_PER_QUESTION} shots for first question`);
  
  // Clear saved game state (removed pause functionality)
  gs.savedGameState = null;
  gs.hasSavedGame = false;
  
  // Play UI sound
  extendedSoundManager.playSound('uiClick');
  
  // Start background music
  try {
    await extendedSoundManager.enableUserInteraction();
    setTimeout(() => {
      if (gs.gameStarted && !gs.gameover && gs.soundEnabled) {
        extendedSoundManager.playSound('backgroundMusic');
      }
    }, 200);
  } catch (error) {
    console.warn('Sound initialization failed:', error);
    extendedSoundManager.playSound('backgroundMusic');
  }
  
  // CRITICAL FIX: Load the first question (this will also reset shots to 2)
  console.log('🎯 Loading first question...');
  loadNextQuestion(gameStateRef, canvasRef);
};

/**
 * Start a new game with AI-generated questions
 */
export const newGameWithAIQuestions = async (
  gameStateRef: MutableRefObject<GameState>,
  canvasRef: React.RefObject<HTMLCanvasElement>,
  aiQuestions: Question[]
): Promise<void> => {
  console.log('🎮 Starting new game with AI-generated questions...');
  
  if (!aiQuestions || aiQuestions.length === 0) {
    throw new Error('No AI questions provided');
  }
  
  // Call newGame with AI questions
  await newGame(gameStateRef, canvasRef, aiQuestions);
};

// FIXED: Enhanced handleQuestionFail with proper shot reloading for next question
export const handleQuestionFail = (gameStateRef: MutableRefObject<GameState>, canvasRef: React.RefObject<HTMLCanvasElement>) => {
  const gs = gameStateRef.current;
  if (gs.questionAnswered) return;
  
  console.log('❌ Question failed - out of shots');
  
  gs.questionAnswered = true;
  gs.showingResult = true;
  gs.lives--;
  gs.pointsDisplay.push(new FloatingPoints(gs.stage.w / 2, gs.stage.h / 2 + 60, "-1 Life", false));
  extendedSoundManager.playSound('lifeLost');

  setTimeout(() => {
    gs.showingResult = false;
    if (gs.lives > 0) {
      gs.currentQuestionIndex++;
      console.log('➡️ Moving to next question...');
      // CRITICAL: This will reload shots to 2 for the next question
      loadNextQuestion(gameStateRef, canvasRef);
    } else {
      console.log('💀 Game over - no lives left');
      gs.gameover = true;
      gs.gameStarted = false; 
      gs.savedGameState = null; 
      gs.hasSavedGame = false; 
      extendedSoundManager.stopSound('backgroundMusic');
      extendedSoundManager.playSound('gameOver');
      autoFocusPlayAgainButton(gameStateRef);
    }
  }, 2000);
};

// FIXED: Enhanced handleCorrectAnswer with proper shot reloading for next question
export const handleCorrectAnswer = (gameStateRef: MutableRefObject<GameState>, canvasRef: React.RefObject<HTMLCanvasElement>, points: number) => {
  const gs = gameStateRef.current;
  if (gs.questionAnswered) return;
  
  console.log('✅ Correct answer selected!');
  
  gs.questionAnswered = true;
  gs.showingResult = true;
  gs.score += points;
  gs.pointsDisplay.push(new FloatingPoints(gs.stage.w / 2, gs.stage.h / 2 + 60, `+${points}`, true));
  extendedSoundManager.playSound('correctAnswer');

  setTimeout(() => {
    gs.showingResult = false;
    gs.currentQuestionIndex++;
    
    if (gs.currentQuestionIndex < gs.questions.length) {
      console.log('➡️ Moving to next question after correct answer...');
      // CRITICAL: This will reload shots to 2 for the next question
      loadNextQuestion(gameStateRef, canvasRef);
    } else {
      console.log('🎉 All questions completed - Game Won!');
      gs.gameWon = true;
      gs.gameover = true;
      gs.gameStarted = false; 
      gs.savedGameState = null; 
      gs.hasSavedGame = false; 
      extendedSoundManager.stopSound('backgroundMusic');
      extendedSoundManager.playSound('gameWin');
      autoFocusPlayAgainButton(gameStateRef);
    }
  }, 2000);
};

export const autoFocusPlayAgainButton = (gameStateRef: MutableRefObject<GameState>) => {
  const gs = gameStateRef.current;
  const buttonWidth = gs.isMobile ? 160 * gs.scaleFactor : gs.isTablet ? 190 * gs.scaleFactor : 220;
  const buttonHeight = gs.isMobile ? 35 * gs.scaleFactor : gs.isTablet ? 42 * gs.scaleFactor : 50;
  
  const buttonX = gs.stage.w / 2; 
  const buttonY = gs.stage.h * 0.65; 
  
  // DON'T set the pointer position - let it follow the mouse
  // Keep cannons in their original bottom corner positions (like during gameplay)
  gs.arm.x = gs.stage.w;  // Right bottom corner
  gs.arm.y = gs.stage.h;  // Right bottom corner
  gs.arm2.x = 0;          // Left bottom corner  
  gs.arm2.y = gs.stage.h; // Left bottom corner
};

export const checkHover = (gameStateRef: MutableRefObject<GameState>): Enemy | null => {
  const gs = gameStateRef.current;
  if (gs.gameover || gs.questionAnswered) return null;
  
  let hoveredEnemy: Enemy | null = null;
  
  for (let i = 0; i < gs.enemies.length; i++) {
    const en = gs.enemies[i];
    if (!en.des) {
      const dx = gs.pointer.x - en.x;
      const dy = gs.pointer.y - en.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < en.r) {
        hoveredEnemy = en;
        break;
      }
    }
  }
  if (hoveredEnemy && !gs.hoverTarget) {
    extendedSoundManager.playSound('hoverSound', 0.3);
  }
  
  return hoveredEnemy;
};

export const initializeGame = (gameStateRef: MutableRefObject<GameState>, aiQuestions?: Question[]): void => {
  const gs = gameStateRef.current;
  console.log('🎮 Initializing game state...');
  gs.gameStarted = false;
  gs.showMenu = true;
  gs.isPaused = false; // Keep this property but don't use pause functionality
  gs.savedGameState = null;
  gs.hasSavedGame = false;
  gs.gameover = false;
  gs.gameWon = false;
  
  // Initialize shots for when game starts
  gs.shots = SHOTS_PER_QUESTION;
  
  // Use provided AI questions or initialize empty array
  if (aiQuestions && aiQuestions.length > 0) {
    // Transform AI questions to match game format
    gs.questions = aiQuestions.map(q => {
      const extQ = q as ExtendedQuestion;
      return {
        question: q.question,
        correct: extQ.correctAnswer || extQ.correct || '',
        options: extQ.choices || extQ.answers || [],
        choices: extQ.choices || extQ.answers || [],
        correctAnswer: extQ.correctAnswer || extQ.correct || '',
        answers: extQ.choices || extQ.answers || []
      };
    });
    console.log(`✅ Game state initialized with ${gs.questions.length} AI-generated questions`);
  } else {
    gs.questions = [];
    console.log('⚠️ Game state initialized without questions - waiting for AI questions');
  }
};

/**
 * Update game questions after initialization (for dynamic loading)
 */
export const updateGameQuestions = (gameStateRef: MutableRefObject<GameState>, aiQuestions: Question[]): void => {
  const gs = gameStateRef.current;
  
  if (!aiQuestions || aiQuestions.length === 0) {
    console.error('❌ No AI questions provided for update');
    return;
  }
  
  // Transform AI questions to match game format
  gs.questions = aiQuestions.map(q => {
    const extQ = q as ExtendedQuestion;
    return {
      question: q.question,
      correct: extQ.correctAnswer || extQ.correct || '',
      options: extQ.choices || extQ.answers || [],
      choices: extQ.choices || extQ.answers || [],
      correctAnswer: extQ.correctAnswer || extQ.correct || '',
      answers: extQ.choices || extQ.answers || []
    };
  });
  
  console.log(`✅ Updated game with ${gs.questions.length} AI-generated questions`);
};

/**
 * Check if game has valid questions loaded
 */
export const hasValidQuestions = (gameStateRef: MutableRefObject<GameState>): boolean => {
  const gs = gameStateRef.current;
  return gs.questions && gs.questions.length > 0;
};

/**
 * Get questions count
 */
export const getQuestionsCount = (gameStateRef: MutableRefObject<GameState>): number => {
  const gs = gameStateRef.current;
  return gs.questions ? gs.questions.length : 0;
};

export const startBackgroundMusic = (gameStateRef: MutableRefObject<GameState>) => {
  const gs = gameStateRef.current;
  
  if (gs.gameStarted && !gs.gameover && gs.soundEnabled) {
    extendedSoundManager.playSound('backgroundMusic');
  }
};

// Helper function to handle game over - stops background music
export const handleGameOver = (gameStateRef: MutableRefObject<GameState>) => {
  const gs = gameStateRef.current;
  
  if (gs.gameover) {
    extendedSoundManager.stopSound('backgroundMusic');
    
    if (gs.gameWon) {
      extendedSoundManager.playSound('gameWin');
    } else {
      extendedSoundManager.playSound('gameOver');
    }
  }
};

export const ensureBackgroundMusicPlaying = (gameStateRef: MutableRefObject<GameState>) => {
  const gs = gameStateRef.current;
  
  if (gs.gameStarted && !gs.gameover && !gs.showMenu && gs.soundEnabled) {
    extendedSoundManager.playSound('backgroundMusic');
  }
};

export const handleCollisionAvoidance = (gameStateRef: MutableRefObject<GameState>) => {
  const gs = gameStateRef.current;
  
  const boundary = getGameBoundary(gs);
  
  for (let i = 0; i < gs.enemies.length; i++) {
    const enemy = gs.enemies[i];
    
    if (enemy.des) continue;
    
    // Update enemy position
    enemy.x += enemy.vx;
    enemy.y += enemy.vy;
    
    // Boundary collision detection and response for enemies
    if (enemy.x - enemy.r <= boundary.left) {
      enemy.x = boundary.left + enemy.r;
      enemy.vx = Math.abs(enemy.vx);
    } else if (enemy.x + enemy.r >= boundary.right) {
      enemy.x = boundary.right - enemy.r;
      enemy.vx = -Math.abs(enemy.vx);
    }
    
    if (enemy.y - enemy.r <= boundary.top) {
      enemy.y = boundary.top + enemy.r;
      enemy.vy = Math.abs(enemy.vy);
    } else if (enemy.y + enemy.r >= boundary.bottom) {
      enemy.y = boundary.bottom - enemy.r;
      enemy.vy = -Math.abs(enemy.vy);
    }
    
    // Handle collision avoidance between enemies
    for (let j = i + 1; j < gs.enemies.length; j++) {
      const en2 = gs.enemies[j];
      
      if (en2.des) continue;

      const dx = en2.x - enemy.x;
      const dy = en2.y - enemy.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const minDistance = enemy.r + en2.r;

      if (distance < minDistance) {
        const overlap = minDistance - distance;
        const angle = Math.atan2(dy, dx);

        const adjustX = Math.cos(angle) * overlap * 0.5;
        const adjustY = Math.sin(angle) * overlap * 0.5;

        enemy.x -= adjustX;
        enemy.y -= adjustY;
        en2.x += adjustX;
        en2.y += adjustY;

        // Ensure enemies stay within boundaries after collision adjustment
        const constrainedPos1 = constrainToBoundary(enemy.x, enemy.y, gs);
        const constrainedPos2 = constrainToBoundary(en2.x, en2.y, gs);
        
        enemy.x = constrainedPos1.x;
        enemy.y = constrainedPos1.y;
        en2.x = constrainedPos2.x;
        en2.y = constrainedPos2.y;

        const nx = dx / distance;
        const ny = dy / distance;

        const k = -2 * ((enemy.vx * nx + enemy.vy * ny) - (en2.vx * nx + en2.vy * ny));
        const impulseX = k * nx;
        const impulseY = k * ny;

        enemy.vx += impulseX * 0.5;
        enemy.vy += impulseY * 0.5;
        en2.vx -= impulseX * 0.5;
        en2.vy -= impulseY * 0.5;

        enemy.vx += (Math.random() - 0.5) * 0.1;
        enemy.vy += (Math.random() - 0.5) * 0.1;
        en2.vx += (Math.random() - 0.5) * 0.1;
        en2.vy += (Math.random() - 0.5) * 0.1;

        const speed1 = Math.sqrt(enemy.vx * enemy.vx + enemy.vy * enemy.vy);
        const speed2 = Math.sqrt(en2.vx * en2.vx + en2.vy * en2.vy);

        if (speed1 > enemy.speed) {
          enemy.vx = (enemy.vx / speed1) * enemy.speed;
          enemy.vy = (enemy.vy / speed1) * enemy.speed;
        }
        if (speed2 > en2.speed) {
          en2.vx = (en2.vx / speed2) * en2.speed;
          en2.vy = (en2.vy / speed2) * en2.speed;
        }
      }
    }
  }
};