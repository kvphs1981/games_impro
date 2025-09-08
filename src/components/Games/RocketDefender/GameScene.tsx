"use client";

import Phaser from "phaser";

type MCQ = {
  question: string;
  choices: string[];
  correctAnswer: string;
};

type EnemyLabel = {
  enemy: Phaser.GameObjects.GameObject;
  label: HTMLDivElement;
};

declare module "phaser" {
  interface Scene {
    enemyLabels: EnemyLabel[];
  }
}

export const createGameScene = (
  mcqs: MCQ[],
  onWrongAnswer: (questionIndex: number) => void,
  onGameEnd: (gameComplete: boolean) => void
) => {
  let enemy: Phaser.Physics.Arcade.Group | null = null;
  let downArrowGroup: Phaser.Physics.Arcade.Group | null = null;
  let upBulletGroup: Phaser.Physics.Arcade.Group | null = null;
  let player: Phaser.Physics.Arcade.Sprite | null = null;
  let cursors: Phaser.Types.Input.Keyboard.CursorKeys | undefined;
  let score = 0;
  let scoreText: Phaser.GameObjects.Text | null = null;
  let lives = 5;
  let hearts: Phaser.GameObjects.Image[] = [];
  let gameOverModal: Phaser.GameObjects.GameObject[] = [];
  let isGameOver = false;
  let currentWave = 1;
  let arrowSpeed = 200;
  let enemySpeed = 100;
  let playerSpeed = 300;
  let upBulletSpeed = 400;
  let enemyShootTimer: Phaser.Time.TimerEvent | null = null;
  let music: Phaser.Sound.BaseSound | undefined;
  let currentQuestionIndex = 0;
  let isFirstGame = true;
  let isAdvancingQuestion = false;

  let isMovingLeft = false;
  let isMovingRight = false;

  // Debug log callbacks at creation

  function preload(this: Phaser.Scene) {
    this.load.image("background", "/assets/games/rocketdefender/space-bg.jpg");
    this.load.image(
      "incorrect",
      "/assets/games/rocketdefender/character-o.png"
    );
    this.load.image("correct", "/assets/games/rocketdefender/character-g.png");
    this.load.image("heart", "/assets/games/rocketdefender/heart.png");
    this.load.image(
      "upBullet",
      "/assets/games/rocketdefender/bullet-foam-tip.png"
    );
    this.load.image("downArrow", "/assets/games/rocketdefender/arrow_down.png");
    this.load.image("life_lost", "/assets/games/rocketdefender/life_lost.png");
    this.load.image("fifty", "/assets/games/rocketdefender/fifty.png");
  }

  function showWinModal(scene: Phaser.Scene) {
    const labelsContainer = document.getElementById("labels-container");
    if (labelsContainer) {
      labelsContainer.style.display = "none";
    }

    onGameEnd(true);

    const width = scene.sys.game.config.width as number;
    const height = scene.sys.game.config.height as number;
    const modalBg = scene.add
      .graphics()
      .fillStyle(0x000000, 0.8)
      .fillRect(width / 2 - 200, height / 2 - 150, 400, 300)
      .setDepth(2000);
    const gameCompleteText = scene.add
      .text(width / 2, height / 2 - 80, "QUIZ COMPLETE!", {
        fontSize: "32px",
        color: "#00ff00",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setDepth(2001);
    const scoreDisplay = scene.add
      .text(width / 2, height / 2 - 20, `Final Score: ${score}`, {
        fontSize: "28px",
        color: "#fff",
      })
      .setOrigin(0.5)
      .setDepth(2001);
    const questionsCompleted = scene.add
      .text(
        width / 2,
        height / 2 + 20,
        `Questions: ${mcqs.length}/${mcqs.length}`,
        { fontSize: "20px", color: "#fff" }
      )
      .setOrigin(0.5)
      .setDepth(2001);
    const retryBtn = scene.add
      .text(width / 2, height / 2 + 80, "🔁 Play Again", {
        fontSize: "26px",
        color: "#00ff00",
        backgroundColor: "#333",
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive()
      .setDepth(2001);

    retryBtn.on("pointerdown", () => resetGame(scene));
    gameOverModal = [
      modalBg,
      gameCompleteText,
      scoreDisplay,
      questionsCompleted,
      retryBtn,
    ];
  }

  function resetGame(scene: Phaser.Scene) {
    const container = document.getElementById("labels-container");
    if (container) {
      container.style.display = "block";
      container.innerHTML = "";
    }
    if (enemyShootTimer) enemyShootTimer.destroy();
    gameOverModal.forEach((element) => element.destroy());

    score = 0;
    lives = 5;
    isGameOver = false;
    gameOverModal = [];
    hearts = [];
    currentWave = 1;
    arrowSpeed = 200;
    enemySpeed = 100;
    playerSpeed = 300;
    upBulletSpeed = 400;
    isAdvancingQuestion = false;
    isMovingLeft = false;
    isMovingRight = false;
    enemy = null;
    downArrowGroup = null;
    upBulletGroup = null;
    player = null;
    currentQuestionIndex = 0;
    updateQuestionCard();
    scene.scene.restart();
  }

  function createEnemies(scene: Phaser.Scene) {
    if (currentQuestionIndex >= mcqs.length) {
      isGameOver = true;
      scene.physics.pause();
      showWinModal(scene);
      return;
    }

    enemy = enemy ?? scene.physics.add.group();
    enemy.clear(true, true);

    for (let i = 0; i < 4; i++) {
      const enemySprite = enemy.create(
        150 + i * 200,
        165,
        "incorrect"
      ) as Phaser.Physics.Arcade.Sprite;
      if (enemySprite.body) {
        (enemySprite.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
        const direction = i % 2 === 0 ? enemySpeed : -enemySpeed;
        enemySprite.setVelocity(direction, 80);
        enemySprite.setBounce(1);
        enemySprite.setCollideWorldBounds(false);
        enemySprite.clearTint();
      }
    }

    scene.enemyLabels = [];
    const container = document.getElementById("labels-container");
    if (container) container.innerHTML = "";

    const questionData = mcqs[currentQuestionIndex];
    const shuffledAnswers = Phaser.Utils.Array.Shuffle([
      ...questionData.choices,
    ]);

    enemy.getChildren().forEach((enemySprite, index) => {
      const labelText = shuffledAnswers[index] || "No Answer";
      const isCorrect = labelText === questionData.correctAnswer;
      enemySprite.setData("isCorrect", isCorrect);
      enemySprite.setData("answerText", labelText);

      if (container) {
        const label = document.createElement("div");
        label.className = "answer-label";
        label.textContent = labelText;
        container.appendChild(label);
        scene.enemyLabels.push({ enemy: enemySprite, label });
      }
    });
    updateQuestionCard();
  }

  function updateQuestionCard() {
    if (currentQuestionIndex >= mcqs.length) return;
    const questionData = mcqs[currentQuestionIndex];
    const card = document.getElementById("question-card");
    if (card) {
      card.innerHTML = `<strong>Q${currentQuestionIndex + 1} of ${
        mcqs.length
      }:</strong> ${questionData.question}`;
    }
  }

  function shoot() {
    if (isGameOver || !player || !upBulletGroup) return;
    const bullet = upBulletGroup.create(
      player.x,
      player.y - 20,
      "upBullet"
    ) as Phaser.Physics.Arcade.Sprite;
    bullet.setScale(1.25);
    if (bullet.body) {
      (bullet.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      bullet.setVelocityY(-upBulletSpeed);
    }
  }

  const touchControls = {
    moveLeft: () => {
      isMovingLeft = true;
      isMovingRight = false;
    },
    moveRight: () => {
      isMovingRight = true;
      isMovingLeft = false;
    },
    stopMoving: () => {
      isMovingLeft = false;
      isMovingRight = false;
    },
    shoot: shoot,
    startGame: (scene: Phaser.Scene) => {
      if (isFirstGame) {
        scene.physics.resume();
        if (music) music.play();
        if (enemyShootTimer) enemyShootTimer.paused = false;
        isFirstGame = false;
      }
    },
  };

  function create(this: Phaser.Scene) {
    const bg = this.add.image(0, 0, "background").setOrigin(0, 0);
    bg.displayWidth = this.sys.game.config.width as number;
    bg.displayHeight = this.sys.game.config.height as number;

    createEnemies(this);

    downArrowGroup = this.physics.add.group();
    upBulletGroup = this.physics.add.group();

    enemyShootTimer = this.time.addEvent({
      delay: 3500,
      loop: true,
      callback: () => {
        if (isGameOver || !enemy || !downArrowGroup) return;
        const allEnemies = enemy.getChildren().filter((e) => e.active);
        const shooters = Phaser.Utils.Array.Shuffle(allEnemies).slice(0, 2);

        shooters.forEach((enemySpriteGO) => {
          const sprite = enemySpriteGO as Phaser.Physics.Arcade.Sprite;
          const bullet = downArrowGroup!.create(
            sprite.x,
            sprite.y + 20,
            "downArrow"
          ) as Phaser.Physics.Arcade.Sprite;
          bullet.setScale(1.25);
          if (bullet.body) {
            (bullet.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
            bullet.setVelocityY(arrowSpeed);
          }
        });
      },
    });

    player = this.physics.add.sprite(
      (this.sys.game.config.width as number) / 2,
      (this.sys.game.config.height as number) - 50,
      "correct"
    );
    player.setCollideWorldBounds(true);
    if (player.body)
      (player.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    player.clearTint();

    cursors = this.input.keyboard?.createCursorKeys();
    this.input.keyboard?.on("keydown-SPACE", shoot);

    const loseLife = () => {
      if (lives > 0) {
        lives--;
        hearts[lives].setVisible(false);
      }
    };

    const showGameOverModal = () => {
      const labelsContainer = document.getElementById("labels-container");
      if (labelsContainer) {
        labelsContainer.style.display = "none";
      }

      onGameEnd(false);

      const width = this.sys.game.config.width as number;
      const height = this.sys.game.config.height as number;
      const modalBg = this.add
        .graphics()
        .fillStyle(0x000000, 0.8)
        .fillRect(width / 2 - 200, height / 2 - 150, 400, 300)
        .setDepth(2000);
      const gameOverText = this.add
        .text(width / 2, height / 2 - 80, "GAME OVER", {
          fontSize: "36px",
          color: "#ff0000",
          fontFamily: "Arial",
        })
        .setOrigin(0.5)
        .setDepth(2001);
      const scoreDisplay = this.add
        .text(width / 2, height / 2 - 20, `Score: ${score}`, {
          fontSize: "28px",
          color: "#fff",
        })
        .setOrigin(0.5)
        .setDepth(2001);
      const questionsProgress = this.add
        .text(
          width / 2,
          height / 2 + 20,
          `Questions: ${currentQuestionIndex}/${mcqs.length}`,
          { fontSize: "20px", color: "#fff" }
        )
        .setOrigin(0.5)
        .setDepth(2001);
      const retryBtn = this.add
        .text(width / 2, height / 2 + 80, "🔁 Play Again", {
          fontSize: "26px",
          color: "#00ff00",
          backgroundColor: "#333",
          padding: { x: 20, y: 10 },
        })
        .setOrigin(0.5)
        .setInteractive()
        .setDepth(2001);

      retryBtn.on("pointerdown", () => resetGame(this));
      gameOverModal = [
        modalBg,
        gameOverText,
        scoreDisplay,
        questionsProgress,
        retryBtn,
      ];
    };

    const checkGameOver = () => {
      if (lives <= 0 && !isGameOver) {
        isGameOver = true;
        this.physics.pause();
        if (player) player.setTint(0xff0000);
        showGameOverModal();
      }
    };

    const showLifeLostIcon = (x: number, y: number) => {
      const icon = this.add
        .image(x, y, "life_lost")
        .setScale(0.2)
        .setDepth(300);
      this.time.delayedCall(300, () => icon.destroy());
    };

    const checkEnemyRespawn = () => {
      if (isGameOver || isAdvancingQuestion || !enemy) return;

      const incorrectEnemiesRemaining = enemy
        .getChildren()
        .filter((e) => e.getData("isCorrect") === false).length;

      if (incorrectEnemiesRemaining === 0 && lives > 0) {
        isAdvancingQuestion = true;
        currentWave++;
        currentQuestionIndex++;

        if (currentQuestionIndex >= mcqs.length) {
          isGameOver = true;
          this.physics.pause();
          showWinModal(this);
          return;
        }

        arrowSpeed += 20;
        enemySpeed += 10;

        this.time.delayedCall(1250, () => {
          createEnemies(this);
          isAdvancingQuestion = false;
        });
      }
    };

    // Main collision detection
    if (upBulletGroup && enemy) {
      this.physics.add.overlap(
        upBulletGroup,
        enemy,
        (bulletGO, enemyGO) => {
          const bullet = bulletGO as Phaser.Physics.Arcade.Sprite;
          const enemySprite = enemyGO as Phaser.Physics.Arcade.Sprite;

          if (
            !bullet.active ||
            !enemySprite.active ||
            !bullet.body ||
            !enemySprite.body
          ) {
            return;
          }

          bullet.body.enable = false;
          enemySprite.body.enable = false;

          const isCorrect = enemySprite.getData("isCorrect") as boolean;
          const answerText = enemySprite.getData("answerText") as string;

          let fiftyIcon: Phaser.GameObjects.Image | null = null;
          if (!isCorrect) {
            fiftyIcon = this.add
              .image(enemySprite.x, enemySprite.y, "fifty")
              .setScale(0.125);
          }

          this.time.delayedCall(250, () => {
            if (fiftyIcon) fiftyIcon.destroy();
            bullet.destroy();

            const labelInfo = this.enemyLabels.find(
              (item) => item.enemy === enemySprite
            );
            if (labelInfo) {
              labelInfo.label.remove();
              this.enemyLabels = this.enemyLabels.filter(
                (item) => item.enemy !== enemySprite
              );
            }

            enemySprite.destroy();

            if (isCorrect) {
              // Player shot correct answer - this is wrong!

              try {
                onWrongAnswer(currentQuestionIndex);
              } catch (error) {
                console.error(`❌ Error calling onWrongAnswer:`, error);
              }

              loseLife();
              showLifeLostIcon(enemySprite.x, enemySprite.y);
              checkGameOver();
            } else {
              // Player shot incorrect answer - this is good!

              score += 50;
              if (scoreText) scoreText.setText("Score: " + score);
              checkEnemyRespawn();
            }
          });
        },
        undefined,
        this
      );
    }

    if (player && downArrowGroup) {
      this.physics.add.overlap(player, downArrowGroup, (playerGO, arrowGO) => {
        const playerSprite = playerGO as Phaser.Physics.Arcade.Sprite;
        arrowGO.destroy();
        showLifeLostIcon(playerSprite.x, playerSprite.y);
        loseLife();
        checkGameOver();
      });
    }

    scoreText = this.add.text(20, 40, "Score: 0", {
      fontSize: "28px",
      color: "#fff",
    });

    for (let i = 0; i < 5; i++) {
      hearts.push(this.add.image(30 + i * 40, 90, "heart").setScale(0.05));
    }

    if (isFirstGame) {
      this.physics.pause();
      if (enemyShootTimer) enemyShootTimer.paused = true;
    }
  }

  function update(this: Phaser.Scene) {
    if (!player || !cursors || isGameOver) {
      if (player) player.setVelocityX(0);
      return;
    }

    player.setVelocityX(0);
    if (isMovingLeft || cursors.left.isDown) {
      player.setVelocityX(-playerSpeed);
    } else if (isMovingRight || cursors.right.isDown) {
      player.setVelocityX(playerSpeed);
    }

    if (this.enemyLabels) {
      this.enemyLabels.forEach(({ enemy, label }) => {
        const sprite = enemy as Phaser.Physics.Arcade.Sprite;
        if (sprite.active) {
          label.style.left = `${sprite.x}px`;
          label.style.top = `${sprite.y + 35}px`;
          label.style.transform = "translateX(-50%)";
        }
      });
    }

    const padding = 130;
    if (enemy) {
      enemy.children.iterate((child) => {
        const enemySprite = child as Phaser.Physics.Arcade.Sprite;
        if (!enemySprite.body) return true;

        const { x, y } = enemySprite;
        const { x: vx, y: vy } = enemySprite.body.velocity;
        const width = this.sys.game.config.width as number;
        const height = this.sys.game.config.height as number;

        if (x <= padding && vx < 0) enemySprite.setVelocityX(enemySpeed);
        if (x >= width - padding && vx > 0)
          enemySprite.setVelocityX(-enemySpeed);
        if (y <= padding && vy < 0) enemySprite.setVelocityY(100);
        if (y >= height - padding && vy > 0) enemySprite.setVelocityY(-100);

        return true;
      });
    }

    upBulletGroup?.children.iterate((child) => {
      const bullet = child as Phaser.Physics.Arcade.Sprite;
      if (bullet && bullet.y < -20) {
        bullet.destroy();
      }
      return true;
    });

    downArrowGroup?.children.iterate((child) => {
      const bullet = child as Phaser.Physics.Arcade.Sprite;
      if (bullet && bullet.y > (this.sys.game.config.height as number)) {
        bullet.destroy();
      }
      return true;
    });
  }

  return {
    preload,
    create,
    update,
    touchControls,
  };
};
