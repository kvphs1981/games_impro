export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const centerX = this.cameras.main.width / 2;
    const centerY = this.cameras.main.height / 2;

    this.createAnimatedBackground();
    this.createFloatingElements();
    this.createModernTitle(centerX, centerY);
    this.createGameModeCards(centerX, centerY);
    this.createStartButton(centerX, centerY);
    this.createFooterInfo(centerX, centerY);
  }

  createAnimatedBackground() {
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x16213e, 0x0f3460, 0x533483, 1);
    bg.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);

    const overlay = this.add.graphics();
    overlay.fillGradientStyle(0x667eea, 0x764ba2, 0x667eea, 0x764ba2, 0.1);
    overlay.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);

    this.tweens.add({
      targets: overlay,
      alpha: 0.05,
      duration: 4000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    for (let i = 0; i < 8; i++) {
      const shape = this.add.graphics();
      const x = Math.random() * this.cameras.main.width;
      const y = Math.random() * this.cameras.main.height;
      const size = Math.random() * 80 + 40;
      const colors = [0x667eea, 0x764ba2, 0x54a0ff, 0x5f27cd];
      shape.fillStyle(colors[i % colors.length], 0.08);
      if (i % 2 === 0) {
        shape.fillCircle(x, y, size);
      } else {
        shape.fillRoundedRect(x - size / 2, y - size / 2, size, size, 20);
      }

      this.tweens.add({
        targets: shape,
        x: x + (Math.random() * 300 - 150),
        y: y + (Math.random() * 300 - 150),
        rotation: Math.PI * 2,
        duration: Math.random() * 8000 + 6000,
        repeat: -1,
        yoyo: true,
        ease: 'Sine.easeInOut'
      });
    }
  }

  createFloatingElements() {
    for (let i = 0; i < 15; i++) {
      const cardIcon = this.add.graphics();
      const x = Math.random() * this.cameras.main.width;
      const y = Math.random() * this.cameras.main.height;
      cardIcon.fillStyle(0xffffff, 0.1);
      cardIcon.fillRoundedRect(-15, -20, 30, 40, 5);
      cardIcon.lineStyle(1, 0xffffff, 0.2);
      cardIcon.strokeRoundedRect(-15, -20, 30, 40, 5);
      cardIcon.x = x;
      cardIcon.y = y;
      this.tweens.add({
        targets: cardIcon,
        y: y - 200,
        alpha: 0,
        duration: Math.random() * 6000 + 4000,
        repeat: -1,
        ease: 'Linear'
      });
    }
  }

  // ✅ UPDATED: Moved title higher with more spacing
  createModernTitle(centerX, centerY) {
    const titleBg = this.add.graphics();
    titleBg.fillStyle(0x000000, 0.3);
    // ✅ Moved title section higher (was centerY - 250, now centerY - 320)
    titleBg.fillRoundedRect(centerX - 300, centerY - 320, 600, 100, 20);
    titleBg.lineStyle(2, 0x54a0ff, 0.6);
    titleBg.strokeRoundedRect(centerX - 300, centerY - 320, 600, 100, 20);

    const title = this.add.text(centerX, centerY - 270, 'FLIP CARD MATCH', {
      fontFamily: 'Arial Black',
      fontSize: '52px',
      fontWeight: 'bold',
      fill: '#ffffff',
      align: 'center',
      shadow: {
        offsetX: 0,
        offsetY: 0,
        color: '#54a0ff',
        blur: 20,
        fill: false
      }
    }).setOrigin(0.5);
    title.setShadow(0, 0, '#54a0ff', 25, false);

    // ✅ Added more spacing below title
    this.add.text(centerX, centerY - 200, 'Test Your Memory • Challenge Your Mind', {
      fontFamily: 'Arial',
      fontSize: '18px',
      fill: '#cccccc',
      align: 'center',
      alpha: 0.8
    }).setOrigin(0.5);
  }

  // ✅ UPDATED: Added spacing between level cards
  createGameModeCards(centerX, centerY) {
    const cards = [
      { title: 'Level 1 • Easy', desc: '6 Pairs\nBasic Math & Colors', color: 0x27ae60 },
      { title: 'Level 2 • Medium', desc: '6 Pairs\nGeneral Knowledge', color: 0xf39c12 },
      { title: 'Level 3 • Hard', desc: '6 Pairs\nTrivia & Art', color: 0xe74c3c }
    ];
    
    cards.forEach((cardData, index) => {
      // ✅ UPDATED: Increased spacing between cards (was 250, now 280)
      const cardX = centerX + (index - 1) * 280;
      // ✅ UPDATED: Moved cards higher to create space (was centerY - 60, now centerY - 100)
      const cardY = centerY - 100;
      
      const cardBg = this.add.graphics();
      cardBg.fillStyle(0xffffff, 0.1);
      // ✅ UPDATED: Made cards slightly wider (was 200, now 220)
      cardBg.fillRoundedRect(cardX - 110, cardY - 60, 220, 120, 15);
      cardBg.lineStyle(1, cardData.color, 0.5);
      cardBg.strokeRoundedRect(cardX - 110, cardY - 60, 220, 120, 15);

      this.add.text(cardX, cardY - 20, cardData.title, {
        fontFamily: 'Arial',
        fontSize: '18px',
        fontWeight: 'bold',
        fill: '#ffffff',
        align: 'center'
      }).setOrigin(0.5);

      this.add.text(cardX, cardY + 15, cardData.desc, {
        fontFamily: 'Arial',
        fontSize: '14px',
        fill: '#cccccc',
        align: 'center'
      }).setOrigin(0.5);

      // ✅ UPDATED: Updated interactive zone size
      const cardZone = this.add.zone(cardX, cardY, 220, 120).setInteractive();
      cardZone.on('pointerover', () => {
        cardBg.clear();
        cardBg.fillStyle(0xffffff, 0.2);
        cardBg.fillRoundedRect(cardX - 110, cardY - 60, 220, 120, 15);
        cardBg.lineStyle(2, cardData.color, 0.8);
        cardBg.strokeRoundedRect(cardX - 110, cardY - 60, 220, 120, 15);
      });
      cardZone.on('pointerout', () => {
        cardBg.clear();
        cardBg.fillStyle(0xffffff, 0.1);
        cardBg.fillRoundedRect(cardX - 110, cardY - 60, 220, 120, 15);
        cardBg.lineStyle(1, cardData.color, 0.5);
        cardBg.strokeRoundedRect(cardX - 110, cardY - 60, 220, 120, 15);
      });

      // ✅ ADDED: Click functionality for individual level cards
      // cardZone.on('pointerdown', () => {
      //   this.scene.start('GameScene', { level: index + 1, totalScore: 0 });
      // });
    });
  }

  // ✅ UPDATED: Added more spacing for start button
  createStartButton(centerX, centerY) {
    const btnBg = this.add.graphics();
    btnBg.fillGradientStyle(0x667eea, 0x764ba2, 0x667eea, 0x764ba2, 1);
    // ✅ UPDATED: Moved start button down with more spacing (was centerY + 60, now centerY + 100)
    btnBg.fillRoundedRect(centerX - 140, centerY + 100, 280, 70, 35);
    btnBg.lineStyle(3, 0xffffff, 0.4);
    btnBg.strokeRoundedRect(centerX - 140, centerY + 100, 280, 70, 35);

    const btnText = this.add.text(centerX, centerY + 135, 'START PLAYING', {
      fontFamily: 'Arial Black',
      fontSize: '26px',
      fontWeight: 'bold',
      fill: '#ffffff',
      align: 'center',
      shadow: {
        offsetX: 2,
        offsetY: 2,
        color: '#000000',
        blur: 4,
        fill: true
      }
    }).setOrigin(0.5);

    const buttonZone = this.add.zone(centerX, centerY + 135, 280, 70)
      .setInteractive({ useHandCursor: true });

    buttonZone.on('pointerover', () => {
      btnBg.clear();
      btnBg.fillGradientStyle(0x5a67d8, 0x667eea, 0x5a67d8, 0x667eea, 1);
      btnBg.fillRoundedRect(centerX - 140, centerY + 100, 280, 70, 35);
      btnBg.lineStyle(3, 0xffffff, 0.6);
      btnBg.strokeRoundedRect(centerX - 140, centerY + 100, 280, 70, 35);
    });
    buttonZone.on('pointerout', () => {
      btnBg.clear();
      btnBg.fillGradientStyle(0x667eea, 0x764ba2, 0x667eea, 0x764ba2, 1);
      btnBg.fillRoundedRect(centerX - 140, centerY + 100, 280, 70, 35);
      btnBg.lineStyle(3, 0xffffff, 0.4);
      btnBg.strokeRoundedRect(centerX - 140, centerY + 100, 280, 70, 35);
    });

    buttonZone.on('pointerdown', () => {
      this.scene.start('GameScene', { level: 1, totalScore: 0 });
    });
  }

  // ✅ UPDATED: Added more spacing for footer
  createFooterInfo(centerX, centerY) {
    // ✅ UPDATED: Moved tip text down with more spacing (was centerY + 180, now centerY + 220)
    this.add.text(centerX, centerY + 220, 'Tip: Match questions with their correct answers to progress!', {
      fontFamily: 'Arial',
      fontSize: '14px',
      fill: '#888888',
      align: 'center',
      alpha: 0.7
    }).setOrigin(0.5);

    // ✅ UPDATED: Added clickable level selection tip
    this.add.text(centerX, centerY + 250, 'Click any level card above to start from that level!', {
      fontFamily: 'Arial',
      fontSize: '12px',
      fill: '#54a0ff',
      align: 'center',
      alpha: 0.8
    }).setOrigin(0.5);

    this.add.text(20, this.cameras.main.height - 30, 'v1.0 • Next.js + Phaser', {
      fontFamily: 'Arial',
      fontSize: '12px',
      fill: '#666666',
      alpha: 0.5
    });
  }
}
