export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.finalScore = data.totalScore || 0;
    this.level = data.level || 1;
    this.reason = data.reason || 'Game Over';
  }

  create() {
    const centerX = this.cameras.main.width / 2;
    const centerY = this.cameras.main.height / 2;

    this.createBackground();
    this.createGameOverPanel(centerX, centerY);
    this.createButtons(centerX, centerY);
  }

  createBackground() {
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0f0f23, 0x1a1a2e, 0x16213e, 0x0f3460, 1);
    bg.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);

    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.7);
    overlay.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);
  }

  createGameOverPanel(centerX, centerY) {
    const panel = this.add.graphics();
    panel.fillStyle(0x1a1a2e, 0.95);
    panel.fillRoundedRect(centerX - 250, centerY - 180, 500, 360, 20);
    panel.lineStyle(2, 0xe74c3c, 0.6);
    panel.strokeRoundedRect(centerX - 250, centerY - 180, 500, 360, 20);

    const title = this.reason.includes('Congratulations') ? 'VICTORY!' : 'GAME OVER';
    const color = this.reason.includes('Congratulations') ? '#f1c40f' : '#e74c3c';

    this.add.text(centerX, centerY - 120, title, {
      fontFamily: 'Arial Black',
      fontSize: '42px',
      fontWeight: 'bold',
      fill: color,
      align: 'center'
    }).setOrigin(0.5);

    if (this.reason) {
      this.add.text(centerX, centerY - 60, this.reason, {
        fontFamily: 'Arial',
        fontSize: '20px',
        fill: '#ffffff',
        align: 'center',
        wordWrap: { width: 400 }
      }).setOrigin(0.5);
    }

    this.add.text(centerX, centerY - 20, `Final Score: ${this.finalScore}`, {
      fontFamily: 'Arial',
      fontSize: '24px',
      fontWeight: 'bold',
      fill: '#f39c12',
      align: 'center'
    }).setOrigin(0.5);

    this.add.text(centerX, centerY + 10, `Level Reached: ${this.level}`, {
      fontFamily: 'Arial',
      fontSize: '18px',
      fill: '#cccccc',
      align: 'center'
    }).setOrigin(0.5);
  }

  createButtons(centerX, centerY) {
    // Try Again button
    const tryAgainBtn = this.add.graphics();
    tryAgainBtn.fillGradientStyle(0x27ae60, 0x2ecc71, 0x27ae60, 0x2ecc71, 1);
    tryAgainBtn.fillRoundedRect(-100, -30, 200, 60, 25);
    tryAgainBtn.x = centerX - 130;
    tryAgainBtn.y = centerY + 80;
    tryAgainBtn.setInteractive(new Phaser.Geom.Rectangle(-100, -30, 200, 60), Phaser.Geom.Rectangle.Contains);

    this.add.text(centerX - 130, centerY + 80, 'TRY AGAIN', {
      fontFamily: 'Arial Black',
      fontSize: '18px',
      fontWeight: 'bold',
      fill: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);

    // Main Menu button
    const menuBtn = this.add.graphics();
    menuBtn.fillGradientStyle(0x3498db, 0x5dade2, 0x3498db, 0x5dade2, 1);
    menuBtn.fillRoundedRect(-100, -30, 200, 60, 25);
    menuBtn.x = centerX + 130;
    menuBtn.y = centerY + 80;
    menuBtn.setInteractive(new Phaser.Geom.Rectangle(-100, -30, 200, 60), Phaser.Geom.Rectangle.Contains);

    this.add.text(centerX + 130, centerY + 80, 'MAIN MENU', {
      fontFamily: 'Arial Black',
      fontSize: '18px',
      fontWeight: 'bold',
      fill: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);

    tryAgainBtn.on('pointerdown', () => {
      this.scene.start('GameScene', { level: 1, totalScore: 0 });
    });

    menuBtn.on('pointerdown', () => {
      this.scene.start('MenuScene');
    });
  }
}
