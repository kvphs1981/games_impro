import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export function useMcqState(gameState, mcqData, gameSession) {
  const [currentMcqIndex, setCurrentMcqIndex] = useState(0);
  const [actualQuestionIndex, setActualQuestionIndex] = useState(0);
  const [showQuestion, setShowQuestion] = useState(false);
  const [showChoices, setShowChoices] = useState(false);
  const [choiceFlashes, setChoiceFlashes] = useState({
    0: "",
    1: "",
    2: "",
    3: "",
    4: "",
  });
  const [distanceTraveled, setDistanceTraveled] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [showHeartBreak, setShowHeartBreak] = useState(false);
  const [completedAllQuestions, setCompletedAllQuestions] = useState(false);
  const [questionsAnsweredInSession, setQuestionsAnsweredInSession] =
    useState(0);

  const distanceThreshold = 100;

  const getCircularIndex = useCallback(
    (offset) => {
      if (!mcqData || mcqData.length === 0) return 0;
      return (gameSession.startIndex + offset) % mcqData.length;
    },
    [mcqData, gameSession.startIndex]
  );

  useEffect(() => {
    if (gameState === "playing") {
      setCurrentMcqIndex(0);
      setActualQuestionIndex(gameSession.startIndex);
      setQuestionsAnsweredInSession(0);
      setDistanceTraveled(0);
      setShowChoices(false);
      setShowQuestion(true);
      setChoiceFlashes({ 0: "", 1: "", 2: "", 3: "", 4: "" });
      setHearts(3);
      setShowHeartBreak(false);
      setCompletedAllQuestions(false);
    } else if (gameState === "loading") {
      setShowQuestion(false);
      setShowChoices(false);
    } else {
      setShowQuestion(false);
      setShowChoices(false);
    }
  }, [gameState, gameSession.startIndex]);

  useEffect(() => {
    if (mcqData && mcqData.length > 0) {
      setActualQuestionIndex(getCircularIndex(currentMcqIndex));
    }
  }, [currentMcqIndex, getCircularIndex, mcqData]);

  return {
    currentMcqIndex,
    setCurrentMcqIndex,
    actualQuestionIndex,
    showQuestion,
    setShowQuestion,
    showChoices,
    setShowChoices,
    choiceFlashes,
    setChoiceFlashes,
    distanceTraveled,
    setDistanceTraveled,
    distanceThreshold,
    hearts,
    setHearts,
    showHeartBreak,
    setShowHeartBreak,
    completedAllQuestions,
    setCompletedAllQuestions,
    questionsAnsweredInSession,
    setQuestionsAnsweredInSession,
    getCircularIndex,
  };
}

