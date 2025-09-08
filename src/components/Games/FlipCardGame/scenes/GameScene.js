import { GAME_CONSTANTS } from "../data/constants";
import { Card } from "../prefabs/Card";

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: "GameScene" });
    this.cards = [];
    this.selectedCards = [];
    this.canSelectCard = true;
    this.matchedPairs = 0;
    this.currentLevel = 1;
    this.totalScore = 0;
    this.levelScore = 0;

    // Pause state
    this.isPausedByUser = false;
    this.pauseOverlay = null;
    this.resumeBtn = null;
    this.quitBtn = null;
    this.pauseText = null;
    this.resumeText = null;
    this.quitText = null;

    // Event listeners
    this.boundHandleVisibility = null;
    this.boundHandleBlur = null;
    this.boundHandleFocus = null;
    this.boundHandleFullscreenChange = null;
  }
  create(data) {
    // ADDED: Get the questions from the global registry at the start
    const allQuestions = this.registry.get("questions");

    // ADDED: A safety check in case the questions didn't load properly
    if (!allQuestions || allQuestions.length === 0) {
      console.error("No questions found in registry. Returning to menu.");
      this.scene.start("MenuScene");
      return;
    }

    this.currentLevel = data.level || 1;
    this.totalScore = data.totalScore || 0;
    const timeLimit =
      GAME_CONSTANTS.BASE_TIME + this.currentLevel * GAME_CONSTANTS.TIME_BONUS;

    this.createModernBackground();
    this.createTopUI(timeLimit);
    this.createSidePanel();

    this.selectedCards = [];
    this.matchedPairs = 0;
    this.levelScore = 0;
    this.cards = [];
    this.canSelectCard = true;

    // MODIFIED: Pass the fetched questions directly to createCards
    this.createCards(allQuestions);

    this.createBottomUI();
    this.setupPauseDetection();
  }

  createCards(allQuestions) {
    const allCards = [];

    // --- This logic replaces getLevelBasedQuestions ---
    const questionsPerLevel = GAME_CONSTANTS.PAIRS_PER_LEVEL; // Assuming this is 6
    const startIndex = (this.currentLevel - 1) * questionsPerLevel;
    const endIndex = startIndex + questionsPerLevel;

    // Slice the main questions array to get questions for the current level
    const levelQuestions = allQuestions.slice(startIndex, endIndex);

    // Add an ID to each question pair
    const questionPairs = levelQuestions.map((item, index) => ({
      ...item,
      id: index,
    }));
    // --- End of replacement logic ---

    questionPairs.forEach((pair) => {
      const questionCard = new Card(this, 0, 0, pair, "question");
      questionCard.setInteractive();
      questionCard.on("pointerdown", () => this.handleCardClick(questionCard));
      allCards.push(questionCard);

      const answerCard = new Card(this, 0, 0, pair, "answer");
      answerCard.setInteractive();
      answerCard.on("pointerdown", () => this.handleCardClick(answerCard));
      allCards.push(answerCard);
    });

    this.shuffleArray(allCards);
    this.cards = allCards;
    this.positionCardsIn4x3Grid();
    this.animateCardsEntrance();
  }

  // ✅ NEW: Get questions based on level (6 questions per level)

  // ✅ UPDATED: Bottom UI to show correct difficulty based on level
  createBottomUI() {
    // Bottom status bar
    const bottomPanel = this.add.graphics();
    bottomPanel.fillStyle(0x1a1a2e, 0.9);
    bottomPanel.fillRoundedRect(
      50,
      this.cameras.main.height - 80,
      this.cameras.main.width - 100,
      60,
      15
    );
    bottomPanel.lineStyle(1, 0x54a0ff, 0.3);
    bottomPanel.strokeRoundedRect(
      50,
      this.cameras.main.height - 80,
      this.cameras.main.width - 100,
      60,
      15
    );

    // ✅ UPDATED: Difficulty indicator based on level ranges
    let difficulty, difficultyColor;
    if (this.currentLevel === 1) {
      difficulty = "EASY";
      difficultyColor = "#27ae60";
    } else if (this.currentLevel === 2) {
      difficulty = "MEDIUM";
      difficultyColor = "#f39c12";
    } else if (this.currentLevel === 3) {
      difficulty = "HARD";
      difficultyColor = "#e74c3c";
    }

    this.add.text(100, this.cameras.main.height - 50, `${difficulty} MODE`, {
      fontFamily: "Arial",
      fontSize: "14px",
      fontWeight: "bold",
      fill: difficultyColor,
      align: "left",
    });

    // Instructions
    this.add
      .text(
        this.cameras.main.width - 100,
        this.cameras.main.height - 50,
        "Click cards to match questions and answers",
        {
          fontFamily: "Arial",
          fontSize: "12px",
          fill: "#888888",
          align: "right",
        }
      )
      .setOrigin(1, 0.5);
  }

  setupPauseDetection() {
    this.boundHandleVisibility = this.handleVisibilityChange.bind(this);
    this.boundHandleBlur = this.handleWindowBlur.bind(this);
    this.boundHandleFocus = this.handleWindowFocus.bind(this);
    this.boundHandleFullscreenChange = this.handleFullscreenChange.bind(this);

    document.addEventListener("visibilitychange", this.boundHandleVisibility);
    window.addEventListener("blur", this.boundHandleBlur);
    window.addEventListener("focus", this.boundHandleFocus);

    document.addEventListener(
      "fullscreenchange",
      this.boundHandleFullscreenChange
    );
    document.addEventListener(
      "webkitfullscreenchange",
      this.boundHandleFullscreenChange
    );
    document.addEventListener(
      "mozfullscreenchange",
      this.boundHandleFullscreenChange
    );
    document.addEventListener(
      "MSFullscreenChange",
      this.boundHandleFullscreenChange
    );

    window.addEventListener("beforeunload", this.boundHandleBlur);
    window.addEventListener("pagehide", this.boundHandleBlur);
  }

  shutdown() {
    if (this.boundHandleVisibility) {
      document.removeEventListener(
        "visibilitychange",
        this.boundHandleVisibility
      );
      window.removeEventListener("blur", this.boundHandleBlur);
      window.removeEventListener("focus", this.boundHandleFocus);

      document.removeEventListener(
        "fullscreenchange",
        this.boundHandleFullscreenChange
      );
      document.removeEventListener(
        "webkitfullscreenchange",
        this.boundHandleFullscreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        this.boundHandleFullscreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        this.boundHandleFullscreenChange
      );

      window.removeEventListener("beforeunload", this.boundHandleBlur);
      window.removeEventListener("pagehide", this.boundHandleBlur);
    }
  }

  destroy() {
    this.shutdown();
    if (this.timerEvent) {
      this.timerEvent.remove();
    }
    super.destroy();
  }

  handleVisibilityChange() {
    if (document.visibilityState === "hidden") {
      this.pauseGameAndShowUI("Tab switched away");
    }
  }

  handleWindowBlur() {
    this.pauseGameAndShowUI("Window lost focus");
  }

  handleWindowFocus() {
    // Game resumes only through the Resume button
  }

  handleFullscreenChange() {
    const isFullscreen = !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
    );
    if (!isFullscreen) {
      this.pauseGameAndShowUI("Exited fullscreen mode");
    }
  }

  pauseGameAndShowUI(reason = "Game paused") {
    if (this.isPausedByUser) return;

    this.isPausedByUser = true;
    this.canSelectCard = false;

    if (this.timerEvent) this.timerEvent.paused = true;
    this.tweens.pauseAll();

    if (this.physics && this.physics.world) {
      this.physics.pause();
    }

    // --- Screen Center Coordinates ---
    const centerX = this.cameras.main.width / 2;
    const centerY = this.cameras.main.height / 2;

    this.pauseOverlay = this.add.graphics();
    this.pauseOverlay.fillStyle(0x000000, 0.8);
    this.pauseOverlay.fillRect(
      0,
      0,
      this.cameras.main.width,
      this.cameras.main.height
    );
    this.pauseOverlay.setDepth(1000);

    this.pauseText = this.add
      .text(centerX, centerY - 120, "Game Paused", {
        fontFamily: "Arial Black",
        fontSize: "48px",
        fill: "#ffffff",
        align: "center",
        shadow: {
          offsetX: 3,
          offsetY: 3,
          color: "#000000",
          blur: 6,
          fill: true,
        },
      })
      .setOrigin(0.5)
      .setDepth(1001);

    this.reasonText = this.add
      .text(centerX, centerY - 70, reason, {
        fontFamily: "Arial",
        fontSize: "20px",
        fill: "#cccccc",
        align: "center",
      })
      .setOrigin(0.5)
      .setDepth(1001);

    // --- Resume Button ---
    const resumeBtnWidth = 180;
    const resumeBtnHeight = 70;
    const resumeBtnY = centerY + 20;

    this.resumeBtn = this.add.graphics({ x: centerX, y: resumeBtnY });
    this.resumeBtn
      .fillGradientStyle(0x27ae60, 0x2ecc71, 0x27ae60, 0x2ecc71, 1)
      // Correctly center the shape on the graphics object's origin
      .fillRoundedRect(
        -resumeBtnWidth / 2,
        -resumeBtnHeight / 2,
        resumeBtnWidth,
        resumeBtnHeight,
        35
      )
      .setDepth(1001);
    this.resumeBtn.lineStyle(3, 0xffffff, 0.8);
    this.resumeBtn.strokeRoundedRect(
      -resumeBtnWidth / 2,
      -resumeBtnHeight / 2,
      resumeBtnWidth,
      resumeBtnHeight,
      35
    );
    this.resumeBtn.setInteractive(
      new Phaser.Geom.Rectangle(
        -resumeBtnWidth / 2,
        -resumeBtnHeight / 2,
        resumeBtnWidth,
        resumeBtnHeight
      ),
      Phaser.Geom.Rectangle.Contains
    );

    // Position text at the same spot as the button and center it
    this.resumeText = this.add
      .text(centerX, resumeBtnY, "▶ RESUME", {
        fontFamily: "Arial Black",
        fontSize: "26px",
        fill: "#ffffff",
        shadow: {
          offsetX: 2,
          offsetY: 2,
          color: "#000000",
          blur: 4,
          fill: true,
        },
      })
      .setOrigin(0.5)
      .setDepth(1002);

    // --- Quit Button ---
    const quitBtnWidth = 220;
    const quitBtnHeight = 90;
    const quitBtnY = centerY + 125; // Adjusted Y position for better spacing

    this.quitBtn = this.add.graphics({ x: centerX, y: quitBtnY });
    this.quitBtn
      .fillGradientStyle(0xe74c3c, 0xc0392b, 0xe74c3c, 0xc0392b, 1)
      // Correctly center the larger shape on its origin
      .fillRoundedRect(
        -quitBtnWidth / 2,
        -quitBtnHeight / 2,
        quitBtnWidth,
        quitBtnHeight,
        45
      )
      .setDepth(1001);
    this.quitBtn.lineStyle(3, 0xffffff, 0.8);
    this.quitBtn.strokeRoundedRect(
      -quitBtnWidth / 2,
      -quitBtnHeight / 2,
      quitBtnWidth,
      quitBtnHeight,
      45
    );
    this.quitBtn.setInteractive(
      new Phaser.Geom.Rectangle(
        -quitBtnWidth / 2,
        -quitBtnHeight / 2,
        quitBtnWidth,
        quitBtnHeight
      ),
      Phaser.Geom.Rectangle.Contains
    );

    // Position text at the same spot and use origin 0.5 for perfect centering
    this.quitText = this.add
      .text(centerX, quitBtnY, "🏠 QUIT TO MENU", {
        fontFamily: "Arial Black",
        fontSize: "22px",
        fill: "#ffffff",
        shadow: {
          offsetX: 2,
          offsetY: 2,
          color: "#000000",
          blur: 4,
          fill: true,
        },
      })
      .setOrigin(0.5)
      .setDepth(1002);

    // --- Event Handlers ---
    this.resumeBtn.on("pointerover", () => {
      this.resumeBtn.setScale(1.05);
      this.resumeText.setScale(1.05);
    });

    this.resumeBtn.on("pointerout", () => {
      this.resumeBtn.setScale(1);
      this.resumeText.setScale(1);
    });

    this.quitBtn.on("pointerover", () => {
      this.quitBtn.setScale(1.05);
      this.quitText.setScale(1.05);
    });

    this.quitBtn.on("pointerout", () => {
      this.quitBtn.setScale(1);
      this.quitText.setScale(1);
    });

    this.resumeBtn.on("pointerdown", () => {
      this.resumeGameAfterPause();
    });
    this.quitBtn.on("pointerdown", () => {
      this.shutdown();
      this.scene.start("MenuScene");
    });

    // --- Animation ---
    this.tweens.add({
      targets: this.pauseText,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 1000,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: -1,
    });
  }

  resumeGameAfterPause() {
    if (this.pauseOverlay) this.pauseOverlay.destroy();
    if (this.resumeBtn) this.resumeBtn.destroy();
    if (this.resumeText) this.resumeText.destroy();
    if (this.quitBtn) this.quitBtn.destroy();
    if (this.quitText) this.quitText.destroy();
    if (this.pauseText) this.pauseText.destroy();
    if (this.reasonText) this.reasonText.destroy();

    this.isPausedByUser = false;
    this.canSelectCard = true;

    if (this.timerEvent) this.timerEvent.paused = false;
    this.tweens.resumeAll();

    if (this.physics && this.physics.world) {
      this.physics.resume();
    }

    const resumeNotification = this.add
      .text(
        this.cameras.main.width / 2,
        this.cameras.main.height / 2 - 100,
        "Game Resumed!",
        {
          fontFamily: "Arial Black",
          fontSize: "32px",
          fill: "#2ecc71",
          shadow: {
            offsetX: 2,
            offsetY: 2,
            color: "#000000",
            blur: 4,
            fill: true,
          },
        }
      )
      .setOrigin(0.5)
      .setDepth(500);

    this.tweens.add({
      targets: resumeNotification,
      alpha: 0,
      y: resumeNotification.y - 50,
      duration: 1500,
      ease: "Power2.easeOut",
      onComplete: () => {
        resumeNotification.destroy();
      },
    });
  }

  createModernBackground() {
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0f0f23, 0x1a1a2e, 0x16213e, 0x0f3460, 1);
    bg.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);

    const gridOverlay = this.add.graphics();
    gridOverlay.lineStyle(1, 0x54a0ff, 0.08);

    for (let x = 0; x < this.cameras.main.width; x += 50) {
      gridOverlay.moveTo(x, 0);
      gridOverlay.lineTo(x, this.cameras.main.height);
    }

    for (let y = 0; y < this.cameras.main.height; y += 50) {
      gridOverlay.moveTo(0, y);
      gridOverlay.lineTo(this.cameras.main.width, y);
    }

    gridOverlay.strokePath();

    for (let i = 0; i < 20; i++) {
      const particle = this.add.graphics();
      const x = Math.random() * this.cameras.main.width;
      const y = Math.random() * this.cameras.main.height;
      const size = Math.random() * 3 + 1;

      particle.fillStyle(0x54a0ff, 0.3);
      particle.fillCircle(x, y, size);

      this.tweens.add({
        targets: particle,
        y: y - 100,
        alpha: 0,
        duration: Math.random() * 4000 + 3000,
        repeat: -1,
        ease: "Linear",
      });
    }
  }

  createTopUI(timeLimit) {
    const centerX = this.cameras.main.width / 2;

    const topPanel = this.add.graphics();
    topPanel.fillStyle(0x1a1a2e, 0.9);
    topPanel.fillRoundedRect(50, 20, this.cameras.main.width - 100, 80, 15);
    topPanel.lineStyle(1, 0x54a0ff, 0.3);
    topPanel.strokeRoundedRect(50, 20, this.cameras.main.width - 100, 80, 15);

    const levelBadge = this.add.graphics();
    levelBadge.fillGradientStyle(0x667eea, 0x764ba2, 0x667eea, 0x764ba2, 1);
    levelBadge.fillRoundedRect(80, 35, 120, 50, 25);
    levelBadge.lineStyle(2, 0xffffff, 0.4);
    levelBadge.strokeRoundedRect(80, 35, 120, 50, 25);

    this.add
      .text(140, 60, `LEVEL ${this.currentLevel}`, {
        fontFamily: "Arial Black",
        fontSize: "16px",
        fontWeight: "bold",
        fill: "#ffffff",
        align: "center",
      })
      .setOrigin(0.5);

    this.scoreText = this.add
      .text(centerX, 45, `SCORE: ${this.totalScore}`, {
        fontFamily: "Arial Black",
        fontSize: "22px",
        fontWeight: "bold",
        fill: "#f39c12",
        align: "center",
        shadow: {
          offsetX: 2,
          offsetY: 2,
          color: "#000000",
          blur: 4,
          fill: true,
        },
      })
      .setOrigin(0.5);

    this.progressBarBg = this.add.graphics();
    this.progressBarBg.fillStyle(0x2c3e50, 1);
    this.progressBarBg.fillRoundedRect(centerX - 100, 70, 200, 20, 10);
    this.progressBarBg.lineStyle(1, 0x54a0ff, 0.5);
    this.progressBarBg.strokeRoundedRect(centerX - 100, 70, 200, 20, 10);

    this.progressBar = this.add.graphics();
    this.updateProgressBar();

    const timerX = this.cameras.main.width - 180;
    const timerY = 45;

    const timerBg = this.add.graphics();
    timerBg.fillStyle(0x2c3e50, 0.8);
    timerBg.fillRoundedRect(timerX - 60, timerY - 20, 120, 40, 15);
    timerBg.lineStyle(1, 0xe74c3c, 0.6);
    timerBg.strokeRoundedRect(timerX - 60, timerY - 20, 120, 40, 15);

    this.timerText = this.add
      .text(timerX, timerY, this.formatTime(timeLimit), {
        fontFamily: "Arial Black",
        fontSize: "18px",
        fontWeight: "bold",
        fill: "#ffffff",
        align: "center",
      })
      .setOrigin(0.5);

    const pairsX = this.cameras.main.width - 180;
    const pairsY = 75;

    const pairsBg = this.add.graphics();
    pairsBg.fillStyle(0x2c3e50, 0.8);
    pairsBg.fillRoundedRect(pairsX - 60, pairsY - 15, 120, 30, 10);
    pairsBg.lineStyle(1, 0x27ae60, 0.6);
    pairsBg.strokeRoundedRect(pairsX - 60, pairsY - 15, 120, 30, 10);

    this.pairsText = this.add
      .text(
        pairsX,
        pairsY,
        `${this.matchedPairs}/${GAME_CONSTANTS.PAIRS_PER_LEVEL}`,
        {
          fontFamily: "Arial",
          fontSize: "14px",
          fontWeight: "bold",
          fill: "#ffffff",
          align: "center",
        }
      )
      .setOrigin(0.5);

    this.timeRemaining = timeLimit;
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: this.updateTimer,
      callbackScope: this,
      loop: true,
    });
  }

  updateTimer() {
    if (this.isPausedByUser) return;

    this.timeRemaining--;
    if (this.timeRemaining <= 0) {
      this.timeRemaining = 0;
      this.timerEvent.remove();
      this.handleTimeUp();
      return;
    }

    this.timerText.setText(this.formatTime(this.timeRemaining));

    if (this.timeRemaining <= 10) {
      this.timerText.setFill("#e74c3c");
    } else if (this.timeRemaining <= 30) {
      this.timerText.setFill("#f39c12");
    } else {
      this.timerText.setFill("#ffffff");
    }
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }

  createSidePanel() {
    const sidePanel = this.add.graphics();
    sidePanel.fillStyle(0x1a1a2e, 0.8);
    sidePanel.fillRoundedRect(this.cameras.main.width - 120, 120, 100, 200, 15);
    sidePanel.lineStyle(1, 0x54a0ff, 0.2);
    sidePanel.strokeRoundedRect(
      this.cameras.main.width - 120,
      120,
      100,
      200,
      15
    );

    const menuBtn = this.add.graphics();
    menuBtn.fillGradientStyle(0xe74c3c, 0xc0392b, 0xe74c3c, 0xc0392b, 1);
    menuBtn.fillRoundedRect(-35, -20, 70, 40, 20);
    menuBtn.lineStyle(2, 0xffffff, 0.6);
    menuBtn.strokeRoundedRect(-35, -20, 70, 40, 20);
    menuBtn.x = this.cameras.main.width - 70;
    menuBtn.y = 160;

    this.add
      .text(this.cameras.main.width - 70, 160, "MENU", {
        fontSize: "12px",
        fontWeight: "bold",
        fill: "#ffffff",
        align: "center",
      })
      .setOrigin(0.5);

    const restartBtn = this.add.graphics();
    restartBtn.fillGradientStyle(0x27ae60, 0x2ecc71, 0x27ae60, 0x2ecc71, 1);
    restartBtn.fillRoundedRect(-35, -20, 70, 40, 20);
    restartBtn.lineStyle(2, 0xffffff, 0.6);
    restartBtn.strokeRoundedRect(-35, -20, 70, 40, 20);
    restartBtn.x = this.cameras.main.width - 70;
    restartBtn.y = 220;

    this.add
      .text(this.cameras.main.width - 70, 220, "RESTART", {
        fontSize: "11px",
        fontWeight: "bold",
        fill: "#ffffff",
        align: "center",
      })
      .setOrigin(0.5);

    const menuZone = this.add
      .zone(this.cameras.main.width - 70, 160, 70, 40)
      .setInteractive({ useHandCursor: true });
    const restartZone = this.add
      .zone(this.cameras.main.width - 70, 220, 70, 40)
      .setInteractive({ useHandCursor: true });

    menuZone.on("pointerdown", () => {
      this.shutdown();
      this.scene.start("MenuScene");
    });

    restartZone.on("pointerdown", () => {
      this.restartLevel();
    });

    [
      { zone: menuZone, btn: menuBtn },
      { zone: restartZone, btn: restartBtn },
    ].forEach(({ zone, btn }) => {
      zone.on("pointerover", () => {
        btn.setScale(1.05);
      });
      zone.on("pointerout", () => {
        btn.setScale(1);
      });
    });
  }

  updateProgressBar() {
    if (this.progressBar) {
      this.progressBar.clear();
    }

    const progress = this.matchedPairs / GAME_CONSTANTS.PAIRS_PER_LEVEL;
    const width = 200 * progress;

    this.progressBar.fillGradientStyle(
      0x667eea,
      0x764ba2,
      0x667eea,
      0x764ba2,
      1
    );
    this.progressBar.fillRoundedRect(
      this.cameras.main.width / 2 - 100,
      70,
      width,
      20,
      10
    );
  }

  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  positionCardsIn4x3Grid() {
    const rows = GAME_CONSTANTS.GRID_ROWS;
    const cols = GAME_CONSTANTS.GRID_COLS;
    const padding = 200;
    const availableWidth = this.cameras.main.width - padding - 140;
    const availableHeight = this.cameras.main.height - 300;
    const cardSpacingX = availableWidth / cols;
    const cardSpacingY = availableHeight / rows;
    const startX = 150 + cardSpacingX / 2;
    const startY = 150 + cardSpacingY / 2;

    this.cards.forEach((card, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = startX + col * cardSpacingX;
      const y = startY + row * cardSpacingY;

      card.x = x;
      card.y = y;
      card.originalX = x;
      card.originalY = y;
    });
  }

  animateCardsEntrance() {
    this.cards.forEach((card, index) => {
      card.y = -200;
      card.setAlpha(0);

      this.tweens.add({
        targets: card,
        y: card.originalY,
        alpha: 1,
        duration: 600,
        delay: index * 100,
        ease: "Bounce.easeOut",
      });
    });
  }

  handleCardClick(card) {
    if (
      this.isPausedByUser ||
      !this.canSelectCard ||
      card.isFlipped ||
      card.isMatched ||
      this.selectedCards.length >= 2 ||
      this.selectedCards.includes(card)
    ) {
      return;
    }

    card.flip();
    this.selectedCards.push(card);

    if (this.selectedCards.length === 2) {
      this.canSelectCard = false;
      this.time.delayedCall(GAME_CONSTANTS.MATCH_DELAY, () => {
        this.checkMatch();
      });
    }
  }

  checkMatch() {
    const [card1, card2] = this.selectedCards;

    if (
      card1.cardData.id === card2.cardData.id &&
      card1.cardType !== card2.cardType
    ) {
      this.handleCorrectMatch(card1, card2);
    } else {
      this.handleWrongAnswer(card1, card2);
    }
  }

  handleCorrectMatch(card1, card2) {
    card1.setMatched();
    card2.setMatched();
    this.flyCardsOut(card1, card2);

    this.matchedPairs++;
    const pairScore = 100 * this.currentLevel;
    this.levelScore += pairScore;

    this.updateProgressBar();
    this.pairsText.setText(
      `${this.matchedPairs}/${GAME_CONSTANTS.PAIRS_PER_LEVEL}`
    );
    this.scoreText.setText(`SCORE: ${this.totalScore + this.levelScore}`);

    this.tweens.add({
      targets: this.scoreText,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 200,
      yoyo: true,
      ease: "Back.easeOut",
    });

    this.selectedCards = [];
    this.canSelectCard = true;

    if (this.matchedPairs >= GAME_CONSTANTS.PAIRS_PER_LEVEL) {
      if (this.timerEvent) {
        this.timerEvent.remove();
      }

      this.time.delayedCall(800, () => {
        this.showLevelCompleteOptions();
      });
    }
  }

  handleWrongAnswer(card1, card2) {
    card1.shake();
    card2.shake();

    this.time.delayedCall(1000, () => {
      card1.flipBack();
      card2.flipBack();
      this.selectedCards = [];
      this.canSelectCard = true;
    });
  }

  // ✅ FIXED: Direct transition to GameOverScene after Level 3
  showLevelCompleteOptions() {
    const remainingTime = this.timeRemaining || 0;
    const timeBonus = remainingTime * 10;
    const finalLevelScore = this.levelScore + timeBonus;
    this.totalScore += finalLevelScore;

    // ✅ FIXED: Go directly to GameOverScene after Level 3 with victory message
    if (this.currentLevel === 3) {
      console.log("🎉 GAME COMPLETE! All 3 levels finished!");

      this.shutdown();

      // ✅ Show GameOverScene directly with victory message
      this.scene.start("GameOverScene", {
        totalScore: this.totalScore,
        level: 3,
        reason: "🎉 Congratulations! You completed all 3 levels! 🎉",
      });
      return;
    }

    // ✅ For levels 1 and 2, show normal level complete options
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.8);
    overlay.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);

    const centerX = this.cameras.main.width / 2;
    const centerY = this.cameras.main.height / 2;

    const completionPanel = this.add.graphics();
    completionPanel.fillStyle(0x1a1a2e, 0.95);
    completionPanel.fillRoundedRect(centerX - 250, centerY - 150, 500, 300, 20);
    completionPanel.lineStyle(2, 0x54a0ff, 0.6);
    completionPanel.strokeRoundedRect(
      centerX - 250,
      centerY - 150,
      500,
      300,
      20
    );

    this.add
      .text(centerX, centerY - 100, `LEVEL ${this.currentLevel} COMPLETE!`, {
        fontFamily: "Arial Black",
        fontSize: "32px",
        fontWeight: "bold",
        fill: "#f1c40f",
        align: "center",
        shadow: {
          offsetX: 2,
          offsetY: 2,
          color: "#000000",
          blur: 6,
          fill: true,
        },
      })
      .setOrigin(0.5);

    this.add
      .text(centerX, centerY - 40, `Level Score: ${finalLevelScore}`, {
        fontFamily: "Arial",
        fontSize: "20px",
        fill: "#27ae60",
        align: "center",
      })
      .setOrigin(0.5);

    this.add
      .text(centerX, centerY - 10, `Total Score: ${this.totalScore}`, {
        fontFamily: "Arial",
        fontSize: "24px",
        fontWeight: "bold",
        fill: "#f39c12",
        align: "center",
      })
      .setOrigin(0.5);

    const nextLevelBtn = this.add.graphics();
    nextLevelBtn.fillGradientStyle(0x27ae60, 0x2ecc71, 0x27ae60, 0x2ecc71, 1);
    nextLevelBtn.fillRoundedRect(-100, -25, 200, 50, 25);
    nextLevelBtn.lineStyle(2, 0xffffff, 0.6);
    nextLevelBtn.strokeRoundedRect(-100, -25, 200, 50, 25);
    nextLevelBtn.x = centerX - 120;
    nextLevelBtn.y = centerY + 60;
    nextLevelBtn.setInteractive(
      new Phaser.Geom.Rectangle(-100, -25, 200, 50),
      Phaser.Geom.Rectangle.Contains
    );

    this.add
      .text(centerX - 120, centerY + 60, "NEXT LEVEL", {
        fontFamily: "Arial Black",
        fontSize: "16px",
        fontWeight: "bold",
        fill: "#ffffff",
        align: "center",
      })
      .setOrigin(0.5);

    const replayBtn = this.add.graphics();
    replayBtn.fillGradientStyle(0x3498db, 0x5dade2, 0x3498db, 0x5dade2, 1);
    replayBtn.fillRoundedRect(-100, -25, 200, 50, 25);
    replayBtn.lineStyle(2, 0xffffff, 0.6);
    replayBtn.strokeRoundedRect(-100, -25, 200, 50, 25);
    replayBtn.x = centerX + 120;
    replayBtn.y = centerY + 60;
    replayBtn.setInteractive(
      new Phaser.Geom.Rectangle(-100, -25, 200, 50),
      Phaser.Geom.Rectangle.Contains
    );

    this.add
      .text(centerX + 120, centerY + 60, "REPLAY LEVEL", {
        fontFamily: "Arial Black",
        fontSize: "16px",
        fontWeight: "bold",
        fill: "#ffffff",
        align: "center",
      })
      .setOrigin(0.5);

    nextLevelBtn.on("pointerdown", () => {
      this.shutdown();
      this.scene.start("GameScene", {
        level: this.currentLevel + 1,
        totalScore: this.totalScore,
      });
    });

    replayBtn.on("pointerdown", () => {
      this.shutdown();
      this.scene.start("GameScene", {
        level: this.currentLevel,
        totalScore: this.totalScore - finalLevelScore,
      });
    });
  }

  flyCardsOut(card1, card2) {
    this.tweens.add({
      targets: card1,
      x: -200,
      y: -200,
      rotation: -Math.PI,
      scaleX: 0.3,
      scaleY: 0.3,
      alpha: 0,
      duration: 800,
      ease: "Power2.easeIn",
    });

    this.tweens.add({
      targets: card2,
      x: this.cameras.main.width + 200,
      y: -200,
      rotation: Math.PI,
      scaleX: 0.3,
      scaleY: 0.3,
      alpha: 0,
      duration: 800,
      ease: "Power2.easeIn",
    });
  }

  // ✅ UPDATED: TimeUp now goes to GameOverScene
  handleTimeUp() {
    this.canSelectCard = false;
    this.shutdown();
    this.scene.start("GameOverScene", {
      level: this.currentLevel,
      totalScore: this.totalScore + this.levelScore,
      reason: "Time's up! ⏰",
    });
  }

  restartLevel() {
    if (this.timerEvent) {
      this.timerEvent.remove();
    }

    this.shutdown();
    this.scene.restart({
      level: this.currentLevel,
      totalScore: this.totalScore,
    });
  }
}
