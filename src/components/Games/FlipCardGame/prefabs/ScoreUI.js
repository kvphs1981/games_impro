export class ScoreUI extends Phaser.GameObjects.Container {
    constructor(scene, x, y, maxPairs = 10, timeLimit = 60) {
        super(scene, x, y);
        
        this.scene = scene;
        this.maxPairs = maxPairs;  // This should be 6 for easy mode
        this.currentPairs = 0;
        this.timeLimit = timeLimit;
        this.timeRemaining = timeLimit;
        this.gameActive = true;
        
        this.createUI();
        this.startTimer();
        
        scene.add.existing(this);
    }
    
    createUI() {
        this.bgPanel = this.scene.add.graphics();
        this.bgPanel.fillStyle(0x2c3e50, 0.9);
        this.bgPanel.fillRoundedRect(-180, -40, 360, 80, 10);
        this.bgPanel.lineStyle(2, 0x3498db, 1);
        this.bgPanel.strokeRoundedRect(-180, -40, 360, 80, 10);
        this.add(this.bgPanel);
        
        this.timerText = this.scene.add.text(-120, -5, '⏰ 1:00', {
            fontFamily: 'Arial',
            fontSize: '22px',
            fontWeight: 'bold',
            fill: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);
        this.add(this.timerText);
        
        // ✅ FIXED: Use this.maxPairs instead of hardcoded value
        this.scoreText = this.scene.add.text(120, -5, `Pairs: 0 / ${this.maxPairs}`, {
            fontFamily: 'Arial',
            fontSize: '20px',
            fontWeight: 'bold',
            fill: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);
        this.add(this.scoreText);
        
        this.progressBg = this.scene.add.graphics();
        this.progressBg.fillStyle(0x34495e);
        this.progressBg.fillRoundedRect(-160, 15, 320, 8, 4);
        this.add(this.progressBg);
        
        this.progressFill = this.scene.add.graphics();
        this.add(this.progressFill);
        
        this.updateProgressBar();
        this.updateTimer();
    }
    
    startTimer() {
        this.timerEvent = this.scene.time.addEvent({
            delay: 1000,
            callback: this.updateTimer,
            callbackScope: this,
            loop: true
        });
    }
    
    updateTimer() {
        if (!this.gameActive) return;
        
        this.timeRemaining--;
        
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        
        let color = '#ffffff';
        if (this.timeRemaining <= 10) {
            color = '#e74c3c';
        } else if (this.timeRemaining <= 30) {
            color = '#f39c12';
        }
        
        this.timerText.setFill(color);
        this.timerText.setText(`⏰ ${minutes}:${seconds.toString().padStart(2, '0')}`);
        
        if (this.timeRemaining <= 0) {
            this.gameActive = false;
            this.scene.handleTimeUp();
        }
    }
    
    updateScore(newScore) {
        if (newScore > this.currentPairs) {
            this.animateScoreIncrease();
        }
        
        this.currentPairs = newScore;
        // ✅ FIXED: Use this.maxPairs for dynamic pairs display
        this.scoreText.setText(`Pairs: ${this.currentPairs} / ${this.maxPairs}`);
        this.updateProgressBar();
    }
    
    animateScoreIncrease() {
        this.scene.tweens.add({
            targets: this.scoreText,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 200,
            yoyo: true,
            ease: 'Power2'
        });
    }
    
    updateProgressBar() {
        const progress = this.currentPairs / this.maxPairs;
        
        this.progressFill.clear();
        
        if (progress > 0) {
            let color = 0xe74c3c;
            if (progress > 0.3) color = 0xf39c12;
            if (progress > 0.6) color = 0x2ecc71;
            if (progress >= 1) color = 0xf1c40f;
            
            this.progressFill.fillStyle(color);
            this.progressFill.fillRoundedRect(-160, 15, 320 * progress, 8, 4);
        }
    }
    
    getGameStats() {
        return {
            pairs: this.currentPairs,
            maxPairs: this.maxPairs,
            timeRemaining: this.timeRemaining,
            timeElapsed: this.timeLimit - this.timeRemaining,
            isComplete: this.currentPairs >= this.maxPairs
        };
    }
    
    pauseTimer() {
        if (this.timerEvent) {
            this.timerEvent.paused = true;
        }
    }
    
    resumeTimer() {
        if (this.timerEvent) {
            this.timerEvent.paused = false;
        }
    }
    
    stopTimer() {
        this.gameActive = false;
        if (this.timerEvent) {
            this.timerEvent.destroy();
            this.timerEvent = null;
        }
    }
    
    reset() {
        this.currentPairs = 0;
        this.timeRemaining = this.timeLimit;
        this.gameActive = true;
        this.updateScore(0);
        this.updateTimer();
    }
    
    destroy() {
        this.stopTimer();
        super.destroy();
    }
}
