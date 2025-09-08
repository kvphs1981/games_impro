"use client";

import React, { useState, useEffect, useRef } from "react";
import { useHardcodedWordGame, QnA } from "./hooks/useHardcodedWordGame";
import { generateGrid } from "./utilis/generateGrid";
import { useSounds } from "./hooks/useSounds";
import styles from "./WordGridGame.module.css";

// MCQ interface for wrong answer tracking
export interface MCQ {
  question: string;
  choices: string[];
  correctAnswer: string;
}

// Props interface for the component
interface WordGridGameProps {
  questions: QnA[];
  onGameReset: () => void;
  onGameStart?: () => void;
  onGameEnd?: (wrongAnswers?: MCQ[]) => void;
  onWrongAnswer?: (question: QnA) => void;
  video?: any;
}

type Cell = [number, number];

// TIMER CONFIGURATION - You can easily change this value
const TIMER_DURATION = 60; // Change this to 30 for 30 seconds, or any other value

// Interpolates all cells along a horizontal/vertical/diagonal straight line
function getCellsInLine(start: Cell, end: Cell): Cell[] {
  const [startRow, startCol] = start;
  const [endRow, endCol] = end;
  const rowDiff = endRow - startRow;
  const colDiff = endCol - startCol;
  let dRow = 0,
    dCol = 0;
  if (rowDiff === 0 && colDiff !== 0) dCol = colDiff > 0 ? 1 : -1; // horizontal
  else if (colDiff === 0 && rowDiff !== 0)
    dRow = rowDiff > 0 ? 1 : -1; // vertical
  else if (Math.abs(rowDiff) === Math.abs(colDiff) && rowDiff !== 0) {
    dRow = rowDiff > 0 ? 1 : -1;
    dCol = colDiff > 0 ? 1 : -1;
  } else {
    return [];
  }
  const length = Math.max(Math.abs(rowDiff), Math.abs(colDiff));
  const path: Cell[] = [];
  for (let i = 0; i <= length; ++i) {
    path.push([startRow + dRow * i, startCol + dCol * i]);
  }
  return path;
}

