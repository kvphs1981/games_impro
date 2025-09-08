export class ParticleEffect extends Phaser.GameObjects.Container {
    constructor(scene, x, y) {
        super(scene, x, y);
        
        this.scene = scene;
        this.particles = [];
        
        scene.add.existing(this);
    }
    
    createMatchEffect() {
        // Create multiple star particles
        const starEmitter = this.scene.add.particles(this.x, this.y, 'star', {
            speed: { min: 100, max: 200 },
            scale: { start: 0.8, end: 0 },
            rotate: { min: 0, max: 360 },
            lifespan: 800,
            quantity: 12,
            blendMode: 'ADD'
        });
        
        // Create sparkle particles
        const sparkleEmitter = this.scene.add.particles(this.x, this.y, 'sparkle', {
            speed: { min: 50, max: 150 },
            scale: { start: 0.5, end: 0 },
            alpha: { start: 1, end: 0 },
            lifespan: 600,
            quantity: 8,
            emitZone: { type: 'edge', source: new Phaser.Geom.Circle(0, 0, 50) }
        });
        
        this.particles.push(starEmitter, sparkleEmitter);
        
        // Auto-destroy after animation
        this.scene.time.delayedCall(1000, () => {
            this.destroy();
        });
        
        return this;
    }
    
    createVictoryEffect() {
        // Confetti burst
        const confettiEmitter = this.scene.add.particles(this.x, this.y, 'confetti', {
            speed: { min: 200, max: 400 },
            scale: { min: 0.5, max: 1.2 },
            rotate: { min: 0, max: 360 },
            gravityY: 300,
            lifespan: 3000,
            quantity: 20,
            emitZone: { type: 'edge', source: new Phaser.Geom.Circle(0, 0, 30) }
        });
        
        // Golden stars
        const goldenStars = this.scene.add.particles(this.x, this.y, 'star', {
            speed: { min: 150, max: 300 },
            scale: { start: 1, end: 0 },
            tint: 0xFFD700,
            rotate: { min: 0, max: 360 },
            lifespan: 2000,
            quantity: 15,
            blendMode: 'ADD'
        });
        
        this.particles.push(confettiEmitter, goldenStars);
        
        // Auto-destroy after animation
        this.scene.time.delayedCall(3500, () => {
            this.destroy();
        });
        
        return this;
    }
    
    createFailEffect() {
        // Red sparkles for wrong match
        const failEmitter = this.scene.add.particles(this.x, this.y, 'sparkle', {
            speed: { min: 80, max: 120 },
            scale: { start: 0.6, end: 0 },
            tint: 0xFF4444,
            alpha: { start: 0.8, end: 0 },
            lifespan: 400,
            quantity: 6
        });
        
        this.particles.push(failEmitter);
        
        // Auto-destroy after animation
        this.scene.time.delayedCall(500, () => {
            this.destroy();
        });
        
        return this;
    }
    
    createCardFlipEffect() {
        // Small sparkles when card flips
        const flipEmitter = this.scene.add.particles(this.x, this.y, 'sparkle', {
            speed: { min: 30, max: 80 },
            scale: { start: 0.3, end: 0 },
            alpha: { start: 0.6, end: 0 },
            lifespan: 300,
            quantity: 4,
            tint: 0x87CEEB
        });
        
        this.particles.push(flipEmitter);
        
        // Auto-destroy after animation
        this.scene.time.delayedCall(400, () => {
            this.destroy();
        });
        
        return this;
    }
    
    destroy() {
        // Clean up all particle emitters
        this.particles.forEach(emitter => {
            if (emitter && emitter.destroy) {
                emitter.destroy();
            }
        });
        
        this.particles = [];
        super.destroy();
    }
}
