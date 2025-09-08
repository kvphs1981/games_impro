"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import BubbleQuizGameUI from "./BubbleQuizGameUI";
import Phaser from "phaser";
import Script from "next/script";

// Quiz Data
export interface QuizQuestion {
  question: string;
  correctAnswer: string;
  answers: string[];
}

export interface GameOverState {
  show: boolean;
  victory: boolean;
  finalScore: number;
}

interface GameState {
  score: number;
  lives: number;
  currentQuestionIndex: number;
  gameRunning: boolean;
  bubbleRadius: number;
  textSize: number;
  textWrapWidth: number;
}

// Simplified Sound Manager
class SoundManager {
  playSound(soundName: string, volume: number = 1) {
    // Simplified - just log for now
    console.log(`🔊 Playing sound: ${soundName} at volume ${volume}`);
  }

  playAmbientLoop() {
    console.log("🎵 Playing ambient loop");
  }

  stopAmbientLoop() {
    console.log("🔇 Stopping ambient loop");
  }

  setVolume(volume: number) {
    console.log(`🔊 Setting volume to ${volume}`);
  }

  suspend() {}
  resume() {}
}

export default function BubbleQuizGameMain() {
  const gameRef = useRef<HTMLDivElement>(null);
  const gameInstanceRef = useRef<any>(null);
  const sceneRef = useRef<any>(null);
  const soundManagerRef = useRef<SoundManager>(new SoundManager());
  const currentQuestionIndexRef = useRef(0);
  const wrongAnswersRef = useRef<QuizQuestion[]>([]);
  const bubblesRef = useRef<any[]>([]);

  // Client-side rendering guard
  const [isClient, setIsClient] = useState(false);
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    lives: 3,
    currentQuestionIndex: 0,
    gameRunning: true,
    bubbleRadius: 80,
    textSize: 16,
    textWrapWidth: 120,
  });

  // Questions states
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
  const [questionsError, setQuestionsError] = useState<string | null>(null);

  const [currentQuestion, setCurrentQuestion] = useState("Loading game...");
  const [gameOverState, setGameOverState] = useState<GameOverState>({
    show: false,
    victory: false,
    finalScore: 0,
  });
  const [gameLoaded, setGameLoaded] = useState(false);
  const [isProcessingAnswer, setIsProcessingAnswer] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [phaserReady, setPhaserReady] = useState(false);

  // Load questions from global window object
  useEffect(() => {
    const loadQuestions = () => {
      console.log("Loading questions...");

      const globalConfig = (window as any).__BUBBLE_QUIZ_CONFIG__;
      const globalQuestions = (window as any).__BUBBLE_QUIZ_QUESTIONS__;

      if (globalConfig?.questions?.length > 0) {
        console.log(
          `Found ${globalConfig.questions.length} questions from config`
        );
        setQuizQuestions(globalConfig.questions);
        setIsLoadingQuestions(false);
        return true;
      }

      if (globalQuestions?.length > 0) {
        console.log(`Found ${globalQuestions.length} questions from global`);
        setQuizQuestions(globalQuestions);
        setIsLoadingQuestions(false);
        return true;
      }

      return false;
    };

    // Try loading immediately and then retry
    if (!loadQuestions()) {
      const retryTimer = setInterval(() => {
        if (loadQuestions()) {
          clearInterval(retryTimer);
        }
      }, 500);

      // Stop trying after 10 seconds
      setTimeout(() => {
        clearInterval(retryTimer);
        if (quizQuestions.length === 0) {
          setQuestionsError("No questions available");
          setIsLoadingQuestions(false);
        }
      }, 10000);

      return () => clearInterval(retryTimer);
    }
  }, []);

  // Client-side initialization
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Enhanced Bubble class
  class Bubble {
    scene: any;
    text: string;
    isCorrect: boolean;
    sliced: boolean = false;
    destroyed: boolean = false;
    container: any;
    graphics: any;
    textObj: any;
    body: any;

    constructor(
      scene: any,
      x: number,
      y: number,
      text: string,
      isCorrect: boolean,
      bubbleRadius: number = 80
    ) {
      this.scene = scene;
      this.text = text;
      this.isCorrect = isCorrect;

      console.log(
        `Creating bubble: "${text.substring(
          0,
          20
        )}..." at (${x}, ${y}), correct: ${isCorrect}`
      );

      // Create bubble graphics with enhanced visual effects
      this.graphics = scene.add.graphics();

      // Main bubble
      this.graphics.fillStyle(0x7fdbff, 0.8);
      this.graphics.fillCircle(0, 0, bubbleRadius);

      // Bubble highlight
      this.graphics.fillStyle(0xffffff, 0.3);
      this.graphics.fillCircle(
        -bubbleRadius * 0.3,
        -bubbleRadius * 0.3,
        bubbleRadius * 0.6
      );

      // Bubble border
      this.graphics.lineStyle(3, 0x0074d9, 0.9);
      this.graphics.strokeCircle(0, 0, bubbleRadius);

      // Create text with better formatting
      const fontSize = Math.max(12, bubbleRadius / 5);
      this.textObj = scene.add
        .text(0, 0, text, {
          fontSize: `${fontSize}px`,
          fill: "#001f3f",
          align: "center",
          wordWrap: { width: bubbleRadius * 1.4 },
          fontWeight: "bold",
          fontFamily: "Arial, sans-serif",
          stroke: "#FFFFFF",
          strokeThickness: 2,
        })
        .setOrigin(0.5);

      // Create container
      this.container = scene.add.container(x, y, [this.graphics, this.textObj]);

      // Add physics
      scene.physics.world.enable(this.container);
      this.body = this.container.body;
      this.body.setBounce(0.6, 0.6);
      this.body.setCollideWorldBounds(true);
      this.body.setCircle(bubbleRadius);

      // Set initial velocity for floating effect
      this.body.setVelocity(
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 80
      );

      // Make interactive
      const hitAreaSize = bubbleRadius * 2;
      this.container.setSize(hitAreaSize, hitAreaSize);
      this.container.setInteractive();

      // Add click handler
      this.container.on("pointerdown", () => {
        console.log(
          `Bubble clicked: "${this.text.substring(0, 20)}...", correct: ${
            this.isCorrect
          }`
        );
        this.onClick();
      });

      // Add to bubbles array
      bubblesRef.current.push(this);

      console.log(
        `Bubble created successfully. Total bubbles: ${bubblesRef.current.length}`
      );
    }

    onClick() {
      console.log(
        `Bubble onClick: "${this.text.substring(0, 20)}...", correct: ${
          this.isCorrect
        }`
      );

      if (this.sliced || this.destroyed || isProcessingAnswer) {
        console.log("Click ignored - bubble already clicked or processing");
        return;
      }

      console.log("Processing bubble click...");
      this.sliced = true;
      setIsProcessingAnswer(true);

      // Clear all bubbles
      bubblesRef.current.forEach((bubble) => {
        if (bubble && !bubble.destroyed) {
          bubble.container.disableInteractive();
        }
      });

      soundManagerRef.current.playSound("bubblePop", 0.6);

      if (this.isCorrect) {
        console.log("Correct answer!");
        setGameState((prev) => ({ ...prev, score: prev.score + 10 }));
        soundManagerRef.current.playSound("correct", 0.8);

        currentQuestionIndexRef.current++;
        setTimeout(() => {
          console.log("Moving to next question...");
          processNextQuestion();
        }, 1000);
      } else {
        console.log("Wrong answer!");
        // Track wrong answer
        const currentQ = quizQuestions[currentQuestionIndexRef.current];
        if (currentQ) {
          wrongAnswersRef.current.push(currentQ);
          console.log(
            `Added wrong answer. Total wrong: ${wrongAnswersRef.current.length}`
          );
        }

        setGameState((prev) => {
          const newLives = prev.lives - 1;
          console.log(`Lives reduced to: ${newLives}`);
          if (newLives <= 0) {
            console.log("Game over!");
            setTimeout(() => endGame(), 1000);
          } else {
            setTimeout(() => processNextQuestion(), 1000);
          }
          return { ...prev, lives: newLives };
        });
        soundManagerRef.current.playSound("wrong", 0.8);
      }

      this.destroy();
    }

    destroy() {
      if (this.destroyed) return;

      console.log(`Destroying bubble: "${this.text.substring(0, 20)}..."`);
      this.destroyed = true;

      const index = bubblesRef.current.indexOf(this);
      if (index > -1) {
        bubblesRef.current.splice(index, 1);
      }

      if (this.container) {
        this.container.destroy();
      }
    }
  }

  const clearAllBubbles = useCallback(() => {
    console.log(`Clearing ${bubblesRef.current.length} bubbles`);
    const bubblesToDestroy = [...bubblesRef.current];
    bubblesRef.current = [];

    bubblesToDestroy.forEach((bubble) => {
      if (bubble && !bubble.destroyed) {
        bubble.destroy();
      }
    });
  }, []);

  const processNextQuestion = useCallback(() => {
    console.log("Processing next question...");

    if (!gameState.gameRunning || isLoadingQuestions) {
      console.log("Game not running or questions loading");
      return;
    }

    if (currentQuestionIndexRef.current >= quizQuestions.length) {
      console.log("All questions completed!");
      gameWon();
      return;
    }

    console.log(
      `Question ${currentQuestionIndexRef.current + 1}/${quizQuestions.length}`
    );

    // Clear existing bubbles
    clearAllBubbles();

    const question = quizQuestions[currentQuestionIndexRef.current];
    if (!question) {
      console.error("No question found");
      return;
    }

    console.log(`Question: "${question.question.substring(0, 50)}..."`);
    console.log(`Correct answer: "${question.correctAnswer}"`);

    setCurrentQuestion(question.question);
    setIsProcessingAnswer(false);

    // Wait for scene to be ready
    setTimeout(() => {
      if (sceneRef.current && gameState.gameRunning) {
        console.log("Creating bubbles...");

        const answers = question.answers
          .map((answer) => ({
            text: answer,
            isCorrect: answer === question.correctAnswer,
          }))
          .sort(() => Math.random() - 0.5);

        console.log(
          "Randomized answers:",
          answers.map(
            (a) => `"${a.text}" (${a.isCorrect ? "correct" : "wrong"})`
          )
        );

        const gameWidth = sceneRef.current.cameras.main.width;
        const gameHeight = sceneRef.current.cameras.main.height;

        answers.forEach((answer, index) => {
          setTimeout(() => {
            if (sceneRef.current && gameState.gameRunning) {
              // Better positioning
              const cols = 2;
              const rows = Math.ceil(answers.length / cols);
              const col = index % cols;
              const row = Math.floor(index / cols);

              const xSpacing = gameWidth / (cols + 1);
              const ySpacing = gameHeight / (rows + 1);

              const x = xSpacing * (col + 1);
              const y = ySpacing * (row + 1) + 100;

              console.log(
                `Creating bubble ${index + 1}/${
                  answers.length
                } at (${Math.round(x)}, ${Math.round(y)})`
              );

              try {
                new Bubble(
                  sceneRef.current,
                  x,
                  y,
                  answer.text,
                  answer.isCorrect,
                  gameState.bubbleRadius
                );
              } catch (error) {
                console.error("Error creating bubble:", error);
              }
            }
          }, index * 300);
        });

        console.log("All bubbles scheduled for creation");
      } else {
        console.error("Scene not ready or game not running");
        console.log("sceneRef.current:", !!sceneRef.current);
        console.log("gameState.gameRunning:", gameState.gameRunning);
      }
    }, 100);
  }, [
    gameState.gameRunning,
    gameState.bubbleRadius,
    quizQuestions,
    isLoadingQuestions,
    clearAllBubbles,
  ]);

  const endGame = useCallback(() => {
    console.log("Ending game...");
    setGameState((prev) => ({ ...prev, gameRunning: false }));
    clearAllBubbles();

    setGameOverState({
      show: true,
      victory: false,
      finalScore: gameState.score,
    });

    // Call wrapper's onGameEnd
    const onEnd = (window as any).__BUBBLE_QUIZ_ON_END__;
    if (onEnd) {
      console.log(
        `Sending ${wrongAnswersRef.current.length} wrong answers to wrapper`
      );
      onEnd(wrongAnswersRef.current);
    }
  }, [gameState.score, clearAllBubbles]);

  const gameWon = useCallback(() => {
    console.log("Game won!");
    setGameState((prev) => ({ ...prev, gameRunning: false }));
    clearAllBubbles();

    setGameOverState({
      show: true,
      victory: true,
      finalScore: gameState.score,
    });

    // Call wrapper's onGameEnd
    const onEnd = (window as any).__BUBBLE_QUIZ_ON_END__;
    if (onEnd) {
      console.log(
        `Sending ${wrongAnswersRef.current.length} wrong answers to wrapper`
      );
      onEnd(wrongAnswersRef.current);
    }
  }, [gameState.score, clearAllBubbles]);

  const restartGame = useCallback(() => {
    console.log("Restarting game...");
    clearAllBubbles();

    setGameState({
      score: 0,
      lives: 3,
      currentQuestionIndex: 0,
      gameRunning: true,
      bubbleRadius: 80,
      textSize: 16,
      textWrapWidth: 120,
    });

    setGameOverState({ show: false, victory: false, finalScore: 0 });
    setCurrentQuestion("Get ready to answer the questions!");
    setIsProcessingAnswer(false);

    currentQuestionIndexRef.current = 0;
    wrongAnswersRef.current = [];

    // Restart the game
    setTimeout(() => {
      processNextQuestion();
    }, 1000);
  }, [clearAllBubbles]);

  const getHeartsDisplay = useCallback(() => {
    const heartsArray = [];
    for (let i = 0; i < gameState.lives; i++) {
      heartsArray.push("❤");
    }
    for (let i = gameState.lives; i < 3; i++) {
      heartsArray.push("💔");
    }
    return heartsArray.join("");
  }, [gameState.lives]);

  // Volume control
  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  // Initialize Phaser game
  useEffect(() => {
    if (!isClient) return;

    console.log("Initializing Phaser game...");
    console.log("gameRef.current exists:", !!gameRef.current);

    const initGame = async () => {
      // Wait for Phaser to load
      const waitForPhaser = () => {
        return new Promise<void>((resolve) => {
          const checkPhaser = () => {
            if (typeof window !== "undefined" && (window as any).Phaser) {
              console.log("Phaser loaded successfully");
              resolve();
            } else {
              console.log("Waiting for Phaser...");
              setTimeout(checkPhaser, 100);
            }
          };
          checkPhaser();
        });
      };

      await waitForPhaser();

      // Wait for DOM element to be ready
      await new Promise<void>((resolve) => {
        const checkDOM = () => {
          if (gameRef.current) {
            console.log("DOM element ready");
            resolve();
          } else {
            console.log("Waiting for DOM element...");
            setTimeout(checkDOM, 100);
          }
        };
        checkDOM();
      });

      setPhaserReady(true);

      const PhaserClass = (window as any).Phaser;

      class GameScene extends PhaserClass.Scene {
        constructor() {
          super({ key: "GameScene" });
          console.log("GameScene constructor called");
        }

        preload() {
          console.log("GameScene preload called");
        }

        create() {
          console.log("🎮 Phaser scene create() called!");
          sceneRef.current = this;

          const gameWidth = this.cameras.main.width;
          const gameHeight = this.cameras.main.height;

          console.log(`Game dimensions: ${gameWidth}x${gameHeight}`);

          // Create underwater background
          const bgGraphics = this.add.graphics();
          bgGraphics.fillGradientStyle(
            0x4a90e2,
            0x4a90e2,
            0x001f3f,
            0x001f3f,
            1
          );
          bgGraphics.fillRect(0, 0, gameWidth, gameHeight);

          // Setup physics
          this.physics.world.setBounds(0, 0, gameWidth, gameHeight);

          // Mark as loaded
          console.log("✅ Setting gameLoaded to true from scene create()");
          setGameLoaded(true);
          setCurrentQuestion("Get ready to answer the questions!");
        }

        update() {
          // Update bubbles with floating movement
          bubblesRef.current.forEach((bubble) => {
            if (bubble && !bubble.destroyed && bubble.body) {
              const time = this.time.now * 0.001;
              const floatX = Math.sin(time + bubble.container.x * 0.01) * 0.5;
              const floatY = Math.cos(time + bubble.container.y * 0.01) * 0.5;

              bubble.body.setVelocity(
                bubble.body.velocity.x + floatX,
                bubble.body.velocity.y + floatY
              );
            }
          });
        }
      }

      const config = {
        type: PhaserClass.AUTO,
        width: window.innerWidth,
        height: window.innerHeight,
        parent: gameRef.current,
        backgroundColor: "#001f3f",
        scale: {
          mode: PhaserClass.Scale.RESIZE,
          autoCenter: PhaserClass.Scale.CENTER_BOTH,
        },
        physics: {
          default: "arcade",
          arcade: {
            gravity: { x: 0, y: 0 },
            debug: false,
          },
        },
        scene: GameScene,
      };

      console.log("Creating Phaser game instance with config:", config);
      console.log("Parent element:", gameRef.current);

      if (gameRef.current) {
        try {
          gameInstanceRef.current = new PhaserClass.Game(config);
          console.log("✅ Phaser game instance created successfully");

          // Add a timeout fallback in case scene doesn't load
          setTimeout(() => {
            if (!gameLoaded && !sceneRef.current) {
              console.log(
                "⚠️ Scene didn't load after 3 seconds, trying fallback"
              );
              setGameLoaded(true);
              // Try to start without Phaser scene
              setTimeout(() => {
                if (quizQuestions.length > 0) {
                  console.log("Starting game without Phaser scene");
                  processNextQuestion();
                }
              }, 500);
            }
          }, 3000);
        } catch (error) {
          console.error("❌ Error creating Phaser game:", error);
          // Fallback: start without Phaser
          console.log("Starting fallback mode without Phaser");
          setGameLoaded(true);
        }
      } else {
        console.error("❌ No parent element found for Phaser");
      }
    };

    initGame().catch((error) => {
      console.error("❌ Error in initGame:", error);
      // Fallback
      setPhaserReady(true);
      setGameLoaded(true);
    });

    return () => {
      if (gameInstanceRef.current) {
        console.log("🗑️ Destroying Phaser game instance");
        try {
          gameInstanceRef.current.destroy(true);
        } catch (error) {
          console.warn("Error destroying Phaser game:", error);
        }
      }
    };
  }, [isClient]);

  // Start game when everything is ready
  useEffect(() => {
    console.log("Checking if game can start:", {
      phaserReady,
      gameLoaded,
      questionsLength: quizQuestions.length,
      isLoadingQuestions,
      sceneExists: !!sceneRef.current,
    });

    if (
      phaserReady &&
      gameLoaded &&
      !isLoadingQuestions &&
      quizQuestions.length > 0
    ) {
      console.log("Starting the game!");
      setTimeout(() => {
        processNextQuestion();
      }, 1000);
    }
  }, [phaserReady, gameLoaded, isLoadingQuestions, quizQuestions.length]);

  // Show loading state
  if (!isClient || isLoadingQuestions || !phaserReady || !gameLoaded) {
    const status = [];
    if (!isClient) status.push("Client loading");
    if (isLoadingQuestions) status.push("Loading questions");
    if (!phaserReady) status.push("Loading Phaser");
    if (!gameLoaded) status.push("Initializing game");

    return (
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          background: "#001f3f",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontSize: "24px",
        }}
      >
        🌊 Loading Underwater Quiz... 🌊
        <div style={{ fontSize: "16px", marginTop: "20px", color: "#7FDBFF" }}>
          Status: {status.join(", ")}
        </div>
        <div style={{ fontSize: "14px", marginTop: "10px", color: "#7FDBFF" }}>
          Questions: {quizQuestions.length} | Phaser:{" "}
          {phaserReady ? "✅" : "❌"} | Game: {gameLoaded ? "✅" : "❌"}
        </div>
        {questionsError && (
          <div
            style={{ fontSize: "16px", color: "#ff4757", marginTop: "20px" }}
          >
            Error: {questionsError}
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/phaser/3.70.0/phaser.min.js"
        strategy="afterInteractive"
      />

      {/* Game Container */}
      <div
        ref={gameRef}
        className="game-container"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          overflow: "hidden",
          cursor: "none",
          zIndex: 1,
        }}
      />

      {/* UI Component */}
      <BubbleQuizGameUI
        gameState={gameState}
        currentQuestion={currentQuestion}
        gameOverState={gameOverState}
        gameLoaded={gameLoaded}
        getHeartsDisplay={getHeartsDisplay}
        onRestart={restartGame}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />
    </>
  );
}
