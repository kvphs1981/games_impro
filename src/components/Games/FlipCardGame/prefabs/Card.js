import { GAME_CONSTANTS } from '../data/constants.js';

export class Card extends Phaser.GameObjects.Container {
    constructor(scene, x, y, cardData, cardType) {
        super(scene, x, y);
        this.scene = scene;
        this.cardData = cardData;
        this.cardType = cardType;
        this.isFlipped = false;
        this.isFlipping = false;
        this.isMatched = false;
        this.createCard();
        this.setInteractive();
        scene.add.existing(this);
    }

    createCard() {
        const halfWidth = GAME_CONSTANTS.CARD_WIDTH / 2;
        const halfHeight = GAME_CONSTANTS.CARD_HEIGHT / 2;

        // ✅ CLEAN CARD BACK DESIGN
        this.cardBack = this.scene.add.graphics();
        // Background
        this.cardBack.fillStyle(0x3498db);
        this.cardBack.fillRoundedRect(-halfWidth, -halfHeight, GAME_CONSTANTS.CARD_WIDTH, GAME_CONSTANTS.CARD_HEIGHT, 15);
        // Border
        this.cardBack.lineStyle(4, 0x2980b9);
        this.cardBack.strokeRoundedRect(-halfWidth, -halfHeight, GAME_CONSTANTS.CARD_WIDTH, GAME_CONSTANTS.CARD_HEIGHT, 15);
        // Center circle
        this.cardBack.fillStyle(0x1abc9c);
        this.cardBack.fillCircle(0, 0, 25);

        // Question mark
        const questionMark = this.scene.add.text(0, 0, '?', {
            fontFamily: 'Arial',
            fontSize: '48px',
            fontWeight: 'bold',
            fill: '#ffffff'
        }).setOrigin(0.5);

        this.add(this.cardBack);
        this.add(questionMark);

        // ✅ CLEAN CARD FRONT DESIGN
        this.cardFrontGraphics = this.scene.add.graphics();
        const isQuestion = this.cardType === 'question';
        const bgColor = isQuestion ? 0xe74c3c : 0x27ae60;

        // Front background
        this.cardFrontGraphics.fillStyle(bgColor);
        this.cardFrontGraphics.fillRoundedRect(-halfWidth, -halfHeight, GAME_CONSTANTS.CARD_WIDTH, GAME_CONSTANTS.CARD_HEIGHT, 15);

        // Front border
        this.cardFrontGraphics.lineStyle(4, 0x2c3e50);
        this.cardFrontGraphics.strokeRoundedRect(-halfWidth, -halfHeight, GAME_CONSTANTS.CARD_WIDTH, GAME_CONSTANTS.CARD_HEIGHT, 15);

        // ✅ UPDATED: Direct access to question/answer (no .text property)
        const text = isQuestion ? this.cardData.question : this.cardData.answer;

        const cardText = this.scene.add.text(0, -10, text, {
            fontFamily: 'Arial',
            fontSize: '20px',
            fontWeight: 'bold',
            fill: '#ffffff',
            align: 'center',
            wordWrap: { width: GAME_CONSTANTS.CARD_WIDTH - 20, useAdvancedWrap: true }
        }).setOrigin(0.5);

        // Type indicator
        const typeText = this.scene.add.text(0, halfHeight - 20, isQuestion ? 'QUESTION' : 'ANSWER', {
            fontFamily: 'Arial',
            fontSize: '15px',
            fontWeight: 'bold',
            fill: '#ffffff',
            alpha: 0.8
        }).setOrigin(0.5);

        this.cardFront = this.scene.add.container(0, 0, [this.cardFrontGraphics, cardText, typeText]);
        this.cardFront.setVisible(false);
        this.add(this.cardFront);
        
        this.setSize(GAME_CONSTANTS.CARD_WIDTH, GAME_CONSTANTS.CARD_HEIGHT);
    }

    flip(callback) {
        if (this.isFlipping || this.isMatched) return;
        this.isFlipping = true;

        // Smooth flip animation
        this.scene.tweens.add({
            targets: this,
            scaleX: 0,
            duration: GAME_CONSTANTS.FLIP_DURATION / 2,
            ease: 'Power2.easeIn',
            onComplete: () => {
                // Switch faces
                if (this.isFlipped) {
                    this.cardFront.setVisible(false);
                    this.cardBack.setVisible(true);
                    this.list[1].setVisible(true);
                } else {
                    this.cardBack.setVisible(false);
                    this.list[1].setVisible(false);
                    this.cardFront.setVisible(true);
                }

                this.isFlipped = !this.isFlipped;

                this.scene.tweens.add({
                    targets: this,
                    scaleX: 1,
                    duration: GAME_CONSTANTS.FLIP_DURATION / 2,
                    ease: 'Power2.easeOut',
                    onComplete: () => {
                        this.isFlipping = false;
                        if (callback) callback();
                    }
                });
            }
        });
    }

    flipBack() {
        if (!this.isFlipped || this.isFlipping) return;
        this.flip();
    }

    setMatched() {
        this.isMatched = true;
        // Success glow effect
        this.scene.tweens.add({
            targets: this,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 200,
            yoyo: true
        });
    }

    shake() {
        const originalX = this.x;
        // Shake animation for wrong answer
        this.scene.tweens.add({
            targets: this,
            x: originalX - 15,
            duration: 100,
            yoyo: true,
            repeat: 3,
            onComplete: () => {
                this.x = originalX;
            }
        });
    }
}
