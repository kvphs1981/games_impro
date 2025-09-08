'use client';
import React from 'react';

export default function SnakeGameUI(props) {
  // Destructure all props
  const {
    // State
    score,
    speedMultiplier,
    isGameStarted,
    isGameOver,
    gameOverReason,
    questionText,
    questionOptions,
    isLoading,
    wrongQuestion,
    correctAnswer,
    windowWidth,
    isClient,
    showCenterQuestion,
    centerQuestionText,
    centerQuestionOptions,
    isCenterQuestionActive,
    isGameComplete,
    completedQuestions,
    responsiveStyles,
    
    // Refs
    canvasContainerRef,
    questionDisplayRef,
    
    // Functions
    handleButtonTouch,
    startGame,
    restartGame,
    goHome
  } = props;
  
  // Render nothing on server-side to prevent hydration mismatch
  if (!isClient) {
    return <div>Loading...</div>;
  }
  
  return (
    <>
      <div className="game-area">
        {/* Transition overlay */}
        <div id="transitionOverlay" className="transition-overlay" />
        
        {isLoading && (
          <div className="loading-overlay">
            <div className="loading-spinner" />
            <div className="loading-text">Loading Game...</div>
          </div>
        )}
        
        {/* Question Display - FIXED SIZE */}
        <div 
          ref={questionDisplayRef}
          id="questionDisplay" 
          className={`question-display ${isCenterQuestionActive ? 'centered' : ''}`}
          style={{
            visibility: isCenterQuestionActive ? 'hidden' : 'visible'
          }}
        >
          <div className="question-content">
            <div 
              className="question-text"
              style={{
                fontSize: responsiveStyles.questionFontSize,
                maxHeight: responsiveStyles.questionMaxHeight,
              }}
              dangerouslySetInnerHTML={{ __html: questionText }} 
            />
            {questionOptions && (
              <div 
                className="question-options"
                style={{
                  fontSize: responsiveStyles.optionsFontSize,
                  maxHeight: responsiveStyles.optionsMaxHeight,
                }}
                dangerouslySetInnerHTML={{ __html: questionOptions }} 
              />
            )}
          </div>
        </div>
        
        <div ref={canvasContainerRef} id="gameCanvas" className="game-canvas" />
        
        {/* Score and Speed Display */}
        <div className="game-info">
          <div className="score-item">
            <div className="score-dot" />
            <span>SCORE: {score}</span>
          </div>
          <div className="score-item">
            <div className="score-dot speed-dot" />
            <span>SPEED: {speedMultiplier.toFixed(1)}x</span>
          </div>
        </div>
      </div>
      
      {/* Center Question Display */}
      {showCenterQuestion && (
        <div className="center-question-display">
          <div className="center-question-content">
            <div className="center-question-title">
              NEXT QUESTION!
            </div>
            <div className="center-question-text">
              {centerQuestionText}
            </div>
            <div className="center-question-options">
              {centerQuestionOptions}
            </div>
            <div className="center-question-footer">
              Prepare for the next challenge...
            </div>
          </div>
        </div>
      )}
      
      {/* Show start screen only if no mode is selected */}
      {!isGameStarted && !isGameOver && !isGameComplete && (
        <div className="start-screen">
          <div className="modal-start">
            <h2 className="game-title">🐍 EDUCATIONAL SNAKE</h2>
            <p className="game-subtitle-custom">LEARN WHILE YOU PLAY!</p>
            <p className="game-description">
              Answer questions correctly to evolve your serpent!
            </p>
            <div className="orb-legend-custom">
              <div className="orb-item-custom">
                <div className="orb-demo-custom" style={{ backgroundColor: '#FFD700' }} />
                <span>GOLDEN ORB</span>
              </div>
              <div className="orb-item-custom">
                <div className="orb-demo-custom" style={{ backgroundColor: '#9C27B0' }} />
                <span>PURPLE ORB</span>
              </div>
            </div>
            <p className="warning-text-custom">
              ⚠️ ANSWERS ARE RANDOMLY PLACED IN EITHER ORB!
            </p>
            <p className="danger-text-custom">
              ❌ WRONG ANSWER = INSTANT GAME OVER!
            </p>
            <div className="controls-info">
              <strong>CONTROLS:</strong>
              <br />
              <span>
                📱 SWIPE ANYWHERE TO CONTROL | ⌨️ ARROW KEYS (DESKTOP)
              </span>
            </div>
            {/* Button container */}
            <div className="button-container">
              <button 
                onClick={startGame}
                onTouchStart={(e) => handleButtonTouch(startGame, e)}
                onTouchEnd={(e) => e.preventDefault()}
                className="button start-button"
              >
                🚀 START GAME
              </button>
            </div>
          </div>
        </div>
      )}
      
      {isGameOver && (
        <div className="game-over-screen">
          <div className="modal-game-over">
            <h2 className="game-over-title-custom">💀 GAME OVER</h2>
            <p className="game-over-reason-custom">{gameOverReason}</p>
            {wrongQuestion && correctAnswer && (
              <div className="wrong-answer-info-custom">
                <p className="wrong-question-custom">
                  <strong>Question:</strong> {wrongQuestion}
                </p>
                <p className="correct-answer-custom">
                  <strong>Correct Answer:</strong> {correctAnswer}
                </p>
              </div>
            )}
            <div className="game-stats-custom">
              <p>🏆 Questions Answered: {score}</p>
              <p>🐍 Snake Length: {score} segments</p>
              <p>⚡ Final Speed: {speedMultiplier.toFixed(1)}x</p>
            </div>
            <div className="game-over-buttons">
              <button 
                onClick={startGame}
                onTouchStart={(e) => handleButtonTouch(startGame, e)}
                onTouchEnd={(e) => e.preventDefault()}
                className="button restart-button"
              >
                🔄 PLAY AGAIN
              </button>
              <button 
                onClick={goHome}
                onTouchStart={(e) => handleButtonTouch(goHome, e)}
                onTouchEnd={(e) => e.preventDefault()}
                className="button restart-button"
                style={{ backgroundColor: '#ffd700' }}
              >
                🏠 GO HOME
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Game Complete Screen */}
      {isGameComplete && (
        <div className="game-complete-screen">
          <div className="modal-game-complete">
            <h2 className="game-complete-title">
              🎉 CONGRATULATIONS! 🎉
            </h2>
            <p className="game-complete-subtitle">
              You have completed all the questions!
            </p>
            <div className="game-complete-info">
              <p>
                You answered all {score} questions correctly!
              </p>
              <p>
                Final Score: {score} points
              </p>
            </div>
            <p className="game-complete-footer">
              Great job! You have mastered all the challenges.
            </p>
            <div className="game-complete-button">
              <button 
                onClick={goHome}
                onTouchStart={(e) => handleButtonTouch(goHome, e)}
                onTouchEnd={(e) => e.preventDefault()}
                className="button restart-button"
              >
                🏠 GO HOME
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}