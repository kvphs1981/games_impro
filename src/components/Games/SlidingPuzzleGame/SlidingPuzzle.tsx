"use client";
import React, { useState, useEffect, useRef } from "react";
import { Shuffle, Trophy, Clock } from "lucide-react";
import { useRouter } from "next/navigation";

// Define props interface
interface SlidingPuzzleProps {
  steps: string[];
  onGameStart?: () => void;
  onGameEnd?: (data?: any) => void;
  video?: any;
  topic: string;
}

const SlidingPuzzle: React.FC<SlidingPuzzleProps> = ({
  steps: providedSteps,
  onGameStart,
  onGameEnd,
  video,
  topic,
}) => {
  const SOLVED_STATE = [1, 2, 3, 4, 5, 6, 7, 8, null];
  const GAME_TIME = 5 * 60; // 5 minutes in seconds

  const [steps, setSteps] = useState<string[]>([]); // internal steps state
  const [board, setBoard] = useState<(number | null)[]>(SOLVED_STATE);
  const [moves, setMoves] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [isGameActive, setIsGameActive] = useState(false);
  const [showTimeUpModal, setShowTimeUpModal] = useState(false);
  const [audioLoaded, setAudioLoaded] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const router = useRouter();

  // Use provided steps instead of fetching from API
  useEffect(() => {
    if (providedSteps && providedSteps.length > 0) {
      setSteps(providedSteps);
      setLoading(false);
      // Automatically shuffle and start the game when steps are loaded
      setTimeout(() => {
        handleStartGame();
      }, 100); // Small delay to ensure state is set
    } else {
      setLoading(true);
    }
  }, [providedSteps]);

  // Initialize audio element
  useEffect(() => {
    const initializeAudio = async () => {
      try {
        if (!audioRef.current) {
          audioRef.current = new Audio();
          audioRef.current.preload = "auto";
          audioRef.current.loop = true;
          audioRef.current.volume = 0.5;

          // Add event listeners
          audioRef.current.addEventListener("canplaythrough", () => {
            setAudioLoaded(true);
          });

          audioRef.current.addEventListener("error", (e) => {
            // Silently handle audio loading errors - audio is optional
            setAudioLoaded(false);
          });

          audioRef.current.addEventListener("loadstart", () => {
            // Audio loading started - no need to log this
          });

          // Try different audio file paths/formats
          const audioSources = ["/assets/games/slidingpuzzle/urgent_alarm.mp3"];

          let audioLoaded = false;
          for (const src of audioSources) {
            try {
              audioRef.current.src = src;
              await new Promise((resolve, reject) => {
                const audio = audioRef.current!;
                audio.addEventListener("canplaythrough", resolve, {
                  once: true,
                });
                audio.addEventListener("error", reject, { once: true });
                audio.load();
              });
              audioLoaded = true;
              break;
            } catch (error) {
              // Silently try next source
            }
          }

          if (!audioLoaded) {
            // Audio is optional - game works fine without it
            setAudioLoaded(false);
          }
        }
      } catch (error) {
        console.error("Error initializing audio:", error);
      }
    };

    initializeAudio();

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeEventListener("canplaythrough", () => {});
        audioRef.current.removeEventListener("error", () => {});
        audioRef.current.removeEventListener("loadstart", () => {});
        audioRef.current.src = "";
      }
    };
  }, []);

  // Play audio when less than 30 seconds
  useEffect(() => {
    const playAudio = async () => {
      if (
        timeLeft <= 30 &&
        timeLeft > 0 &&
        isGameActive &&
        !isWon &&
        audioRef.current &&
        audioLoaded
      ) {
        try {
          // Ensure audio context is resumed (required by some browsers)
          if (audioRef.current.paused) {
            await audioRef.current.play();
          }
        } catch (error) {
          // Audio playback failed - game continues without sound
          try {
            audioRef.current.load();
            setTimeout(async () => {
              if (audioRef.current) {
                await audioRef.current.play();
              }
            }, 100);
          } catch (retryError) {
            // Final retry failed - continue without audio
          }
        }
      }
    };

    playAudio();

    // Stop audio when time is up, game is won, or more than 30 seconds left
    if (
      (timeLeft === 0 || isWon || !isGameActive || timeLeft > 30) &&
      audioRef.current
    ) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [timeLeft, isGameActive, isWon, audioLoaded]);

  // Timer effect
  useEffect(() => {
    if (!isGameActive || isWon || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsGameActive(false);
          setShowTimeUpModal(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isGameActive, isWon, timeLeft]);

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Start game when instructions modal is closed OR when steps are loaded
  const handleStartGame = () => {
    setShowInstructions(false);
    setIsGameActive(true);
    setTimeLeft(GAME_TIME);
    // Shuffle the board when starting
    shuffleBoard();
    // Call onGameStart callback
    if (onGameStart) {
      onGameStart();
    }
  };

  // Handle game end
  const handleEndGame = (won = false) => {
    setIsGameActive(false);
    // Call onGameEnd callback
    if (onGameEnd) {
      onGameEnd({ won, moves, timeLeft });
    }
  };

  // --- Game Logic ---
  const getPosition = (index: number) => ({
    row: Math.floor(index / 3),
    col: index % 3,
  });

  const getIndex = (row: number, col: number) => row * 3 + col;

  const findEmptySpace = () => {
    const emptyIndex = board.findIndex((cell) => cell === null);
    return getPosition(emptyIndex);
  };

  const areAdjacent = (
    pos1: { row: number; col: number },
    pos2: { row: number; col: number }
  ) => {
    const rowDiff = Math.abs(pos1.row - pos2.row);
    const colDiff = Math.abs(pos1.col - pos2.col);
    return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
  };

  const canMove = (index: number) => {
    const clickedPos = getPosition(index);
    const emptyPos = findEmptySpace();
    return areAdjacent(clickedPos, emptyPos);
  };

  const moveCard = (index: number) => {
    if (!canMove(index) || isWon || !isGameActive || timeLeft <= 0) return;

    const newBoard = [...board];
    const emptyIndex = board.findIndex((cell) => cell === null);

    newBoard[emptyIndex] = board[index];
    newBoard[index] = null;

    setBoard(newBoard);
    setMoves((prev) => prev + 1);
  };

  const checkWin = () => {
    return board.every((cell, index) => {
      if (index === 8) return cell === null;
      return cell === index + 1;
    });
  };

  const shuffleBoard = () => {
    const newBoard = [...SOLVED_STATE];

    for (let i = 0; i < 1000; i++) {
      const emptyIndex = newBoard.findIndex((cell) => cell === null);
      const emptyPos = getPosition(emptyIndex);

      const adjacentPositions = [
        { row: emptyPos.row - 1, col: emptyPos.col },
        { row: emptyPos.row + 1, col: emptyPos.col },
        { row: emptyPos.row, col: emptyPos.col - 1 },
        { row: emptyPos.row, col: emptyPos.col + 1 },
      ].filter(
        (pos) => pos.row >= 0 && pos.row < 3 && pos.col >= 0 && pos.col < 3
      );

      const randomPos =
        adjacentPositions[Math.floor(Math.random() * adjacentPositions.length)];
      const randomIndex = getIndex(randomPos.row, randomPos.col);

      newBoard[emptyIndex] = newBoard[randomIndex];
      newBoard[randomIndex] = null;
    }

    setBoard(newBoard);
    setMoves(0);
    setIsWon(false);
    setIsShuffled(true);
  };

  const handleNewShuffle = () => {
    shuffleBoard();
    setTimeLeft(GAME_TIME);
    setIsGameActive(true);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  // Check for win condition
  useEffect(() => {
    if (isShuffled && checkWin()) {
      setIsWon(true);
      setIsGameActive(false);
      setShowWinModal(true);
      handleEndGame(true);
    }
  }, [board, isShuffled]);

  const getCardStyle = (index: number) => {
    const baseStyle =
      "w-50 h-40 flex items-center justify-center text-sm font-bold rounded-lg transition-all duration-200 cursor-pointer select-none p-2";

    if (board[index] === null) {
      return `${baseStyle} bg-gray-100 cursor-default`;
    }

    const isCorrect = board[index] === index + 1;

    if (isCorrect) {
      return `${baseStyle} bg-green-100 text-green-800 border-2 border-green-300 shadow-[0_0_12px_3px_rgba(34,197,94,0.4)]`;
    }

    return `${baseStyle} bg-gray-300 text-gray-600 ${
      !isGameActive || timeLeft <= 0 ? "cursor-not-allowed opacity-50" : ""
    }`;
  };

  // Time Up Modal Component
  const TimeUpModal = () =>
    showTimeUpModal && (
      <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8 max-w-md mx-4 text-center shadow-2xl">
          <div className="text-6xl mb-4">⏰</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Time's Up!</h2>
          <p className="text-gray-600 mb-6">
            You ran out of time to solve the puzzle. Better luck next time!
          </p>
          <button
            onClick={() => {
              handleEndGame(false);
              router.back();
            }}
            className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 shadow-md hover:shadow-lg"
          >
            End Game
          </button>
        </div>
      </div>
    );

  // Win Modal Component
  const WinModal = () =>
    showWinModal && (
      <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8 max-w-md mx-4 text-center shadow-2xl">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Congratulations!
          </h2>
          <p className="text-gray-600 mb-4">
            You solved the puzzle in {moves} moves with {formatTime(timeLeft)}{" "}
            remaining!
          </p>
          <button
            onClick={() => {
              handleEndGame(true);
              router.back();
            }}
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 shadow-md hover:shadow-lg"
          >
            Continue
          </button>
        </div>
      </div>
    );

  // Show loading if no steps
  if (loading || !steps || steps.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading puzzle steps...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-wrap min-h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 justify-center items-center ">
      <TimeUpModal />
      <WinModal />

      {/* Left Sidebar - 300px width */}
      <div className="w-[300px] h-[400px] p-6 ml-6 flex flex-col min-h-full">
        {/* Header */}
        <div className="text-center text-white mb-8">
          <h1 className="text-2xl font-bold text-gray-200 mb-4">
            8-Card Sliding Puzzle
          </h1>
          <p className="text-sm text-gray-300">
            Cards that are already in their correct final position will have a{" "}
            <span className="text-green-400 font-semibold">green glow</span>.
          </p>
        </div>

        {/* Timer */}
        {isGameActive && (
          <div className="flex items-center justify-center gap-2 bg-slate-700/50 backdrop-blur-sm rounded-lg px-4 py-3 mb-6">
            <Clock className="w-5 h-5 text-gray-300" />
            <span
              className={`font-mono text-xl font-bold ${
                timeLeft <= 60 ? "text-red-400 animate-pulse" : "text-gray-300"
              }`}
            >
              {formatTime(timeLeft)}
            </span>
          </div>
        )}

        {/* Moves Counter */}
        <div className="text-center mb-6">
          <div className="text-xl font-semibold text-gray-300">
            Moves: <span className="text-blue-400">{moves}</span>
          </div>
        </div>

        {/* Win Status */}
        {isWon && (
          <div className="flex items-center justify-center text-green-400 font-semibold text-lg mb-6">
            <Trophy className="w-6 h-6 mr-2" />
            Solved!
          </div>
        )}

        {/* Shuffle Button */}
        <div className="mt-auto">
          <button
            onClick={handleNewShuffle}
            className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-3 rounded-lg font-semibold transition-colors duration-200 shadow-md hover:shadow-lg"
          >
            <Shuffle className="w-4 h-4" />
            Shuffle
          </button>
        </div>
      </div>

      {/* Right Content Area - Cards Only */}
      <div className="flex-1 flex items-center justify-center p-4">
        {steps.length > 0 && (
          <div className="grid grid-cols-3 gap-4 p-6 bg-slate-700/30 backdrop-blur-sm rounded-xl">
            {board.map((card, index) => (
              <div
                key={index}
                className={getCardStyle(index)}
                onClick={() => moveCard(index)}
              >
                {card && (
                  <span className="drop-shadow-sm text-s text-center leading-tight">
                    {steps[card - 1]}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SlidingPuzzle;