export default function McqSystem({
  gameState,
  boyRef,
  onScoreUpdate,
  mcqData,
  mcqState,
  onGameStateChange,
  isLoading,
  gameSession,
  onWrongAnswer, // New prop to handle wrong answers
}) {
  const [questionAnswered, setQuestionAnswered] = useState(false);
  const { camera } = useThree();

  const {
    currentMcqIndex,
    setCurrentMcqIndex,
    actualQuestionIndex,
    showQuestion,
    setShowQuestion,
    showChoices,
    setShowChoices,
    choiceFlashes,
    setChoiceFlashes,
    distanceTraveled,
    setDistanceTraveled,
    distanceThreshold,
    hearts,
    setHearts,
    showHeartBreak,
    setShowHeartBreak,
    completedAllQuestions,
    setCompletedAllQuestions,
    questionsAnsweredInSession,
    setQuestionsAnsweredInSession,
    getCircularIndex,
  } = mcqState;

  const choiceRefs = useRef([]);
  const gameStateRef = useRef(gameState);
  const isLoadingRef = useRef(isLoading);
  const lastCollisionTime = useRef(0);
  const choicesSpawned = useRef(false);
  const distanceAccumulator = useRef(0);
  const frameCount = useRef(0);
  const lastDistanceUpdate = useRef(0);
  const COLLISION_COOLDOWN = 1000;
  const DISTANCE_UPDATE_THRESHOLD = 1;

  const lanePositions = [-9, -6, -3];
  const choiceSpawnDistance = -75;
  const choiceDespawnDistance = 30;

  const choiceObjects = useMemo(() => {
    if (
      !mcqData ||
      mcqData.length === 0 ||
      actualQuestionIndex >= mcqData.length
    )
      return [];

    const currentMcq = mcqData[actualQuestionIndex];
    const numChoices = currentMcq.answers ? currentMcq.answers.length : 3;
    const actualChoices = Math.min(numChoices, 3);

    return Array.from({ length: actualChoices }, (_, index) => {
      const geometry = new THREE.BoxGeometry(2, 1, 1);
      const material = new THREE.MeshBasicMaterial({
        color: 0x4285f4,
        transparent: true,
        opacity: 0.8,
      });
      const mesh = new THREE.Mesh(geometry, material);

      mesh.position.set(lanePositions[index], 0.5, choiceSpawnDistance);
      mesh.visible = false;

      return {
        id: index,
        mesh,
        active: false,
        geometry,
        material,
        fixedX: lanePositions[index],
      };
    });
  }, [mcqData, actualQuestionIndex]);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    isLoadingRef.current = isLoading;
  }, [isLoading]);

  useEffect(() => {
    if (gameState === "playing") {
      setQuestionAnswered(false);
      choicesSpawned.current = false;
      lastCollisionTime.current = 0;
      distanceAccumulator.current = 0;
      lastDistanceUpdate.current = 0;
      frameCount.current = 0;

      choiceObjects.forEach((choice) => {
        if (choice.mesh) {
          choice.mesh.visible = false;
          choice.active = false;
        }
      });
    }
  }, [gameState, choiceObjects]);

  useEffect(() => {
    if (showQuestion && gameState === "playing") {
      distanceAccumulator.current = 0;
      lastDistanceUpdate.current = 0;
      setDistanceTraveled(0);
    }
  }, [showQuestion, gameState, currentMcqIndex]);

  useEffect(() => {
    return () => {
      choiceObjects.forEach((choice) => {
        if (choice.geometry) choice.geometry.dispose();
        if (choice.material) choice.material.dispose();
      });
    };
  }, [choiceObjects]);

  const checkChoiceCollision = useCallback(
    (boyPos, choiceMesh, choiceIndex) => {
      if (!choiceMesh || !boyPos) return false;

      const boyLaneIndex = getBoyLaneIndex(boyPos.x);
      if (boyLaneIndex !== choiceIndex) return false;

      const dz = Math.abs(boyPos.z - choiceMesh.position.z);
      const dy = Math.abs(boyPos.y - choiceMesh.position.y);

      return dz < 2 && dy < 1.5;
    },
    []
  );

  const getBoyLaneIndex = useCallback((boyX) => {
    if (boyX < -7.5) return 0;
    else if (boyX > -4.5) return 2;
    else return 1;
  }, []);

  const handleChoiceSelection = useCallback(
    (selectedIndex) => {
      if (
        questionAnswered ||
        actualQuestionIndex >= mcqData.length ||
        !mcqData[actualQuestionIndex]
      )
        return;

      const currentMcq = mcqData[actualQuestionIndex];
      const selectedAnswer = currentMcq.answers[selectedIndex];
      const isCorrect = selectedAnswer === currentMcq.correctAnswer;
      let newHearts = hearts;

      const newSessionCount = questionsAnsweredInSession + 1;
      setQuestionsAnsweredInSession(newSessionCount);

      onScoreUpdate((prevScore) => prevScore + (isCorrect ? 100 : -100));

      // Track wrong answer
      if (!isCorrect && onWrongAnswer) {
        const wrongQuestion = {
          question: currentMcq.question,
          choices: currentMcq.answers,
          correctAnswer: currentMcq.correctAnswer,
        };
        onWrongAnswer(wrongQuestion);
      }

      if (!isCorrect) {
        newHearts = hearts - 1;
        setHearts(newHearts);

        setShowHeartBreak(true);
        setTimeout(() => setShowHeartBreak(false), 2000);
      }

      const newFlashes = { 0: "", 1: "", 2: "", 3: "", 4: "" };
      const correctIndex = currentMcq.answers.findIndex(
        (answer) => answer === currentMcq.correctAnswer
      );

      if (isCorrect) {
        newFlashes[selectedIndex] = "correct";
      } else {
        newFlashes[selectedIndex] = "wrong";
        if (correctIndex !== -1) {
          newFlashes[correctIndex] = "correct";
        }
      }

      setChoiceFlashes(newFlashes);
      setQuestionAnswered(true);

      choiceObjects.forEach((choice) => {
        if (choice.mesh) {
          choice.mesh.visible = false;
          choice.active = false;
        }
      });

      setTimeout(() => {
        setChoiceFlashes({ 0: "", 1: "", 2: "", 3: "", 4: "" });
        setShowChoices(false);
        setQuestionAnswered(false);
        choicesSpawned.current = false;

        if (newHearts <= 0) {
          onGameStateChange("gameOver", "hearts", newSessionCount);
          return;
        }

        if (newSessionCount >= 10) {
          setCompletedAllQuestions(true);
          onGameStateChange("gameOver", "completed", newSessionCount);
          return;
        }

        const nextRelativeIndex = currentMcqIndex + 1;
        setCurrentMcqIndex(nextRelativeIndex);
        distanceAccumulator.current = 0;
        lastDistanceUpdate.current = 0;
        setDistanceTraveled(0);

        setTimeout(() => {
          if (gameStateRef.current === "playing") {
            setShowQuestion(true);
          }
        }, 800);
      }, 1500);
    },
    [
      questionAnswered,
      actualQuestionIndex,
      mcqData,
      onScoreUpdate,
      choiceObjects,
      hearts,
      onGameStateChange,
      setHearts,
      setShowHeartBreak,
      completedAllQuestions,
      currentMcqIndex,
      questionsAnsweredInSession,
      setQuestionsAnsweredInSession,
      setDistanceTraveled,
      onWrongAnswer, // Add to dependencies
    ]
  );

  useFrame((_, delta) => {
    frameCount.current++;

    if (isLoadingRef.current) {
      return;
    }

    if (gameStateRef.current !== "playing") {
      return;
    }

    if (!boyRef?.current) {
      return;
    }

    if (!mcqData?.length) {
      return;
    }

    if (completedAllQuestions) {
      return;
    }

    const currentTime = Date.now();

    if (showQuestion && !questionAnswered) {
      const forwardSpeed = 10;
      const distanceIncrement = forwardSpeed * delta;

      distanceAccumulator.current += distanceIncrement;
      const newDistance = Math.min(
        distanceAccumulator.current,
        distanceThreshold
      );

      if (
        Math.abs(newDistance - lastDistanceUpdate.current) >=
          DISTANCE_UPDATE_THRESHOLD ||
        newDistance >= distanceThreshold
      ) {
        lastDistanceUpdate.current = newDistance;
        setDistanceTraveled(newDistance);
      }
    }

    if (
      distanceTraveled >= distanceThreshold &&
      !choicesSpawned.current &&
      showQuestion
    ) {
      setShowChoices(true);
      setShowQuestion(false);
      choicesSpawned.current = true;

      choiceObjects.forEach((choice) => {
        if (choice.mesh) {
          choice.mesh.position.set(
            choice.fixedX,
            0.5,
            boyRef.current.position.z + choiceSpawnDistance
          );
          choice.mesh.visible = true;
          choice.active = true;
        }
      });
    }

    if (showChoices && choicesSpawned.current) {
      const forwardSpeed = 10;
      choiceObjects.forEach((choice, index) => {
        if (choice.mesh && choice.active) {
          choice.mesh.position.z += forwardSpeed * delta;
          choice.mesh.position.x = choice.fixedX;

          if (
            !questionAnswered &&
            currentTime - lastCollisionTime.current > COLLISION_COOLDOWN &&
            checkChoiceCollision(boyRef.current.position, choice.mesh, index)
          ) {
            lastCollisionTime.current = currentTime;
            handleChoiceSelection(index);
          }

          if (
            choice.mesh.position.z >
            boyRef.current.position.z + choiceDespawnDistance
          ) {
            choice.mesh.visible = false;
            choice.active = false;
          }
        }
      });
    }
  });

  return (
    <>
      {choiceObjects.map((choice, index) => (
        <primitive key={index} object={choice.mesh} />
      ))}
    </>
  );
}

