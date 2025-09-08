"use client";

import { useState, useEffect, useRef, useCallback } from "react";

const KnifeEducationGame = ({
  questions: externalQuestions,
  onGameEnd,
  onGameStateChange,
}) => {
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 700 });
  const [isMobile, setIsMobile] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const gameStateRef = useRef({
    baseAngle: 0,
    knifeY: 610,
    knifeThrowing: false,
    stuckKnives: [],
    explosionParticles: [],
    explosionActive: false,
    explosionStartTime: 0,
  });

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [showCorrectMessage, setShowCorrectMessage] = useState(false);
  const [answeredQuestions, setAnsweredQuestions] = useState([]);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [lastGameOverQuestion, setLastGameOverQuestion] = useState(null);

  // Questions and loading state
  const [questions, setQuestions] = useState([]);
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [questionsError, setQuestionsError] = useState(null);

  // Wrong answer tracking
  const [wrongAnswers, setWrongAnswers] = useState([]);

  // Handle questions from wrapper
  useEffect(() => {
    if (externalQuestions && externalQuestions.length > 0) {
      setQuestions(externalQuestions);
      setQuestionsLoading(false);
      setQuestionsError(null);
    } else if (externalQuestions && externalQuestions.length === 0) {
      setQuestionsError("No questions provided by the wrapper");
      setQuestionsLoading(false);
    }
  }, [externalQuestions]);

  // Auto-start game when questions are loaded
  useEffect(() => {
    if (
      !questionsLoading &&
      !questionsError &&
      questions.length > 0 &&
      !gameStarted
    ) {
      startGame();
    }
  }, [questionsLoading, questionsError, questions.length, gameStarted]);

  // Report game state changes to wrapper
  useEffect(() => {
    if (onGameStateChange) {
      onGameStateChange(gameStarted && !gameOver && !gameCompleted);
    }
  }, [gameStarted, gameOver, gameCompleted, onGameStateChange]);

  // Handle game end with wrong answers callback
  const handleGameEndWithCallback = useCallback(() => {
    // Call the wrapper's callback with wrong answers
    if (onGameEnd) {
      onGameEnd(wrongAnswers);
    }
  }, [onGameEnd, wrongAnswers]);

  // Track incorrect answers
  const handleIncorrectAnswer = useCallback(
    (question, correctAnswer, userAnswer) => {
      const wrongAnswer = {
        question,
        correctAnswer,
        userAnswer,
      };

      setWrongAnswers((prev) => [...prev, wrongAnswer]);
    },
    []
  );

  const playSound = (soundFile) => {
    if (isMuted) {
      return;
    }
    try {
      const audio = new Audio(`/assets/games/knifegame/${soundFile}`);
      audio.volume = 0.5;
      audio.play().catch((e) => console.error("Sound play failed:", e));
    } catch (e) {
      console.error("Sound not available:", e);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  // Updated TARGET_RADIUS with desktop increase to 105px
  const TARGET_RADIUS = dimensions.width < 600 ? 80 : 105;
  const KNIFE_SPEED = isMobile ? 15 : 35;
  const SPINNER_SPEED = 0.04;
  const TARGET_X = dimensions.width / 2;
  const TARGET_Y = dimensions.height * 0.35;

  useEffect(() => {
    let timeout;
    const updateDimensions = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        const isMobileDevice = windowWidth < 768;

        setIsMobile(isMobileDevice);

        if (isMobileDevice) {
          const width = Math.min(windowWidth - 20, 400);
          const height = Math.min(windowHeight - 150, 600);
          setDimensions({ width, height });
        } else if (windowWidth < 1024) {
          const width = Math.min(windowWidth * 0.8, 450);
          const height = Math.min(windowHeight * 0.8, 650);
          setDimensions({ width, height });
        } else {
          const width = Math.min(windowWidth * 0.6, 500);
          const height = Math.min(windowHeight * 0.8, 700);
          setDimensions({ width, height });
        }
      }, 100);
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    window.addEventListener("orientationchange", updateDimensions);
    return () => {
      window.removeEventListener("resize", updateDimensions);
      window.removeEventListener("orientationchange", updateDimensions);
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      console.error("Failed to get 2D context");
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    canvas.style.width = `${dimensions.width}px`;
    canvas.style.height = `${dimensions.height}px`;
    ctx.scale(dpr, dpr);

    gameStateRef.current.knifeY = dimensions.height - 90;
  }, [dimensions]);

  const startGame = async () => {
    playSound("start-game.mp3");

    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setLives(3);
    setShowCorrectMessage(false);
    setGameCompleted(false);
    setWrongAnswers([]); // Reset wrong answers for new game
    gameStateRef.current = {
      baseAngle: 0,
      knifeY: dimensions.height - 90,
      knifeThrowing: false,
      stuckKnives: [],
      explosionParticles: [],
      explosionActive: false,
      explosionStartTime: 0,
    };
    setCurrentQuestion(
      lastGameOverQuestion ||
        questions[Math.floor(Math.random() * questions.length)]
    );
  };

  const createExplosionParticles = () => {
    const particles = [];
    const colors = [
      "#ff6b35",
      "#f7931e",
      "#ffd23f",
      "#06ffa5",
      "#118ab2",
      "#073b4c",
    ];
    const particleCount = isMobile ? 15 : 35;

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const speed = 3 + Math.random() * 4;
      particles.push({
        x: TARGET_X,
        y: TARGET_Y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 4 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1.0,
        decay: 0.02 + Math.random() * 0.01,
      });
    }

    for (let i = 0; i < 15; i++) {
      particles.push({
        x: TARGET_X + (Math.random() - 0.5) * 40,
        y: TARGET_Y + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        size: 2 + Math.random() * 4,
        color: "#ffffff",
        life: 1.0,
        decay: 0.03 + Math.random() * 0.02,
      });
    }
    return particles;
  };

  const drawKnife = (ctx, x, y, rotation = 0) => {
    const scale = dimensions.width < 600 ? 0.8 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(scale, scale);

    const bladeGradient = ctx.createLinearGradient(-4, -50, 4, -50);
    bladeGradient.addColorStop(0, "#e74c3c");
    bladeGradient.addColorStop(0.5, "#c0392b");
    bladeGradient.addColorStop(1, "#a93226");
    ctx.fillStyle = bladeGradient;
    ctx.fillRect(-4, -50, 8, 50);

    ctx.fillStyle = "#f8c471";
    ctx.fillRect(-2, -45, 2, 40);

    ctx.fillStyle = "#8B4513";
    ctx.fillRect(-6, 0, 12, 25);

    ctx.fillStyle = "#654321";
    ctx.fillRect(-6, 5, 12, 3);
    ctx.fillRect(-6, 15, 12, 3);
    ctx.restore();
  };

  const drawSpinner = (ctx, x, y, radius, angle, question) => {
    if (!question) return;

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, "#9b59b6");
    gradient.addColorStop(1, "#8e44ad");

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = "#6c3483";
    ctx.lineWidth = dimensions.width < 600 ? 6 : 8;
    ctx.stroke();

    const colors = ["#e74c3c", "#f39c12", "#3498db", "#2ecc71"];
    const sectionAngle = (Math.PI * 2) / question.choices.length;

    for (let i = 0; i < question.choices.length; i++) {
      const startAngle = angle + i * sectionAngle;
      const endAngle = angle + (i + 1) * sectionAngle;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, radius - 10, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();

      const textAngle = startAngle + sectionAngle / 2;
      const textRadius = radius - (dimensions.width < 600 ? 30 : 40);
      const textX = x + Math.cos(textAngle) * textRadius;
      const textY = y + Math.sin(textAngle) * textRadius;

      ctx.save();
      ctx.translate(textX, textY);
      ctx.rotate(textAngle + Math.PI / 2);
      ctx.fillStyle = "#fff";
      ctx.font = `bold ${dimensions.width < 600 ? "10px" : "14px"} Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 2;

      const text = question.choices[i];
      const maxLength = dimensions.width < 600 ? 6 : 8;
      if (text.length > maxLength) {
        const words = text.split(" ");
        const line1 = words.slice(0, Math.ceil(words.length / 2)).join(" ");
        const line2 = words.slice(Math.ceil(words.length / 2)).join(" ");
        ctx.fillText(line1, 0, -8);
        ctx.fillText(line2, 0, 8);
      } else {
        ctx.fillText(`${i + 1}: ${text}`, 0, 0);
      }
      ctx.restore();
    }
  };

  const drawExplosionParticles = (ctx, particles) => {
    particles.forEach((particle) => {
      ctx.save();
      ctx.globalAlpha = particle.life;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = particle.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  };

  const checkCollision = (hitAngle, stuckKnives, answersLength) => {
    const threshold = (Math.PI * 2) / (answersLength * 2);
    const normalizedHitAngle =
      ((hitAngle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    for (let stuck of stuckKnives) {
      const normalizedStuckAngle =
        ((stuck.angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      const diff = Math.min(
        Math.abs(normalizedHitAngle - normalizedStuckAngle),
        2 * Math.PI - Math.abs(normalizedHitAngle - normalizedStuckAngle)
      );
      if (diff < threshold) {
        return true;
      }
    }
    return false;
  };

  const getHitSection = (angle, answersLength) => {
    const normalizedAngle =
      ((angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    return Math.floor(normalizedAngle / ((Math.PI * 2) / answersLength));
  };

  const getNextQuestion = (current) => {
    const availableQuestions = questions.filter(
      (q) =>
        q.question !== current?.question &&
        !answeredQuestions.includes(q.question)
    );
    return availableQuestions.length > 0
      ? availableQuestions[
          Math.floor(Math.random() * availableQuestions.length)
        ]
      : null;
  };

  const triggerExplosion = () => {
    const gameState = gameStateRef.current;
    gameState.explosionParticles = createExplosionParticles();
    gameState.explosionActive = true;
    gameState.explosionStartTime = Date.now();

    playSound("correct-answer.mp3");
    setShowCorrectMessage(true);

    setTimeout(() => {
      setShowCorrectMessage(false);
      gameState.explosionActive = false;
      gameState.explosionParticles = [];
      gameState.stuckKnives = [];
      setAnsweredQuestions((prev) => [...prev, currentQuestion.question]);
      if (answeredQuestions.length + 1 >= questions.length) {
        setGameCompleted(true);
        playSound("congratulations.mp3");
        // Call wrapper callback when game completed
        setTimeout(() => {
          handleGameEndWithCallback();
        }, 500);
      } else {
        const nextQuestion = getNextQuestion(currentQuestion);
        if (nextQuestion) {
          setCurrentQuestion(nextQuestion);
        } else {
          setGameCompleted(true);
          playSound("congratulations.mp3");
          // Call wrapper callback when game completed
          setTimeout(() => {
            handleGameEndWithCallback();
          }, 500);
        }
      }
    }, 2000);
  };

  const handleAnswer = (selectedAnswer) => {
    if (selectedAnswer === currentQuestion.correctAnswer) {
      setScore((prev) => prev + 10);
      triggerExplosion();
    } else {
      // Record wrong answer
      handleIncorrectAnswer(
        currentQuestion.question,
        currentQuestion.correctAnswer,
        selectedAnswer
      );

      playSound("life-reduce.mp3");
      setLives((prev) => {
        const newLives = prev - 1;
        if (newLives <= 0) {
          setGameOver(true);
          setLastGameOverQuestion(currentQuestion);
          playSound("game-over.mp3");
          // Call wrapper callback when game over
          setTimeout(() => {
            handleGameEndWithCallback();
          }, 500);
        }
        return newLives;
      });
    }
  };

  const throwKnife = () => {
    if (
      !gameStateRef.current.knifeThrowing &&
      !gameOver &&
      !gameStateRef.current.explosionActive &&
      gameStarted &&
      !gameCompleted
    ) {
      // Debug log to check mute state
      playSound("throw-knife.mp3");
      gameStateRef.current.knifeThrowing = true;
      if ("vibrate" in navigator) {
        navigator.vibrate(50);
      }
    }
  };

  const restartGame = async () => {
    setScore(0);
    setLives(3);
    setGameOver(false);
    setGameCompleted(false);
    setShowCorrectMessage(false);
    setAnsweredQuestions([]);
    setGameStarted(false);
    setLastGameOverQuestion(null);
    setWrongAnswers([]); // Reset wrong answers
    gameStateRef.current = {
      baseAngle: 0,
      knifeY: dimensions.height - 90,
      knifeThrowing: false,
      stuckKnives: [],
      explosionParticles: [],
      explosionActive: false,
      explosionStartTime: 0,
    };
    setCurrentQuestion(null);

    // Auto-restart the game
    setTimeout(() => {
      startGame();
    }, 100);
  };

  useEffect(() => {
    if (!gameStarted || gameOver || gameCompleted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const gameLoop = () => {
      if (!gameStarted || gameOver || gameCompleted) return;

      const gameState = gameStateRef.current;
      const time = Date.now() * 0.001;

      const gradient = ctx.createLinearGradient(0, 0, 0, dimensions.height);
      gradient.addColorStop(
        0,
        `hsl(${240 + Math.sin(time) * 20}, 70%, ${
          60 + Math.sin(time * 0.5) * 10
        }%)`
      );
      gradient.addColorStop(
        1,
        `hsl(${280 + Math.cos(time * 0.7) * 20}, 70%, ${
          40 + Math.cos(time * 0.3) * 10
        }%)`
      );
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, dimensions.width, dimensions.height);

      gameState.baseAngle += SPINNER_SPEED;

      if (currentQuestion) {
        ctx.fillStyle = "#ffffff";
        ctx.font = `bold ${dimensions.width < 600 ? "14px" : "18px"} Arial`;
        ctx.textAlign = "center";
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 3;

        const maxWidth = dimensions.width - 40;
        const words = currentQuestion.question.split(" ");
        let line = "";
        let y = dimensions.height * 0.1;

        for (let i = 0; i < words.length; i++) {
          const testLine = line + words[i] + " ";
          const metrics = ctx.measureText(testLine);
          const testWidth = metrics.width;

          if (testWidth > maxWidth && i > 0) {
            ctx.fillText(line, TARGET_X, y);
            line = words[i] + " ";
            y += dimensions.width < 600 ? 18 : 22;
          } else {
            line = testLine;
          }
        }
        ctx.fillText(line, TARGET_X, y);
        ctx.shadowBlur = 0;
      }

      if (!gameState.explosionActive) {
        const sortedKnives = [...gameState.stuckKnives].sort(
          (a, b) => a.zIndex - b.zIndex
        );
        sortedKnives.forEach((knifeData) => {
          const stuckAngle = knifeData.angle + gameState.baseAngle;
          const x = TARGET_X + Math.cos(stuckAngle) * (TARGET_RADIUS - 2);
          const y = TARGET_Y + Math.sin(stuckAngle) * (TARGET_RADIUS - 2);
          drawKnife(ctx, x, y, stuckAngle - Math.PI / 2);
        });

        drawSpinner(
          ctx,
          TARGET_X,
          TARGET_Y,
          TARGET_RADIUS,
          gameState.baseAngle,
          currentQuestion
        );
      }

      if (
        gameState.explosionActive &&
        gameState.explosionParticles.length > 0
      ) {
        gameState.explosionParticles = gameState.explosionParticles.filter(
          (particle) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= particle.decay;
            particle.vy += 0.1;
            return particle.life > 0;
          }
        );

        drawExplosionParticles(ctx, gameState.explosionParticles);

        const explosionTime = Date.now() - gameState.explosionStartTime;
        if (explosionTime < 500) {
          const alpha = Math.max(0, 0.3 - (explosionTime / 500) * 0.3);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(TARGET_X, TARGET_Y, TARGET_RADIUS * 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (gameState.knifeThrowing) {
        gameState.knifeY -= KNIFE_SPEED;

        if (gameState.knifeY <= TARGET_Y + TARGET_RADIUS) {
          const hitAngle =
            (-gameState.baseAngle + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI);
          const hitSection = getHitSection(
            hitAngle,
            currentQuestion.choices.length
          );
          const selectedAnswer = currentQuestion.choices[hitSection];

          const sectionAngle = (Math.PI * 2) / currentQuestion.choices.length;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(TARGET_X, TARGET_Y);
          ctx.arc(
            TARGET_X,
            TARGET_Y,
            TARGET_RADIUS - 10,
            hitSection * sectionAngle,
            (hitSection + 1) * sectionAngle
          );
          ctx.closePath();
          ctx.fillStyle = "rgba(255, 255, 0, 0.5)";
          ctx.fill();
          ctx.restore();

          if (
            checkCollision(
              hitAngle,
              gameState.stuckKnives,
              currentQuestion.choices.length
            )
          ) {
            playSound("life-reduce.mp3");
            setLives((prev) => {
              const newLives = prev - 1;
              if (newLives <= 0) {
                setGameOver(true);
                setLastGameOverQuestion(currentQuestion);
                playSound("game-over.mp3");
                // Call wrapper callback when game over due to collision
                setTimeout(() => {
                  handleGameEndWithCallback();
                }, 500);
              }
              return newLives;
            });
          } else {
            gameState.stuckKnives.push({
              angle: hitAngle,
              section: selectedAnswer,
              zIndex: gameState.stuckKnives.length,
            });
            handleAnswer(selectedAnswer);
          }

          gameState.knifeThrowing = false;
          gameState.knifeY = dimensions.height - 90;
        }
      }

      if (!gameState.knifeThrowing) {
        const pulse = 1 + Math.sin(time * 8) * 0.1;
        ctx.save();
        ctx.scale(pulse, pulse);
        drawKnife(ctx, TARGET_X / pulse, gameState.knifeY / pulse, 0);
        ctx.restore();
      } else {
        drawKnife(ctx, TARGET_X, gameState.knifeY, 0);
      }

      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    animationFrameRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [currentQuestion, gameOver, dimensions, gameStarted, gameCompleted]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.code === "Space" && gameStarted && !gameCompleted) {
        e.preventDefault();
        throwKnife();
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [gameStarted, gameCompleted]);

  const handleInteraction = (e) => {
    if (gameStarted && !gameCompleted) {
      e.preventDefault();
      if (e.type === "click" && e.pointerType === "touch") return;
      throwKnife();
    }
  };

  // Loading state
  if (questionsLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full bg-gradient-to-br from-purple-600 via-blue-500 to-purple-800 p-4">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center text-white shadow-2xl border border-white/20 max-w-md mx-auto">
          <div className="text-6xl mb-6 animate-bounce">🔪</div>
          <h1 className="text-4xl font-bold mb-6 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            Loading Questions...
          </h1>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400 mx-auto"></div>
        </div>
      </div>
    );
  }

  // Error state
  if (questionsError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full bg-gradient-to-br from-red-600 via-red-500 to-red-800 p-4">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center text-white shadow-2xl border border-white/20 max-w-md mx-auto">
          <div className="text-6xl mb-6">❌</div>
          <h1 className="text-2xl font-bold mb-4">Error Loading Questions</h1>
          <p className="text-red-200 mb-6">{questionsError}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-lg transition-all duration-200 transform hover:scale-105 font-bold shadow-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Game completed state
  if (gameCompleted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full bg-gradient-to-br from-purple-600 via-blue-500 to-purple-800 p-4">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center text-white shadow-2xl border border-white/20 max-w-md mx-auto">
          <div className="text-6xl mb-6 animate-bounce">🎉</div>
          <h1 className="text-4xl font-bold mb-6 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            Congratulations!
          </h1>
          <p className="text-xl mb-4">
            You have completed all {questions.length} questions!
          </p>
          <p className="text-lg mb-6">
            Final Score:{" "}
            <span className="font-bold text-yellow-400">{score}</span>
          </p>
          <button
            onClick={restartGame}
            className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white px-8 py-4 rounded-xl transition-all duration-300 transform hover:scale-105 font-bold text-lg shadow-lg border-2 border-white/20"
          >
            🎮 Play Again
          </button>
        </div>
      </div>
    );
  }

  // Main game UI
  return (
    <div className="flex flex-col items-center justify-center min-h-full bg-gradient-to-br from-purple-600 via-blue-500 to-purple-800 p-2">
      <div
        className={`flex ${
          isMobile ? "flex-wrap justify-center gap-2" : "gap-4"
        } mb-4 text-white`}
      >
        <button
          onClick={toggleMute}
          className="bg-black/20 backdrop-blur-sm rounded-full p-2 text-white hover:bg-black/30 transition-all duration-200 border border-white/20"
          aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
        >
          <div className={isMobile ? "text-base" : "text-lg"}>
            {isMuted ? "🔇" : "🔊"}
          </div>
        </button>
        <div
          className={`bg-black/20 backdrop-blur-sm rounded-full px-3 py-1 border border-white/20 ${
            isMobile ? "text-sm" : ""
          }`}
        >
          💰 Score: {score}
        </div>
        <div
          className={`flex gap-1 bg-black/20 backdrop-blur-sm rounded-full px-3 py-1 border border-white/20 ${
            isMobile ? "text-sm" : ""
          }`}
        >
          {[...Array(3)].map((_, i) => (
            <span key={i} className={isMobile ? "text-base" : "text-lg"}>
              {i < lives ? "❤️" : "🤍"}
            </span>
          ))}
        </div>
        <div
          className={`bg-black/20 backdrop-blur-sm rounded-full px-3 py-1 border border-white/20 ${
            isMobile ? "text-sm" : ""
          }`}
        >
          ❓ Questions: {answeredQuestions.length + 1}/{questions.length}
        </div>
      </div>

      <div
        className="relative flex items-center justify-center w-full"
        ref={containerRef}
      >
        <canvas
          ref={canvasRef}
          width={dimensions.width}
          height={dimensions.height}
          onClick={handleInteraction}
          onTouchStart={handleInteraction}
          className="border-2 border-white/30 rounded-lg shadow-2xl cursor-pointer"
          style={{ touchAction: "none", maxWidth: "100vw", maxHeight: "100vh" }}
          role="application"
          aria-label="Knife Quiz Game: Press Space or click to throw a knife at the spinning wheel to select an answer"
        />

        {showCorrectMessage && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center animate-bounce">
              <div
                className={`${
                  isMobile ? "text-4xl" : "text-6xl"
                } mb-2 animate-spin`}
              >
                🎉
              </div>
              <div
                className={`text-white ${
                  isMobile ? "text-lg" : "text-2xl"
                } font-bold bg-gradient-to-r from-green-400 to-green-600 px-4 py-2 rounded-full shadow-lg animate-pulse border-2 border-green-300`}
              >
                ✅ Correct! +10 Points!
              </div>
            </div>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center rounded-lg backdrop-blur-sm">
            <div
              className={`bg-white p-6 rounded-xl text-center shadow-2xl border-4 border-red-500 ${
                isMobile ? "mx-4" : ""
              }`}
            >
              <div className={`${isMobile ? "text-4xl" : "text-6xl"} mb-4`}>
                💀
              </div>
              <h2
                className={`${
                  isMobile ? "text-2xl" : "text-3xl"
                } font-bold text-red-600 mb-4`}
              >
                Game Over!
              </h2>
              <p
                className={`text-gray-700 mb-2 ${
                  isMobile ? "text-lg" : "text-xl"
                }`}
              >
                Final Score:{" "}
                <span className="font-bold text-blue-600">{score}</span>
              </p>
              <p className={`text-gray-600 mb-6 ${isMobile ? "text-sm" : ""}`}>
                Questions Answered: {answeredQuestions.length}/
                {questions.length}
              </p>
              <button
                onClick={restartGame}
                className={`bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white ${
                  isMobile ? "px-6 py-2 text-base" : "px-8 py-3 text-lg"
                } rounded-lg transition-all duration-200 transform hover:scale-105 font-bold shadow-lg`}
              >
                🎮 Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KnifeEducationGame;
