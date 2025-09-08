"use client";
import React from "react";
import SnakeGameUI from "./SnakeGameUI";
import SnakeGameLogic from "./SnakeGameLogic";
import "./SnakeGameStyles.css";

interface Question {
  question: string;
  choices: string[];
  correctAnswer: string;
  answers?: string[]; // For compatibility
}

interface SnakeGameProps {
  customQuestions?: Question[];
  onGameStart?: () => void;
  onGameEnd?: () => void;
  onWrongAnswer?: (question: Question) => void;
  topic?: string;
}

export default function SnakeGame(props: SnakeGameProps = {}) {
  return (
    <div className="app-container">
      <div className="stars-background" />
      <SnakeGameLogic {...props}>
        <SnakeGameUI />
      </SnakeGameLogic>
    </div>
  );
}
