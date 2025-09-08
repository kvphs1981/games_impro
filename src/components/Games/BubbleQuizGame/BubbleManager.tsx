import React, { useRef, useCallback } from 'react';

export interface QuizQuestion {
  question: string;
  correct: string;
  options: string[];
}

export interface GameState {
  score: number;
  lives: number;
  currentQuestionIndex: number;
  gameRunning: boolean;
  bubbleRadius: number;
  textSize: number;
  textWrapWidth: number;
}

interface BubbleManagerProps {
  gameState: GameState;
  soundManager: any;
  onAnswerSelected: (isCorrect: boolean) => void;
  onBubbleDestroyed: (bubble: any) => void;
  isProcessingAnswer: boolean;
}

// Enhanced Bubble class with improved collision system
export class Fruit {
  scene: any;
  text: string;
  isCorrect: boolean;
  sliced: boolean;
  movePattern: string;
  bubbleRadius: number;
  textWrapWidth: number;
  fontSize: number;
  graphics: any;
  textObj: any;
  container: any;
  body: any;
  rotationSpeed: number;
  lifeTimer: any;
  floatTween: any;
  floatPhase: number = 0;
  floatAmplitude: number = 0;
  floatSpeed: number = 0;
  driftSpeed: number = 0;
  angle: number = 0;
  spiralRadius: number = 0;
  spiralGrowth: number = 0;
  spiralSpeed: number = 0;
  centerX: number = 0;
  centerY: number = 0;
  zigzagDirection: number = 1;
  zigzagSpeed: number = 100;
  changeDirectionTimer: number = 0;
  destroyed: boolean = false;
  id: string;
  mass: number = 1;
  lastCollisionTime: number = 0;
  onAnswerSelected: (isCorrect: boolean) => void;
  onDestroyed: (bubble: any) => void;
  soundManager: any;
  isProcessingAnswer: boolean;