export function HeartsDisplay({ hearts }) {
  return (
    <div
      style={{
        position: "absolute",
        top: "50px",
        left: "20px",
        zIndex: 1000,
        display: "flex",
        gap: "10px",
        fontSize: "30px",
      }}
    >
      {[...Array(3)].map((_, index) => (
        <span
          key={index}
          style={{
            color: index < hearts ? "#ff4757" : "#ddd",
            textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
            transition: "all 0.3s ease",
            opacity: index < hearts ? 1 : 0.3,
            transform: index < hearts ? "scale(1)" : "scale(0.8)",
          }}
        >
          ❤️
        </span>
      ))}
    </div>
  );
}

export function HeartBreakAnimation({ show }) {
  if (!show) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 2000,
        fontSize: "100px",
        animation: "heartBreak 2s ease-out",
        pointerEvents: "none",
      }}
    >
      💔
      <style>{`
        @keyframes heartBreak {
          0% { 
            transform: translate(-50%, -50%) scale(0.5);
            opacity: 0;
          }
          20% {
            transform: translate(-50%, -50%) scale(1.5);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -50%) scale(1) translateY(-50px);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

export function McqUI({
  gameState,
  mcqData,
  currentMcqIndex,
  showQuestion,
  showChoices,
  choiceFlashes,
  distanceTraveled,
  distanceThreshold,
  completedAllQuestions,
  gameSession,
  previousWrongAnswersCount = 0, // New prop
}) {
  if (gameState !== "playing" || !mcqData.length || completedAllQuestions) {
    return null;
  }

  const actualQuestionIndex =
    (gameSession.startIndex + currentMcqIndex) % mcqData.length;
  const currentMcq = mcqData[actualQuestionIndex];
  const progress = Math.min((distanceTraveled / distanceThreshold) * 100, 100);

  // Check if current question is from previous wrong answers
  const isFromPreviousAttempt = currentMcqIndex < previousWrongAnswersCount;

  if (!currentMcq || !currentMcq.answers) {
    return null;
  }

  return (
    <>
      {showQuestion && (
        <div
          style={{
            position: "absolute",
            top: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: isFromPreviousAttempt
              ? "rgba(255, 165, 0, 0.9)" // Orange background for previous wrong answers
              : "rgba(0, 0, 0, 0.8)",
            color: "white",
            padding: "20px",
            maxWidth: "80%",
            textAlign: "center",
            zIndex: 1000,
            overflow: "hidden",
            border: isFromPreviousAttempt
              ? "2px solid #ff8c00"
              : "2px solid #4285f4",
          }}
          className="rounded-tl-[30px]"
        >
          <div
            style={{
              position: "absolute",
              top: "-5px",
              left: "-5px",
              width: "50px",
              height: "50px",
              backgroundColor: "transparent",
              borderRadius: "50%",
            }}
          >
            <h3
              style={{
                margin: "0 0 10px ",
                fontSize: "18px",
                position: "absolute",
                top: "7px",
                left: "7px",
                width: "35px",
                height: "35px",
                borderRadius: "100px",
                backgroundColor: "black",
              }}
              className="flex items-center justify-center "
            >
              {currentMcqIndex + 1}
              {isFromPreviousAttempt && (
                <span
                  style={{
                    display: "block",
                    fontSize: "12px",
                    color: "#fff3cd",
                    marginTop: "2px",
                  }}
                >
                  🔄 From previous attempt
                </span>
              )}
            </h3>{" "}
          </div>
          <p style={{ margin: "0 0 0 20px", fontSize: "16px" }}>
            {currentMcq.question}
          </p>

          <div
            style={{
              marginTop: "15px",
              backgroundColor: "rgba(255, 255, 255, 0.3)",
              borderRadius: "10px",
              height: "8px",
              overflow: "hidden",
              border: "1px solid rgba(255, 255, 255, 0.5)",
            }}
          >
            <div
              style={{
                backgroundColor: isFromPreviousAttempt ? "#ff8c00" : "#4285f4",
                height: "100%",
                width: `${Math.max(progress, 0)}%`,
                transition: "width 0.1s ease",
                minWidth: progress > 0 ? "1px" : "0px",
                boxShadow:
                  progress > 0
                    ? `0 0 4px ${
                        isFromPreviousAttempt
                          ? "rgba(255, 140, 0, 0.8)"
                          : "rgba(66, 133, 244, 0.8)"
                      }`
                    : "none",
              }}
            />
          </div>

          <small style={{ display: "block", marginTop: "5px", opacity: 0.8 }}>
            {Math.round(distanceTraveled)}m / {distanceThreshold}m
          </small>
        </div>
      )}

      {showChoices && (
        <div
          style={{
            position: "absolute",
            bottom: "100px",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: "20px",
            zIndex: 1000,
          }}
        >
          {currentMcq.answers.slice(0, 3).map((answer, index) => {
            const flashClass = choiceFlashes[index];
            let backgroundColor = isFromPreviousAttempt
              ? "rgba(255, 165, 0, 0.9)"
              : "rgba(66, 133, 244, 0.9)";

            if (flashClass === "correct") {
              backgroundColor = "rgba(52, 168, 83, 0.9)";
            } else if (flashClass === "wrong") {
              backgroundColor = "rgba(234, 67, 53, 0.9)";
            }

            return (
              <div
                key={index}
                style={{
                  backgroundColor,
                  color: "white",
                  padding: "15px 20px",
                  borderRadius: "8px",
                  minWidth: "120px",
                  textAlign: "center",
                  border: "2px solid rgba(255, 255, 255, 0.3)",
                  transition: "all 0.3s ease",
                  transform: flashClass ? "scale(1.05)" : "scale(1)",
                  boxShadow: flashClass
                    ? "0 0 20px rgba(255, 255, 255, 0.5)"
                    : "none",
                }}
              >
                <div
                  style={{
                    fontSize: "14px",
                    marginTop: "5px",
                    fontWeight: "bold",
                  }}
                >
                  {answer}
                </div>
                <div style={{ fontSize: "12px" }}>Lane {index + 1}</div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
