"use client";

import React from "react";

interface InstructionsModalProps {
  onStartGame: () => void;
  isVisible: boolean;
}

const InstructionsModal: React.FC<InstructionsModalProps> = ({
  onStartGame,
  isVisible,
}) => {
  if (!isVisible) return null;

  return (
    <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-[9999]">
      <div className="bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-8 rounded-2xl max-w-2xl mx-4 border border-purple-500/30 shadow-2xl">
        <h2 className="text-4xl font-bold text-center mb-6 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
          🚀 ROCKET DEFENDER 🚀
        </h2>

        <div className="space-y-6 text-white">
          {/* Game Logic Section */}
          <div className="bg-black/30 p-4 rounded-xl border border-cyan-500/20">
            <h3 className="text-xl font-bold text-cyan-400 mb-3 flex items-center">
              <span className="mr-2">🎯</span>Game Logic:
            </h3>
            <ul className="space-y-2 text-sm leading-relaxed">
              <li>
                • Your question will be generated on top, and 5 options attached
                to enemies keep moving
              </li>
              <li>
                • Shoot all the{" "}
                <span className="text-red-400 font-semibold">
                  wrong options
                </span>{" "}
                until the{" "}
                <span className="text-green-400 font-semibold">
                  right option
                </span>{" "}
                remains till the end
              </li>
              <li>• The game automatically moves to next question</li>
              <li>
                • If you shoot the{" "}
                <span className="text-red-400 font-semibold">right option</span>{" "}
                you will <span className="text-red-400">lose a heart ❤️</span>
              </li>
              <li>
                • Enemies also keep shooting - try to{" "}
                <span className="text-yellow-400">dodge the bullets</span>
              </li>
              <li>
                • Every time you get hit you{" "}
                <span className="text-red-400">lose a life</span>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Desktop Controls */}
            <div className="bg-black/30 p-4 rounded-xl border border-blue-500/20">
              <h3 className="text-lg font-bold text-blue-400 mb-3 flex items-center">
                <span className="mr-2">💻</span>Desktop/Laptop Users:
              </h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <span className="bg-gray-700 px-2 py-1 rounded text-xs mr-2">
                    ←→
                  </span>
                  Move player left/right
                </li>
                <li className="flex items-center">
                  <span className="bg-gray-700 px-2 py-1 rounded text-xs mr-2">
                    SPACE
                  </span>
                  Shoot wrong options
                </li>
              </ul>
            </div>

            {/* Mobile Controls */}
            <div className="bg-black/30 p-4 rounded-xl border border-green-500/20">
              <h3 className="text-lg font-bold text-green-400 mb-3 flex items-center">
                <span className="mr-2">📱</span>Mobile/Tablet Users:
              </h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <span className="bg-blue-600 px-2 py-1 rounded text-xs mr-2">
                    ← →
                  </span>
                  Use left and right buttons
                </li>
                <li className="flex items-center">
                  <span className="bg-blue-600 px-2 py-1 rounded text-xs mr-2">
                    TAP
                  </span>
                  Tap anywhere to shoot
                </li>
              </ul>
            </div>
          </div>

          {/* Tips Section */}
          {/* <div className="bg-black/30 p-4 rounded-xl border border-yellow-500/20">
            <h3 className="text-lg font-bold text-yellow-400 mb-2 flex items-center">
              <span className="mr-2">💡</span>Pro Tips:
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              <div>• <span className="text-green-400">Green = Correct Answer</span> (Don't shoot!)</div>
              <div>• <span className="text-red-400">Red = Wrong Answer</span> (Shoot them!)</div>
              <div>• Stay mobile to dodge enemy bullets</div>
              <div>• Read questions carefully</div>
            </div>
          </div> */}
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={onStartGame}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-xl text-xl shadow-lg transform transition-all duration-200 hover:scale-105 active:scale-95 border-2 border-green-400/30"
          >
            🚀 START GAME 🚀
          </button>

          <div className="mt-4 text-gray-400 text-sm">
            Good luck, Space Defender! 🌟
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructionsModal;
