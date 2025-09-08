import React, { useEffect, useRef, useState } from "react";
import { createGameScene } from "./GameScene";
import { useResponsiveGame } from "./useResponsiveGame";
import TouchControls from "./TouchControls";
import InstructionsModal from "./InstructionsModal";

interface MCQ {
  question: string;
  choices: string[];
  correctAnswer: string;
}

interface TouchControlsType {
  moveLeft: () => void;
  moveRight: () => void;
  stopMoving: () => void;
  shoot: () => void;
  startGame: (scene: Phaser.Scene) => void;
}

interface GameConfig extends Phaser.Types.Core.GameConfig {
  parent?: string | HTMLElement | null;
}

interface RocketDefenderGameProps {
  mcqs: MCQ[];
  onGameStart?: () => void;
  onGameEnd?: (wrongAnswers?: MCQ[]) => void;
}

const RocketDefenderGame: React.FC<RocketDefenderGameProps> = ({
  mcqs,
  onGameStart,
  onGameEnd,
}) => {
  // Refs
  const gameRef = useRef<HTMLDivElement>(null);
  const phaserGameRef = useRef<Phaser.Game | null>(null);
  const touchControlsRef = useRef<TouchControlsType | null>(null);
  const wrongAnswersRef = useRef<MCQ[]>([]);

  const { dimensions, isMobile, isTablet, isDesktop } = useResponsiveGame();

  // States
  const [PhaserModule, setPhaserModule] = useState<
    typeof import("phaser") | null
  >(null);
  const [showInstructions, setShowInstructions] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameInitialized, setGameInitialized] = useState(false);

  // Dynamically import Phaser on the client
  useEffect(() => {
    import("phaser").then((phaser) => {
      setPhaserModule(phaser);
    });
  }, []);

  // Function to store wrong answer
  const handleWrongAnswer = (questionIndex: number) => {
    const currentQuestion = mcqs[questionIndex];
    if (currentQuestion) {
      // Check for duplicates
      const exists = wrongAnswersRef.current.some(
        (q) => q.question === currentQuestion.question
      );

      if (!exists) {
        wrongAnswersRef.current = [...wrongAnswersRef.current, currentQuestion];
      } else {
      }
    } else {
    }
  };

  // Function to handle actual game end
  const handleGameEnd = (gameComplete: boolean) => {
    if (wrongAnswersRef.current.length > 0) {
      onGameEnd?.(wrongAnswersRef.current);
    } else {
      onGameEnd?.([]);
    }
  };

  // Initialize the Phaser game
  useEffect(() => {
    if (
      !mcqs ||
      mcqs.length === 0 ||
      !PhaserModule ||
      phaserGameRef.current ||
      dimensions.width === 0
    ) {
      return;
    }

    // Reset wrong answers for new game
    wrongAnswersRef.current = [];

    // Destroy existing game if dimensions changed significantly
    if (phaserGameRef.current) {
      (phaserGameRef.current as Phaser.Game)?.destroy(true);
      phaserGameRef.current = null;
    }

    const gameScene = createGameScene(mcqs, handleWrongAnswer, handleGameEnd);
    touchControlsRef.current = gameScene.touchControls;

    const config: GameConfig = {
      type: PhaserModule.AUTO,
      width: dimensions.width,
      height: dimensions.height,
      parent: gameRef.current,
      physics: {
        default: "arcade",
        arcade: {
          gravity: { x: 0, y: 300 * dimensions.scale },
          debug: false,
        },
      },
      scene: {
        preload: gameScene.preload,
        create: gameScene.create,
        update: gameScene.update,
      },
      scale: {
        mode: PhaserModule.Scale.FIT,
        autoCenter: PhaserModule.Scale.CENTER_BOTH,
      },
    };

    phaserGameRef.current = new PhaserModule.Game(config);
    setGameInitialized(true);

    return () => {
      if (phaserGameRef.current) {
        phaserGameRef.current.destroy(true);
        phaserGameRef.current = null;
        setGameInitialized(false);
      }
    };
  }, [mcqs, PhaserModule, dimensions]);

  // Start the game
  useEffect(() => {
    if (gameStarted && touchControlsRef.current && phaserGameRef.current) {
      const scene = phaserGameRef.current.scene.scenes[0];
      if (scene) {
        touchControlsRef.current.startGame(scene);
      }
    }
  }, [gameStarted]);

  const handleStartGame = () => {
    setShowInstructions(false);
    setGameStarted(true);
    onGameStart?.();
  };

  // Show loading if no MCQs provided yet
  if (!mcqs || mcqs.length === 0) {
    return (
      <div className="flex justify-center items-center h-full w-full  text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <div className="text-xl">Loading questions...</div>
        </div>
      </div>
    );
  }

  // Responsive container styles
  const getContainerStyles = () => {
    if (isMobile) {
      return {
        width: "100vw",
        height: "100%",
        padding: "0",
        overflow: "hidden",
      };
    } else if (isTablet) {
      return {
        width: "100vw",
        height: "100%",
        padding: "10px",
        overflow: "hidden",
      };
    } else {
      return {
        width: "100vw",
        height: "100%",
        padding: "20px",
        overflow: "hidden",
      };
    }
  };

  const containerStyles = getContainerStyles();

  return (
    <div className="flex justify-center items-center " style={containerStyles}>
      <InstructionsModal
        onStartGame={handleStartGame}
        isVisible={showInstructions}
      />

      <div
        ref={gameRef}
        className="relative"
        style={{
          width: `${dimensions.containerWidth}px`,
          height: `${dimensions.containerHeight}px`,
          maxWidth: "100vw",
          maxHeight: "100%",
        }}
      >
        {touchControlsRef.current && gameInitialized && (
          <TouchControls
            onMoveLeft={touchControlsRef.current.moveLeft}
            onMoveRight={touchControlsRef.current.moveRight}
            onStopMoving={touchControlsRef.current.stopMoving}
            onShoot={touchControlsRef.current.shoot}
            gameWidth={dimensions.width}
            gameHeight={dimensions.height}
          />
        )}

        <div
          id="labels-container"
          className="absolute inset-0 pointer-events-none z-[100]"
        />

        <div
          id="question-card"
          className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-white/95 p-3 rounded-lg font-sans text-black text-center z-[200] shadow-lg"
          style={{
            width: `${Math.min(
              450 * dimensions.scale,
              dimensions.width * 0.9
            )}px`,
            fontSize: `${Math.max(12, 16 * dimensions.scale)}px`,
            top: `${Math.max(8, 10 * dimensions.scale)}px`,
            padding: `${Math.max(8, 12 * dimensions.scale)}px`,
          }}
        />
      </div>

      <style jsx>{`
        :global(.answer-label) {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          display: inline-block;
          color: white;
          background-color: rgba(0, 0, 0, 0.8);
          padding: ${Math.max(4, 6 * dimensions.scale)}px
            ${Math.max(6, 10 * dimensions.scale)}px;
          border-radius: ${Math.max(4, 6 * dimensions.scale)}px;
          font-family: Arial, sans-serif;
          font-size: ${Math.max(10, 14 * dimensions.scale)}px;
          text-align: center;
          pointer-events: none;
          width: ${Math.max(120, 180 * dimensions.scale)}px;
          min-height: ${Math.max(18, 24 * dimensions.scale)}px;
          line-height: 1.2;
          word-wrap: break-word;
          overflow-wrap: break-word;
          hyphens: auto;
          box-sizing: border-box;
          border: 1px solid rgba(255, 255, 255, 0.3);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
        }

        :global(body) {
          overflow: hidden;
          margin: 0;
          padding: 0;
        }

        :global(html) {
          overflow: hidden;
          margin: 0;
          padding: 0;
        }
      `}</style>
    </div>
  );
};

export default RocketDefenderGame;
