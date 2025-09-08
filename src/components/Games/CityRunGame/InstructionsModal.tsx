import React from "react";

interface InstructionsModalProps {
  isVisible: boolean;
  onStartGame: () => void;
  isDataLoading?: boolean;
  questionsCount?: number;
  previousWrongAnswersCount?: number; // New prop
}

const InstructionsModal: React.FC<InstructionsModalProps> = ({
  isVisible,
  onStartGame,
  isDataLoading = false,
  questionsCount = 0,
  previousWrongAnswersCount = 0, // New prop
}) => {
  if (!isVisible) return null;

  const newQuestionsCount = Math.max(
    0,
    questionsCount - previousWrongAnswersCount
  );

  return (
    <div className="absolute inset-0 flex items-center justify-center z-[9999]">
      <div className="bg-white p-8 rounded-2xl max-w-2xl mx-4 border border-gray-100 shadow-2xl">
        <h1 className="text-3xl font-semibold text-center mb-2 text-gray-900">
          🏃‍♂️ City Run Game
        </h1>

        {/* Show info about previous wrong answers if any */}
        {previousWrongAnswersCount > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-orange-600 text-lg">🔄</span>
              <h3 className="text-lg font-semibold text-orange-800">
                Retry Mode Active
              </h3>
            </div>
            <p className="text-orange-700 text-sm">
              You'll first answer <strong>{previousWrongAnswersCount}</strong>{" "}
              questions you got wrong in previous attempts, followed by{" "}
              <strong>{newQuestionsCount}</strong> new questions.
            </p>
            <p className="text-orange-600 text-xs mt-1">
              Master the concepts you struggled with before!
            </p>
          </div>
        )}

        <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 mb-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            How to Play:
          </h3>
          <ul className="space-y-3 text-sm text-gray-700 leading-relaxed">
            <li>
              • Use <strong>← → arrow keys</strong> or <strong>A/D keys</strong>{" "}
              to switch lanes
            </li>
            <li>
              • Run forward automatically and answer questions by moving through
              the correct answer
            </li>
            <li>
              • You have <strong>3 hearts</strong> - lose one for each wrong
              answer
            </li>
            <li>
              • Gain <strong>100 points</strong> for correct answers, lose{" "}
              <strong>100 points</strong> for wrong ones
            </li>
            <li>• Complete all questions to win!</li>
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center">
              Desktop/Laptop Users:
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-center">
                <span className="bg-gray-200 px-2 py-1 rounded text-xs mr-2 text-gray-700">
                  ← →
                </span>
                Move player left/right
              </li>
            </ul>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center">
              Mobile/Tablet Users:
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-center">
                <span className="bg-[#0790e8] px-2 py-1 rounded text-xs mr-2 text-white">
                  ← →
                </span>
                Swipe left and right
              </li>
            </ul>
          </div>
        </div>

        {/* Question summary */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <h3 className="text-base font-semibold text-blue-900 mb-2">
            📚 Question Summary:
          </h3>
          <div className="text-sm text-blue-700">
            {previousWrongAnswersCount > 0 ? (
              <div className="space-y-1">
                <p>
                  <span className="font-medium text-orange-600">
                    {previousWrongAnswersCount} retry questions
                  </span>{" "}
                  from previous attempts
                </p>
                <p>
                  <span className="font-medium text-blue-600">
                    {newQuestionsCount} new questions
                  </span>{" "}
                  generated from video content
                </p>
                <p className="font-medium">Total: {questionsCount} questions</p>
              </div>
            ) : (
              <p>
                <span className="font-medium">{questionsCount} questions</span>{" "}
                generated from video content
              </p>
            )}
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={onStartGame}
            disabled={isDataLoading}
            className={`${
              isDataLoading
                ? "bg-gray-300 cursor-not-allowed opacity-60 text-gray-500"
                : "bg-[#0790e8] hover:bg-[#0670c7] text-white"
            } font-semibold py-4 px-8 rounded-xl text-lg shadow-lg transform transition-all duration-200 hover:scale-105 active:scale-95 border border-gray-200`}
          >
            {isDataLoading
              ? "Loading..."
              : previousWrongAnswersCount > 0
              ? "Start Retry Game"
              : "Start Game"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstructionsModal;
