import { useState, useCallback, useRef, MutableRefObject } from "react";
import { Question, GameState } from "../types/gameTypes";

export interface QuestionGenerationOptions {
  topic?: string;
  difficulty?: "easy" | "medium" | "hard";
  category?: string;
  count?: number;
}

export interface QuestionServiceState {
  isLoading: boolean;
  error: string | null;
  lastGenerated: Date | null;
  currentTopic: string;
  currentDifficulty: string;
}

// Interface for API response question format
interface ApiQuestionResponse {
  question: string;
  correct: string;
  options: string[];
}

export interface UseQuestionsReturn {
  // State
  questionState: QuestionServiceState;

  // Functions
  generateQuestions: (
    options?: QuestionGenerationOptions
  ) => Promise<Question[]>;
  loadQuestionsToGame: (
    gameStateRef: MutableRefObject<GameState>,
    options?: QuestionGenerationOptions
  ) => Promise<void>;
  refreshQuestions: () => Promise<Question[]>;
  clearError: () => void;

  // Presets
  generateEasyQuestions: () => Promise<Question[]>;
  generateMediumQuestions: () => Promise<Question[]>;
  generateHardQuestions: () => Promise<Question[]>;
  generateTopicQuestions: (topic: string) => Promise<Question[]>;
}

export const useQuestions = (): UseQuestionsReturn => {
  const [questionState, setQuestionState] = useState<QuestionServiceState>({
    isLoading: false,
    error: null,
    lastGenerated: null,
    currentTopic: "general knowledge",
    currentDifficulty: "medium",
  });

  // Keep track of last options for refresh functionality
  const lastOptionsRef = useRef<QuestionGenerationOptions>({});

  /**
   * Main function to generate questions from API
   */
  const generateQuestions = useCallback(
    async (options: QuestionGenerationOptions = {}): Promise<Question[]> => {
      const finalOptions = {
        topic: "general knowledge",
        difficulty: "medium" as const,
        category: "mixed",
        count: 10,
        ...options,
      };

      // Store options for refresh functionality
      lastOptionsRef.current = finalOptions;

      setQuestionState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
        currentTopic: finalOptions.topic!,
        currentDifficulty: finalOptions.difficulty!,
      }));

      try {
        // Build query parameters
        const params = new URLSearchParams({
          topic: finalOptions.topic!,
          difficulty: finalOptions.difficulty!,
          category: finalOptions.category!,
          count: finalOptions.count!.toString(),
        });

        const response = await fetch(`/api/questions?${params}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.error || `HTTP error! status: ${response.status}`
          );
        }

        const data = await response.json();

        if (!data.success || !data.questions) {
          throw new Error(data.error || "Invalid response format");
        }

        // Validate questions format with proper typing
        const validatedQuestions = data.questions.map(
          (q: ApiQuestionResponse, index: number) => {
            if (
              !q.question ||
              !q.correct ||
              !Array.isArray(q.options) ||
              q.options.length !== 4
            ) {
              throw new Error(`Invalid question format at index ${index}`);
            }

            if (!q.options.includes(q.correct)) {
              throw new Error(
                `Correct answer not found in options at index ${index}`
              );
            }

            return {
              question: q.question,
              correct: q.correct,
              options: q.options,
            } as Question;
          }
        );

        setQuestionState((prev) => ({
          ...prev,
          isLoading: false,
          error: null,
          lastGenerated: new Date(),
        }));

        return validatedQuestions;
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to generate questions";
        console.error("❌ Error generating questions:", errorMessage);

        setQuestionState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));

        // Return fallback questions on error
        return getFallbackQuestions();
      }
    },
    []
  );

  /**
   * Load questions directly into game state
   */
  const loadQuestionsToGame = useCallback(
    async (
      gameStateRef: MutableRefObject<GameState>,
      options?: QuestionGenerationOptions
    ): Promise<void> => {
      try {
        const questions = await generateQuestions(options);
        gameStateRef.current.questions = questions;
        gameStateRef.current.currentQuestionIndex = 0;
        gameStateRef.current.currentQuestion = null;
      } catch (error) {
        console.error("❌ Error loading questions to game:", error);
        throw error;
      }
    },
    [generateQuestions]
  );

  /**
   * Refresh questions with last used options
   */
  const refreshQuestions = useCallback(async (): Promise<Question[]> => {
    return generateQuestions(lastOptionsRef.current);
  }, [generateQuestions]);

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    setQuestionState((prev) => ({
      ...prev,
      error: null,
    }));
  }, []);

  /**
   * Preset functions for different difficulties
   */
  const generateEasyQuestions = useCallback(() => {
    return generateQuestions({ difficulty: "easy" });
  }, [generateQuestions]);

  const generateMediumQuestions = useCallback(() => {
    return generateQuestions({ difficulty: "medium" });
  }, [generateQuestions]);

  const generateHardQuestions = useCallback(() => {
    return generateQuestions({ difficulty: "hard" });
  }, [generateQuestions]);

  const generateTopicQuestions = useCallback(
    (topic: string) => {
      return generateQuestions({ topic });
    },
    [generateQuestions]
  );

  return {
    questionState,
    generateQuestions,
    loadQuestionsToGame,
    refreshQuestions,
    clearError,
    generateEasyQuestions,
    generateMediumQuestions,
    generateHardQuestions,
    generateTopicQuestions,
  };
};

/**
 * Fallback questions when API fails
 */
function getFallbackQuestions(): Question[] {
  return [
    {
      question: "What is the capital of France?",
      correct: "Paris",
      options: ["Paris", "London", "Berlin", "Rome"],
    },
    {
      question: "Which planet is closest to the Sun?",
      correct: "Mercury",
      options: ["Mercury", "Venus", "Earth", "Mars"],
    },
    {
      question: "What is the value of π to two decimal places?",
      correct: "3.14",
      options: ["3.12", "3.14", "3.16", "3.18"],
    },
    {
      question: "Who painted the Mona Lisa?",
      correct: "Leonardo da Vinci",
      options: [
        "Leonardo da Vinci",
        "Pablo Picasso",
        "Vincent van Gogh",
        "Michelangelo",
      ],
    },
    {
      question: "What is the largest ocean on Earth?",
      correct: "Pacific Ocean",
      options: [
        "Atlantic Ocean",
        "Pacific Ocean",
        "Indian Ocean",
        "Arctic Ocean",
      ],
    },
    {
      question: "Which gas do plants absorb from the atmosphere?",
      correct: "Carbon Dioxide",
      options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"],
    },
    {
      question: "What is the smallest prime number?",
      correct: "2",
      options: ["1", "2", "3", "5"],
    },
    {
      question: "Which continent is Egypt located in?",
      correct: "Africa",
      options: ["Asia", "Africa", "Europe", "South America"],
    },
    {
      question: "What is H2O commonly known as?",
      correct: "Water",
      options: ["Water", "Hydrogen", "Oxygen", "Salt"],
    },
    {
      question: "How many sides does a triangle have?",
      correct: "3",
      options: ["2", "3", "4", "5"],
    },
  ];
}
