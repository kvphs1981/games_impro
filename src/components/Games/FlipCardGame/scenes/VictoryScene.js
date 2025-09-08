export class VictoryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'VictoryScene' });
    }

    create(data) {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;

        this.createSimpleBackground();

        // ✅ MINIMAL: Simple victory title with basic fade-in
        const victoryTitle = this.add.text(centerX, centerY - 150, 'VICTORY!', {
            fontFamily: 'Arial',
            fontSize: '80px',
            fontWeight: 'bold',
            fill: '#f1c40f',
            align: 'center',
            stroke: '#2c3e50',
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(centerX, centerY - 80, 'Congratulations!\nYou matched all the pairs!', {
            fontFamily: 'Arial',
            fontSize: '32px',
            fontWeight: 'bold',
            fill: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);

        const score = data.score || 10;
        const time = data.time || 0;
        const difficulty = data.difficulty || 'easy';
        
        this.add.text(centerX, centerY - 10, `${difficulty.toUpperCase()} MODE COMPLETE!`, {
            fontFamily: 'Arial',
            fontSize: '24px',
            fill: '#3498db',
            align: 'center'
        }).setOrigin(0.5);

        this.add.text(centerX, centerY + 30, `Final Score: ${score} / ${data.totalPairs || 10} pairs`, {
            fontFamily: 'Arial',
            fontSize: '28px',
            fill: '#27ae60',
            align: 'center'
        }).setOrigin(0.5);

        if (time > 0) {
            const minutes = Math.floor(time / 60);
            const seconds = time % 60;
            this.add.text(centerX, centerY + 70, `Time: ${minutes}:${seconds.toString().padStart(2, '0')}`, {
                fontFamily: 'Arial',
                fontSize: '24px',
                fill: '#f39c12',
                align: 'center'
            }).setOrigin(0.5);
        }

        this.createCenteredButtons(centerX, centerY);
        
        // ✅ MINIMAL: Simple animations only
        this.createMinimalAnimations(victoryTitle);
    }

    createSimpleBackground() {
        // Simple static gradient background
        const bg = this.add.graphics();
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;
        
        bg.fillGradientStyle(0x2ecc71, 0x27ae60, 0x3498db, 0x2980b9, 1);
        bg.fillRect(0, 0, width, height);
    }

    createMinimalAnimations(victoryTitle) {
        // ✅ MINIMAL ANIMATION 1: Simple title pulse (no color cycling)
        this.tweens.add({
            targets: victoryTitle,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 1500,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });

        // ✅ MINIMAL ANIMATION 2: Simple fade-in for all elements
        const allElements = this.children.list;
        allElements.forEach((element, index) => {
            if (element !== victoryTitle) {
                element.setAlpha(0);
                this.tweens.add({
                    targets: element,
                    alpha: 1,
                    duration: 800,
                    delay: index * 100,
                    ease: 'Power1.easeOut'
                });
            }
        });
    }

    createCenteredButtons(centerX, centerY) {
        const playAgainBtn = this.add.image(centerX - 120, centerY + 150, 'restart-btn')
            .setInteractive()
            .setScale(1);

        playAgainBtn.on('pointerdown', () => {
            this.scene.start('GameScene', { difficulty: 'easy' });
        });

        playAgainBtn.on('pointerover', () => {
            playAgainBtn.setScale(1.1);
        });

        playAgainBtn.on('pointerout', () => {
            playAgainBtn.setScale(1);
        });

        const menuBtn = this.add.image(centerX + 120, centerY + 150, 'menu-btn')
            .setInteractive()
            .setScale(1);

        menuBtn.on('pointerdown', () => {
            this.scene.start('MenuScene');
        });

        menuBtn.on('pointerover', () => {
            menuBtn.setScale(1.1);
        });

        menuBtn.on('pointerout', () => {
            menuBtn.setScale(1);
        });
    }
}