// === COMPONENT ===
export default function WordGridGame({
  questions,
  onGameReset,
  onGameStart,
  onGameEnd,
  onWrongAnswer,
  video,
}: WordGridGameProps) {
  // State for managing loading and errors
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Wrong answers tracking
  const [wrongAnswers, setWrongAnswers] = useState<MCQ[]>([]);

  // NEW: State for showing correct answer
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);

  // Validate questions on mount
  useEffect(() => {
    if (!questions || questions.length === 0) {
      setError("No questions provided");
      return;
    }

    setError(null);
    setIsLoading(false);
  }, [questions]);

  // Use the hook with provided questions
  const {
    currentQnA,
    nextQuestion,
    incrementScore,
    score,
    isFinished,
    currentIndex,
    resetGame,
    totalQuestions,
  } = useHardcodedWordGame(questions);

  const [gameFinished, setGameFinished] = useState(false);

  // Hearts system state
  const [hearts, setHearts] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [gameOverSoundPlayed, setGameOverSoundPlayed] = useState(false);

  // Timer state
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATION);
  const [timerActive, setTimerActive] = useState(false);
  const [timerSoundPlaying, setTimerSoundPlaying] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize sound effects
  const sounds = useSounds();

  const [grid, setGrid] = useState<string[][]>([]);
  const [answerCells, setAnswerCells] = useState<Cell[]>([]);
  const [selected, setSelected] = useState<Cell[]>([]);
  const [completed, setCompleted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Selection state
  const [isSelecting, setIsSelecting] = useState(false);
  const [startCell, setStartCell] = useState<Cell | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);

  // Function to stop timer sound
  const stopTimerSound = () => {
    if (timerSoundPlaying) {
      sounds.stopTimerTick();
      setTimerSoundPlaying(false);
    }
  };

  // Function to stop game over sound
  const stopGameOverSound = () => {
    sounds.stopGameOver();
  };

  // Function to add wrong answer
  const addWrongAnswer = (questionData: QnA) => {
    const wrongMCQ: MCQ = {
      question: questionData.question,
      choices: [], // Empty for word grid
      correctAnswer: questionData.answer,
    };

    setWrongAnswers((prev) => {
      const exists = prev.find((wa) => wa.question === wrongMCQ.question);
      if (!exists) {
        return [...prev, wrongMCQ];
      }
      return prev;
    });
  };

  // UPDATED: Auto-submit function with correct answer display
  const autoSubmitSelection = (selectedCells: Cell[]) => {
    if (selectedCells.length === 0 || gameOver || completed) return;

    // Stop timer sound when user completes selection
    stopTimerSound();

    const word = selectedCells.map(([r, c]) => grid[r][c]).join("");
    const answer = answerCells.map(([r, c]) => grid[r][c]).join("");
    const correct =
      word === answer || word.split("").reverse().join("") === answer;

    setCompleted(true);
    setIsCorrect(correct);
    setShowCorrectAnswer(!correct); // Show correct answer if wrong

    if (correct) {
      incrementScore();
      sounds.correctAnswer();
    } else {
      sounds.incorrectAnswer();
      const newHearts = hearts - 1;
      setHearts(newHearts);
      sounds.loseLife();

      // Track wrong answer
      if (currentQnA) {
        addWrongAnswer(currentQnA);
        if (onWrongAnswer) {
          onWrongAnswer(currentQnA);
        }
      }

      if (newHearts <= 0) {
        setTimeout(() => {
          setGameOver(true);
          setGameOverSoundPlayed(false);
        }, 2000);
      }
    }
  };

  // Timer effect
  useEffect(() => {
    if (
      timerActive &&
      !completed &&
      !gameFinished &&
      !gameOver &&
      timeLeft > 0
    ) {
      timerRef.current = setTimeout(() => {
        setTimeLeft((prev) => {
          const newTime = prev - 1;
          if (
            newTime === 10 &&
            !timerSoundPlaying &&
            !completed &&
            !gameFinished &&
            !gameOver
          ) {
            sounds.timerTick();
            setTimerSoundPlaying(true);
          }
          if (newTime === 0 && timerSoundPlaying) {
            stopTimerSound();
          }
          return newTime;
        });
      }, 1000);
    } else if (
      timeLeft === 0 &&
      !completed &&
      !gameFinished &&
      !gameOver &&
      timerActive
    ) {
      handleTimeOut();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [
    timeLeft,
    timerActive,
    completed,
    gameFinished,
    gameOver,
    timerSoundPlaying,
    sounds,
  ]);

  // UPDATED: Function to handle timeout with correct answer display
  const handleTimeOut = () => {
    setTimerActive(false);
    setCompleted(true);
    setIsCorrect(false);
    setShowCorrectAnswer(true); // Show correct answer on timeout
    stopTimerSound();
    sounds.incorrectAnswer();
    const newHearts = hearts - 1;
    setHearts(newHearts);
    sounds.loseLife();

    // Track wrong answer
    if (currentQnA) {
      addWrongAnswer(currentQnA);
      if (onWrongAnswer) {
        onWrongAnswer(currentQnA);
      }
    }

    if (newHearts <= 0) {
      setTimeout(() => {
        setGameOver(true);
        setGameOverSoundPlayed(false);
      }, 2000);
    }
  };

  const resetTimer = () => {
    stopTimerSound();
    setTimeLeft(TIMER_DURATION);
    setTimerActive(true);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  };

  // UPDATED: Initialize and reset grid/timer for each question
  useEffect(() => {
    if (!isLoading && !gameFinished && !gameOver && currentQnA) {
      const { grid, answerCells } = generateGrid(currentQnA.answer);
      setGrid(grid);
      setAnswerCells(answerCells);
      setSelected([]);
      setCompleted(false);
      setIsCorrect(null);
      setIsSelecting(false);
      setStartCell(null);
      setShowCorrectAnswer(false); // Reset correct answer display

      // Reset timer state first
      stopTimerSound();
      setTimeLeft(TIMER_DURATION);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      // Activate timer after a brief delay to ensure all state updates are complete
      setTimeout(() => {
        setTimerActive(true);
      }, 50);
    }
  }, [currentQnA, gameFinished, gameOver, isLoading]);

  // Additional effect to ensure timer starts for the very first question
  useEffect(() => {
    if (
      !isLoading &&
      questions.length > 0 &&
      currentQnA &&
      grid.length > 0 &&
      !timerActive &&
      !completed &&
      !gameFinished &&
      !gameOver
    ) {
      setTimerActive(true);
    }
  }, [
    isLoading,
    questions.length,
    currentQnA,
    grid.length,
    timerActive,
    completed,
    gameFinished,
    gameOver,
  ]);

  // Call onGameStart when game actually starts
  useEffect(() => {
    if (
      !isLoading &&
      questions.length > 0 &&
      currentQnA &&
      grid.length > 0 &&
      onGameStart
    ) {
      onGameStart();
    }
  }, [isLoading, questions.length, currentQnA, grid.length, onGameStart]);

  // Handle transition to the next question
  useEffect(() => {
    if (completed && !gameFinished && !gameOver) {
      setTimerActive(false);
      stopTimerSound();

      const timer = setTimeout(() => {
        if (currentIndex < totalQuestions - 1) {
          nextQuestion();
        } else {
          setGameFinished(true);
          sounds.gameWin();
        }
        setCompleted(false);
        setIsCorrect(null);
        setSelected([]);
        setStartCell(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [
    completed,
    gameFinished,
    gameOver,
    currentIndex,
    totalQuestions,
    nextQuestion,
    sounds,
  ]);

  // Effect for game over sound
  useEffect(() => {
    if (gameOver && !gameOverSoundPlayed) {
      sounds.gameOver();
      setGameOverSoundPlayed(true);
      setTimerActive(false);
      stopTimerSound();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    }
  }, [gameOver, gameOverSoundPlayed, sounds]);

  // UPDATED: Handle game end - only send actually wrong answers
  useEffect(() => {
    if (gameFinished || gameOver) {
      if (onGameEnd) {
        // Only pass the questions that were actually answered wrong
        onGameEnd(wrongAnswers);
      }
    }
  }, [gameFinished, gameOver, onGameEnd, wrongAnswers]);

  // Show loading state
  if (isLoading || !questions || questions.length === 0) {
    return <div className={styles.loadingContainer}>Loading questions...</div>;
  }

  // Show error state
  if (error) {
    return (
      <div className={styles.errorContainer}>
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <button className={styles.btnSecondary} onClick={handleBackToMenu}>
          Back to Menu
        </button>
      </div>
    );
  }

  // Prevent rendering the game if questions are empty for any reason
  if (!currentQnA) {
    return (
      <div className={styles.errorContainer}>
        <h2>Ready to Play</h2>
        <p>
          No questions loaded. Please return to the menu and select a topic.
        </p>
        <button className={styles.btnSecondary} onClick={handleBackToMenu}>
          Back to Menu
        </button>
      </div>
    );
  }

  function getCellFromPointer(clientX: number, clientY: number): Cell | null {
    if (!gridRef.current) return null;

    const rect = gridRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const gridElement = gridRef.current;
    const computedStyle = window.getComputedStyle(gridElement);
    const gap = parseInt(computedStyle.gap) || 4;

    const gridWidth =
      rect.width -
      (parseInt(computedStyle.paddingLeft) +
        parseInt(computedStyle.paddingRight));
    const gridHeight =
      rect.height -
      (parseInt(computedStyle.paddingTop) +
        parseInt(computedStyle.paddingBottom));

    const cols = grid.length > 0 ? grid[0].length : 1;
    const rows = grid.length;

    const cellWidth = (gridWidth - gap * (cols - 1)) / cols;
    const cellHeight = (gridHeight - gap * (rows - 1)) / rows;

    const adjustedX = x - parseInt(computedStyle.paddingLeft);
    const adjustedY = y - parseInt(computedStyle.paddingTop);

    const col = Math.floor(adjustedX / (cellWidth + gap));
    const row = Math.floor(adjustedY / (cellHeight + gap));

    if (row >= 0 && row < rows && col >= 0 && col < cols) {
      return [row, col];
    }

    return null;
  }

  function handleMouseDown(row: number, col: number) {
    if (completed || gameOver) return;
    sounds.cellSelect();
    setIsSelecting(true);
    setStartCell([row, col]);
    setSelected([[row, col]]);
  }

  function handleMouseMove(event: React.MouseEvent) {
    if (!isSelecting || completed || gameOver) return;
    const cell = getCellFromPointer(event.clientX, event.clientY);
    if (!cell || !startCell) return;
    const path = getCellsInLine(startCell, cell);

    const newPathString = path.map(([r, c]) => `${r}-${c}`).join(",");
    const currentPathString = selected.map(([r, c]) => `${r}-${c}`).join(",");

    if (newPathString !== currentPathString && path.length > 0) {
      sounds.cellSelect();
    }

    if (path.length === 0) setSelected([startCell]);
    else setSelected(path);
  }

  function handleMouseUp() {
    if (!isSelecting || completed || gameOver) return;
    setIsSelecting(false);

    if (selected.length > 0) {
      autoSubmitSelection(selected);
    }
  }

  function handleTouchStart(e: React.TouchEvent, row: number, col: number) {
    if (completed || gameOver) return;
    e.preventDefault();
    e.stopPropagation();
    sounds.cellSelect();
    setIsSelecting(true);
    setStartCell([row, col]);
    setSelected([[row, col]]);
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (!isSelecting || completed || gameOver) return;
    e.preventDefault();
    e.stopPropagation();

    if (!gridRef.current || !startCell) return;

    const touch = e.touches[0];
    if (!touch) return;

    const cell = getCellFromPointer(touch.clientX, touch.clientY);
    if (!cell) return;

    const path = getCellsInLine(startCell, cell);

    const newPathString = path.map(([r, c]) => `${r}-${r}`).join(",");
    const currentPathString = selected.map(([r, c]) => `${r}-${c}`).join(",");

    if (newPathString !== currentPathString && path.length > 0) {
      sounds.cellSelect();
    }

    if (path.length === 0) setSelected([startCell]);
    else setSelected(path);
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (!isSelecting || completed || gameOver) return;
    e.preventDefault();
    e.stopPropagation();
    setIsSelecting(false);

    if (selected.length > 0) {
      autoSubmitSelection(selected);
    }
  }

  function handleRetryGame() {
    // FIXED: Immediately stop game over sound and set flag to prevent any replay
    if (gameOver) {
      stopGameOverSound();
      setGameOverSoundPlayed(true); // Mark as played to prevent the effect from triggering again
      setTimeout(() => {
        sounds.buttonClick();
        resetGame();
        setHearts(3);
        setGameFinished(false);
        setGameOver(false);
        setGameOverSoundPlayed(false); // Reset the flag for future game over scenarios
        setCompleted(false);
        setIsCorrect(null);
        setSelected([]);
        setIsSelecting(false);
        setStartCell(null);
        setTimeLeft(TIMER_DURATION);
        setTimerActive(false);
        setWrongAnswers([]);
        setShowCorrectAnswer(false); // Reset correct answer display
      }, 50);
    } else {
      stopTimerSound();
      setTimeout(() => {
        sounds.buttonClick();
      }, 50);

      resetGame();
      setHearts(3);
      setGameFinished(false);
      setGameOver(false);
      setGameOverSoundPlayed(false); // Reset flag
      setCompleted(false);
      setIsCorrect(null);
      setSelected([]);
      setIsSelecting(false);
      setStartCell(null);
      // Reset timer properly
      setTimeLeft(TIMER_DURATION);
      setTimerActive(false);
      setWrongAnswers([]);
      setShowCorrectAnswer(false); // Reset correct answer display
    }
  }

  function handlePlayAgain() {
    // Play button click sound
    sounds.buttonClick();
    stopTimerSound();
    // This is for when game is completed successfully
    resetGame();
    setHearts(3);
    setGameFinished(false);
    setGameOver(false);
    setGameOverSoundPlayed(false); // Reset flag
    setCompleted(false);
    setIsCorrect(null);
    setSelected([]);
    setIsSelecting(false);
    setStartCell(null);
    // Reset timer properly
    setTimeLeft(TIMER_DURATION);
    setTimerActive(false); // Will be activated when new question loads
    setWrongAnswers([]);
    setShowCorrectAnswer(false); // Reset correct answer display
  }

  function handleBackToMenu() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setTimerActive(false);
    stopTimerSound();

    if (gameOver) {
      stopGameOverSound();
      setGameOverSoundPlayed(true);
      setTimeout(() => {
        sounds.buttonClick();
        setTimeout(() => {
          onGameReset();
        }, 100);
      }, 50);
    } else {
      setTimeout(() => {
        sounds.buttonClick();
        setTimeout(() => {
          onGameReset();
        }, 100);
      }, 50);
    }
  }

  const getGridColumns = () => {
    if (grid.length === 0) return "repeat(1, 1fr)";
    return `repeat(${grid[0].length}, 1fr)`;
  };

  const renderHearts = () => {
    return (
      <div className={styles.heartsContainer}>
        <span className={styles.heartsLabel}>Lives:</span>
        <div className={styles.heartsDisplay}>
          {[...Array(3)].map((_, index) => (
            <span
              key={index}
              className={`${styles.heart} ${
                index < hearts ? styles.heartFull : styles.heartEmpty
              }`}
            >
              {index < hearts ? "❤️" : "💔"}
            </span>
          ))}
        </div>
      </div>
    );
  };

  const renderTimer = () => {
    const getTimerClass = () => {
      const warningThreshold = Math.floor(TIMER_DURATION / 3);
      const criticalThreshold = Math.floor(TIMER_DURATION / 6);

      if (timeLeft <= criticalThreshold) return styles.timerCritical;
      if (timeLeft <= warningThreshold) return styles.timerWarning;
      return styles.timerNormal;
    };

    return (
      <div className={`${styles.timerContainer} ${getTimerClass()}`}>
        <span className={styles.timerLabel}>⏰ Time:</span>
        <span className={styles.timerValue}>{timeLeft}s</span>
      </div>
    );
  };

  if (gameOver) {
    return (
      <div className={styles.gameOver}>
        <h2 className={styles.gameOverTitle}>💔 Game Over! 💔</h2>
        <div className={styles.gameOverMessage}>
          {"You've run out of lives! Don't worry, practice makes perfect."}
        </div>
        <div className={styles.gameOverScore}>
          Final Score: {score} / {totalQuestions}
        </div>
        <div className={styles.gameOverButtons}>
          <button className={styles.btnDanger} onClick={handleRetryGame}>
            Retry Game
          </button>
          <button className={styles.btnSecondary} onClick={handleBackToMenu}>
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  if (gameFinished) {
    return (
      <div className={styles.gameFinished}>
        <h2 className={styles.congratulations}>🎉 Congratulations! 🎉</h2>
        <div className={styles.finalScore}>
          <h3>
            Final Score: {score} / {totalQuestions}
          </h3>
          <p className={styles.scorePercentage}>
            You got {Math.round((score / totalQuestions) * 100)}% correct!
          </p>
        </div>
        <div className={styles.gameEndButtons}>
          <button className={styles.btnSuccess} onClick={handlePlayAgain}>
            Play Again
          </button>
          <button className={styles.btnSecondary} onClick={handleBackToMenu}>
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.gameContainer}>
      <div className={styles.gameHeader}>
        <h2 className={styles.currentScore}>
          Score: {score} / {totalQuestions}
        </h2>
        <div className={styles.questionCounter}>
          Question {currentIndex + 1} of {totalQuestions}
        </div>
        {renderHearts()}
        {renderTimer()}
      </div>

      <h3 className={styles.question}>{currentQnA.question}</h3>

      <div className={styles.gridContainer}>
        <div
          ref={gridRef}
          className={styles.grid}
          style={{
            gridTemplateColumns: getGridColumns(),
            touchAction: "none",
            userSelect: "none",
          }}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          {grid.map((row, rowIndex) =>
            row.map((cell, colIndex) => {
              const isSelected = selected.some(
                ([r, c]) => r === rowIndex && c === colIndex
              );
              const isCorrectAnswerCell =
                showCorrectAnswer &&
                answerCells.some(([r, c]) => r === rowIndex && c === colIndex);

              let cellClass = styles.cell;

              if (completed) {
                if (isCorrectAnswerCell) {
                  cellClass += ` ${styles.cellCorrectAnswer}`; // Green for correct answer
                } else if (isCorrect && isSelected) {
                  cellClass += ` ${styles.cellCorrect}`; // User got it right
                } else if (!isCorrect && isSelected) {
                  cellClass += ` ${styles.cellIncorrect}`; // User's wrong selection (red)
                }
              } else if (isSelected) {
                cellClass += ` ${styles.cellSelected}`;
              }

              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={cellClass}
                  onMouseDown={() => handleMouseDown(rowIndex, colIndex)}
                  onTouchStart={(e) => handleTouchStart(e, rowIndex, colIndex)}
                  style={{
                    cursor: completed ? "default" : "pointer",
                    position: "relative",
                  }}
                >
                  {cell}
                </div>
              );
            })
          )}
        </div>
      </div>
      <div className={styles.gameInstruction}></div>
    </div>
  );
}
