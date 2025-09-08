"use client";

// Modified to accept questions as props instead of fetching from API
import { useEffect, useRef, useState } from "react";
import "./styles/module.css";

const PhaserGame = ({
  questions,
  onGameStart,
  onGameEnd,
  onWrongAnswer,
  video,
}) => {
  const gameRef = useRef(null);
  const phaserContainerRef = useRef(null);

  // State for managing loading and errors
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Validate questions on mount
  useEffect(() => {
    if (!questions || questions.length === 0) {
      setError("No questions provided");
      return;
    }

    if (questions.length !== 18) {
      setError(
        `FlipMatch requires exactly 18 questions, got ${questions.length}`
      );
      return;
    }

    // Validate question format
    const invalidQuestion = questions.find((q) => !q.question || !q.answer);
    if (invalidQuestion) {
      setError("Invalid question format: missing question or answer");
      return;
    }

    setError(null);
  }, [questions]);

  // Initialize Phaser game when questions are valid
  useEffect(() => {
    // Only initialize the game if we have valid questions and no error
    if (error || !questions || questions.length !== 18) {
      return;
    }

    const initPhaser = async () => {
      try {
        setIsLoading(true);

        const Phaser = (await import("phaser")).default;
        const { MenuScene } = await import("./scenes/MenuScene");
        const { GameScene } = await import("./scenes/GameScene");
        const { GameOverScene } = await import("./scenes/GameOverScene");

        if (!gameRef.current && phaserContainerRef.current) {
          const config = {
            type: Phaser.AUTO,
            width: 2100,
            height: 1000,
            parent: phaserContainerRef.current,
            backgroundColor: "#2c3e50",
            scale: {
              mode: Phaser.Scale.FIT,
              autoCenter: Phaser.Scale.CENTER_BOTH,
              // Try these additional scale options to prevent margin issues
              expandParent: false,
              fullscreenTarget: false,
            },
            physics: {
              default: "arcade",
              arcade: {
                gravity: { y: 0 },
                debug: false,
              },
            },
            scene: [MenuScene, GameScene, GameOverScene],
            // Add canvas style to override any automatic margins
            canvasStyle: "margin: 0 !important; padding: 0 !important;",
          };

          gameRef.current = new Phaser.Game(config);

          // Force remove any margins that Phaser might add
          setTimeout(() => {
            const canvas = phaserContainerRef.current?.querySelector("canvas");
            if (canvas) {
              canvas.style.margin = "0";
              canvas.style.marginTop = "0";
              canvas.style.padding = "0";
              canvas.style.display = "block";
              canvas.style.position = "relative";
              canvas.style.top = "0";
            }
          }, 100);

          // Pass the provided questions into Phaser's global data manager (Registry)
          gameRef.current.registry.set("questions", questions);

          // Set up game callbacks if provided
          if (onGameStart) {
            gameRef.current.registry.set("onGameStart", onGameStart);
          }
          if (onGameEnd) {
            gameRef.current.registry.set("onGameEnd", onGameEnd);
          }
          if (onWrongAnswer) {
            gameRef.current.registry.set("onWrongAnswer", onWrongAnswer);
          }
        }
      } catch (err) {
        console.error("Error initializing Phaser game:", err);
        setError("Failed to initialize game");
      } finally {
        setIsLoading(false);
      }
    };

    initPhaser();

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [questions, error, onGameStart, onGameEnd, onWrongAnswer]);

  // Show loading state
  if (isLoading) {
    return (
      <div
        style={{
          width: "100%",
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#2c3e50",
          color: "white",
          textAlign: "center",
          margin: 0,
          padding: 0,
        }}
      >
        <div>
          <div style={{ marginBottom: "20px" }}>Loading FlipMatch...</div>
          <div style={{ fontSize: "14px", opacity: 0.7 }}>
            Preparing {questions?.length || 0} question pairs
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div
        style={{
          width: "100%",
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#2c3e50",
          color: "#e74c3c",
          textAlign: "center",
          margin: 0,
          padding: 0,
        }}
      >
        <div>
          <div style={{ marginBottom: "10px", fontSize: "18px" }}>
            Error Loading FlipMatch
          </div>
          <div style={{ fontSize: "14px" }}>{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={phaserContainerRef}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#2c3e50",
        margin: 0,
        padding: 0,
        position: "relative",
        overflow: "hidden",
      }}
      className="phaser-container"
    />
  );
};

export default PhaserGame;