  constructor(
    scene: any, 
    x: number, 
    y: number, 
    text: string, 
    isCorrect: boolean, 
    gameState: GameState,
    soundManager: any,
    onAnswerSelected: (isCorrect: boolean) => void,
    onDestroyed: (bubble: any) => void,
    isProcessingAnswer: boolean,
    movePattern: string = 'float'
  ) {
    this.scene = scene;
    this.text = text;
    this.isCorrect = isCorrect;
    this.sliced = false;
    this.movePattern = movePattern;
    this.destroyed = false;
    this.id = `bubble_${Date.now()}_${Math.random()}`;
    this.lastCollisionTime = 0;
    this.onAnswerSelected = onAnswerSelected;
    this.onDestroyed = onDestroyed;
    this.soundManager = soundManager;
    this.isProcessingAnswer = isProcessingAnswer;
    
    this.bubbleRadius = gameState.bubbleRadius;
    this.textWrapWidth = gameState.textWrapWidth;
    this.fontSize = gameState.textSize;
    this.mass = 1 + (this.bubbleRadius / 100);
    
    this.graphics = scene.add.graphics();
    this.createBubbleGraphics();
    
    this.textObj = scene.add.text(0, 0, text, {
      fontSize: `${this.fontSize}px`,
      fill: '#001f3f',
      align: 'center',
      wordWrap: { width: this.textWrapWidth },
      fontWeight: 'bold',
      fontFamily: 'Arial, sans-serif',
      stroke: '#FFFFFF',
      strokeThickness: 3,
      padding: { x: 8, y: 6 }
    }).setOrigin(0.5);
    
    this.container = scene.add.container(x, y, [this.graphics, this.textObj]);
    
    scene.physics.world.enable(this.container);
    this.body = this.container.body;
    this.body.setBounce(0.6, 0.6);
    this.body.setCollideWorldBounds(true);
    this.body.setDrag(0.98);
    this.body.setCircle(this.bubbleRadius);
    
    this.setMovementPattern();
    
    const hitAreaSize = this.bubbleRadius * 2;
    this.container.setSize(hitAreaSize, hitAreaSize);
    this.container.setInteractive();
    this.container.on('pointerdown', () => this.slice());
    
    this.rotationSpeed = (Math.random() * 2 - 1);

    this.floatTween = scene.tweens.add({
      targets: this.container,
      y: this.container.y - 8,
      duration: 2500 + Math.random() * 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  setMovementPattern() {
    switch(this.movePattern) {
      case 'float':
        const initialVelX = Math.random() * 200 - 100;
        const initialVelY = Math.random() * 80 - 150;
        this.body.setVelocity(initialVelX, initialVelY);
        this.floatPhase = Math.random() * Math.PI * 2;
        this.floatAmplitude = Math.random() * 30 + 20;
        this.floatSpeed = Math.random() * 0.02 + 0.015;
        this.driftSpeed = Math.random() * 30 + 15;
        break;
        
      case 'spiral':
        this.angle = 0;
        this.spiralRadius = 40;
        this.spiralGrowth = 1.5;
        this.spiralSpeed = 0.008;
        this.centerX = this.container.x;
        this.centerY = this.container.y;
        this.body.setVelocity(0, -80);
        break;
        
      case 'zigzag':
        this.body.setVelocityY(-100);
        this.zigzagDirection = 1;
        this.zigzagSpeed = 80;
        this.changeDirectionTimer = 0;
        break;
        
      case 'drift':
        const driftVelX = Math.random() * 120 - 60;
        const driftVelY = Math.random() * 50 - 120;
        this.body.setVelocity(driftVelX, driftVelY);
        break;
    }
  }

  updateMovement() {
    if (this.sliced || this.destroyed) return;
    
    this.container.rotation += this.rotationSpeed * 0.008;
    
    switch(this.movePattern) {
      case 'float':
        this.floatPhase += this.floatSpeed;
        const currentVelX = this.body.velocity.x;
        const currentVelY = this.body.velocity.y;
        const floatForceX = Math.cos(this.floatPhase) * 0.5;
        const floatForceY = Math.sin(this.floatPhase * 1.2) * 0.8;
        
        this.body.setVelocity(currentVelX + floatForceX, currentVelY + floatForceY);
        
        if (Math.abs(currentVelX) < 3 && Math.abs(currentVelY) < 3) {
          this.body.setVelocity(
            currentVelX + (Math.random() - 0.5) * 15,
            currentVelY + (Math.random() - 0.5) * 15
          );
        }
        break;
        
      case 'spiral':
        this.angle += this.spiralSpeed;
        this.spiralRadius += this.spiralGrowth;
        const spiralX = this.centerX + Math.cos(this.angle) * this.spiralRadius;
        const spiralY = this.centerY + Math.sin(this.angle) * this.spiralRadius - this.angle * 8;
        const diffX = spiralX - this.container.x;
        const diffY = spiralY - this.container.y;
        this.body.setVelocity(diffX * 0.12, diffY * 0.12);
        break;
        
      case 'zigzag':
        this.changeDirectionTimer++;
        if (this.changeDirectionTimer > 70) {
          this.zigzagDirection *= -1;
          this.changeDirectionTimer = 0;
        }
        this.body.setVelocityX(this.zigzagDirection * this.zigzagSpeed);
        const zigzagFloat = Math.sin(Date.now() * 0.0015) * 25;
        this.body.setVelocityY(-40 + zigzagFloat);
        break;
        
      case 'drift':
        if (Math.random() < 0.015) {
          this.body.setVelocity(
            this.body.velocity.x + (Math.random() * 40 - 20),
            this.body.velocity.y + (Math.random() * 40 - 20)
          );
        }
        const driftVelX = this.body.velocity.x;
        const driftVelY = this.body.velocity.y;
        if (Math.abs(driftVelX) < 8 && Math.abs(driftVelY) < 8) {
          this.body.setVelocity((Math.random() - 0.5) * 60, (Math.random() - 0.5) * 60);
        }
        break;
    }
    
    this.keepInBounds();
    this.limitVelocity();
  }

  limitVelocity() {
    const maxVelocity = 120;
    const velX = this.body.velocity.x;
    const velY = this.body.velocity.y;
    
    if (Math.abs(velX) > maxVelocity) {
      this.body.setVelocityX(Math.sign(velX) * maxVelocity);
    }
    if (Math.abs(velY) > maxVelocity) {
      this.body.setVelocityY(Math.sign(velY) * maxVelocity);
    }
  }

  keepInBounds() {
    const padding = this.bubbleRadius + 15;
    const gameWidth = window.innerWidth;
    const gameHeight = window.innerHeight;
    
    let x = this.container.x;
    let y = this.container.y;
    let velX = this.body.velocity.x;
    let velY = this.body.velocity.y;
    
    if (x <= padding) {
      x = padding;
      velX = Math.abs(velX) * 0.8 + Math.random() * 15;
    } else if (x >= gameWidth - padding) {
      x = gameWidth - padding;
      velX = -Math.abs(velX) * 0.8 - Math.random() * 15;
    }
    
    if (y <= padding) {
      y = padding;
      velY = Math.abs(velY) * 0.8 + Math.random() * 15;
    } else if (y >= gameHeight - padding) {
      y = gameHeight - padding;
      velY = -Math.abs(velY) * 0.8 - Math.random() * 15;
    }
    
    this.container.setPosition(x, y);
    this.body.setVelocity(velX, velY);
  }

  createBubbleGraphics() {
    this.graphics.clear();
    
    const bubbleRadius = this.bubbleRadius;
    const bubbleColor = 0x7FDBFF;
    const borderColor = 0x0074D9;
    
    this.graphics.fillStyle(bubbleColor, 0.7);
    this.graphics.fillCircle(0, 0, bubbleRadius);
    
    this.graphics.fillStyle(0xFFFFFF, 0.3);
    this.graphics.fillCircle(0, -bubbleRadius * 0.3, bubbleRadius * 0.8);
    
    this.graphics.fillStyle(bubbleColor, 0.1);
    this.graphics.fillCircle(0, bubbleRadius * 0.2, bubbleRadius * 0.6);
    
    this.graphics.lineStyle(4, borderColor, 0.8);
    this.graphics.strokeCircle(0, 0, bubbleRadius);
    
    this.graphics.lineStyle(2, bubbleColor, 0.6);
    this.graphics.strokeCircle(0, 0, bubbleRadius - 6);
    
    const highlightSize = Math.max(12, bubbleRadius * 0.15);
    const highlightOffset = bubbleRadius * 0.6;
    
    this.graphics.fillStyle(0xFFFFFF, 0.9);
    this.graphics.fillCircle(-highlightOffset, -highlightOffset, highlightSize);
    
    const smallHighlightSize = Math.max(8, bubbleRadius * 0.1);
    this.graphics.fillStyle(0xFFFFFF, 0.7);
    this.graphics.fillCircle(-highlightOffset * 0.5, -highlightOffset * 1.2, smallHighlightSize);
    
    this.graphics.fillStyle(0xFFFFFF, 0.8);
    for (let i = 0; i < 4; i++) {
      const sparkleAngle = (i / 4) * Math.PI * 2;
      const sparkleDistance = bubbleRadius * 0.7;
      const sparkleX = Math.cos(sparkleAngle) * sparkleDistance;
      const sparkleY = Math.sin(sparkleAngle) * sparkleDistance;
      const sparkleSize = Math.max(2, bubbleRadius * 0.03);
      this.graphics.fillCircle(sparkleX, sparkleY, sparkleSize);
    }
    
    this.graphics.fillStyle(0xFFFFFF, 0.5);
    const particleCount = Math.max(8, Math.floor(bubbleRadius / 8));
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 + Math.random() * 0.5;
      const distance = (Math.random() * 0.7 + 0.2) * (bubbleRadius - 15);
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      const particleSize = 1 + Math.random() * (bubbleRadius * 0.025);
      this.graphics.fillCircle(x, y, particleSize);
    }
    
    const glowThickness = Math.max(6, bubbleRadius * 0.08);
    this.graphics.lineStyle(glowThickness, bubbleColor, 0.3);
    this.graphics.strokeCircle(0, 0, bubbleRadius + 10);
    
    this.graphics.lineStyle(2, 0xFFFFFF, 0.2);
    this.graphics.strokeCircle(0, 0, bubbleRadius + 15);
  }

  slice() {
    if (this.sliced || this.destroyed || !this.isProcessingAnswer) return;

    this.sliced = true;
    
    // Play bubble pop sound
    this.soundManager.playSound('bubblePop', 0.6);
    
    this.createPopEffect();

    if (this.isCorrect) {
      this.showScorePopup('CORRECT! +10 POINTS', 0x28a745);
      this.soundManager.playSound('correct', 0.8);
    } else {
      this.showScorePopup('WRONG! -1 LIFE', 0xff4757);
      this.soundManager.playSound('wrong', 0.8);
    }

    this.onAnswerSelected(this.isCorrect);
    this.destroy();
  }

  createPopEffect() {
    const particleCount = Math.max(15, Math.floor(this.bubbleRadius / 4));
    const particleColor = this.isCorrect ? 0x28a745 : 0x7FDBFF;
    
    for (let i = 0; i < particleCount; i++) {
      const particle = this.scene.add.graphics();
      
      if (i < particleCount * 0.75) {
        particle.fillStyle(particleColor, 0.8);
        const dropletSize = Math.random() * Math.max(2, this.bubbleRadius * 0.06) + 2;
        particle.fillCircle(0, 0, dropletSize);
      } else {
        particle.fillStyle(0xFFFFFF, 1);
        const sparkleSize = Math.random() * Math.max(1, this.bubbleRadius * 0.03) + 1;
        particle.fillCircle(0, 0, sparkleSize);
      }
      
      particle.x = this.container.x;
      particle.y = this.container.y;
      
      const maxDistance = this.bubbleRadius * 3;
      this.scene.tweens.add({
        targets: particle,
        x: particle.x + (Math.random() * maxDistance * 2 - maxDistance),
        y: particle.y + (Math.random() * maxDistance * 2 - maxDistance),
        alpha: 0,
        scaleX: 0,
        scaleY: 0,
        duration: 800 + Math.random() * 400,
        ease: 'Power2',
        onComplete: () => particle.destroy()
      });
    }
    
    const popRing = this.scene.add.graphics();
    const ringThickness = Math.max(6, this.bubbleRadius * 0.1);
    popRing.lineStyle(ringThickness, particleColor, 0.8);
    popRing.strokeCircle(this.container.x, this.container.y, this.bubbleRadius * 0.3);
    
    popRing.lineStyle(ringThickness * 0.5, 0xFFFFFF, 0.6);
    popRing.strokeCircle(this.container.x, this.container.y, this.bubbleRadius * 0.2);
    
    this.scene.tweens.add({
      targets: popRing,
      alpha: 0,
      scaleX: 4,
      scaleY: 4,
      duration: 600,
      ease: 'Power2',
      onComplete: () => popRing.destroy()
    });
  }

  showScorePopup(text: string, color: number) {
    const popupSize = Math.max(24, this.bubbleRadius * 0.4);
    const popup = this.scene.add.text(this.container.x, this.container.y, text, {
      fontSize: `${popupSize}px`,
      fill: `#${color.toString(16).padStart(6, '0')}`,
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);
    
    this.scene.tweens.add({
      targets: popup,
      y: popup.y - 150,
      alpha: 0,
      scaleX: 1.5,
      scaleY: 1.5,
      duration: 1500,
      ease: 'Power2',
      onComplete: () => popup.destroy()
    });
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    
    if (this.lifeTimer && this.lifeTimer.destroy) {
      this.lifeTimer.destroy();
      this.lifeTimer = null;
    }
    
    if (this.floatTween && this.floatTween.destroy) {
      this.floatTween.destroy();
      this.floatTween = null;
    }
    
    if (this.container) {
      this.container.removeAllListeners();
      if (this.container.body) {
        this.container.body.destroy();
      }
      this.container.destroy();
      this.container = null;
    }
    
    if (this.graphics) {
      this.graphics.destroy();
      this.graphics = null;
    }
    
    if (this.textObj) {
      this.textObj.destroy();
      this.textObj = null;
    }

    this.onDestroyed(this);
  }
}

export const useBubbleManager = () => {
  const bubblesRef = useRef<Fruit[]>([]);

  const spawnBubble = useCallback((
    scene: any, 
    text: string, 
    isCorrect: boolean,
    gameState: GameState,
    soundManager: any,
    onAnswerSelected: (isCorrect: boolean) => void,
    isProcessingAnswer: boolean
  ) => {
    if (!gameState.gameRunning || !scene) return;

    const gameWidth = scene.cameras.main.width;
    const gameHeight = scene.cameras.main.height;
    
    const margin = Math.min(150, gameWidth * 0.15);
    const BUBBLE_DIAMETER = gameState.bubbleRadius * 2.8;
    const MAX_ATTEMPTS = 60;

    const isTouchingOthers = (x: number, y: number, bubbles: Fruit[]) => {
      for (const bubble of bubbles) {
        if (bubble.destroyed || !bubble.container) continue;
        const bx = bubble.container?.x;
        const by = bubble.container?.y;
        if (bx == null || by == null) continue;
        const dx = bx - x;
        const dy = by - y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < BUBBLE_DIAMETER) return true;
      }
      return false;
    };

    let x: number | undefined, y: number | undefined;
    let bestPosition = null;
    let maxDistance = 0;
    
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const testX = Math.floor(Math.random() * (gameWidth - 2 * margin)) + margin;
      const testY = Math.floor(Math.random() * (gameHeight - 2 * margin)) + margin;
      
      if (!isTouchingOthers(testX, testY, bubblesRef.current)) {
        let minDistanceToOthers = Infinity;
        for (const bubble of bubblesRef.current) {
          if (bubble.destroyed || !bubble.container) continue;
          const bubbleX = bubble.container?.x;
          const bubbleY = bubble.container?.y;
          if (bubbleX == null || bubbleY == null) continue;
          const dx = bubbleX - testX;
          const dy = bubbleY - testY;
          const distance = Math.sqrt(dx * dx + dy * dy);
          minDistanceToOthers = Math.min(minDistanceToOthers, distance);
        }
        
        if (minDistanceToOthers > maxDistance) {
          maxDistance = minDistanceToOthers;
          bestPosition = { x: testX, y: testY };
        }
        
        if (minDistanceToOthers > BUBBLE_DIAMETER * 2) {
          x = testX;
          y = testY;
          break;
        }
      }
    }
    
    if ((x === undefined || y === undefined) && bestPosition) {
      x = bestPosition.x;
      y = bestPosition.y;
    }
    
    if (x === undefined || y === undefined) {
      x = gameWidth / 2 + (Math.random() - 0.5) * 200;
      y = gameHeight / 2 + (Math.random() - 0.5) * 200;
    }

    const patterns = ['float', 'spiral', 'zigzag', 'drift'];
    const pattern = patterns[Math.floor(Math.random() * patterns.length)];

    try {
      const bubble = new Fruit(
        scene, 
        x, 
        y, 
        text, 
        isCorrect, 
        gameState,
        soundManager,
        onAnswerSelected,
        (destroyedBubble) => {
          const index = bubblesRef.current.indexOf(destroyedBubble);
          if (index > -1) {
            bubblesRef.current.splice(index, 1);
          }
        },
        isProcessingAnswer,
        pattern
      );
      
      bubblesRef.current.push(bubble);
      return bubble;
    } catch (error) {
      console.error('Error spawning bubble:', error);
    }
  }, []);

  const updateBubbles = useCallback(() => {
    bubblesRef.current.forEach((bubble) => {
      if (bubble && !bubble.destroyed && bubble.updateMovement) {
        bubble.updateMovement();
      }
    });
  }, []);

  const clearAllBubbles = useCallback(async () => {
    const bubblesToDestroy = [...bubblesRef.current];
    bubblesRef.current = [];

    bubblesToDestroy.forEach((bubble) => {
      if (bubble && !bubble.destroyed) {
        bubble.destroy();
      }
    });
  }, []);

  return {
    spawnBubble,
    updateBubbles,
    clearAllBubbles,
    bubbles: bubblesRef.current
  };
};
