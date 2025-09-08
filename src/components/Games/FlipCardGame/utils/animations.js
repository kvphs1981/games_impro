export class GameAnimations {
    
    // Card entrance animations
    static createCardEntranceAnimation(scene, cards) {
        cards.forEach((card, index) => {
            // Start position above screen
            card.setPosition(card.x, -200);
            card.setAlpha(0);
            card.setScale(0.5);
            
            // Animate to final position
            scene.tweens.add({
                targets: card,
                y: card.originalY,
                alpha: 1,
                scaleX: 1,
                scaleY: 1,
                duration: 800,
                delay: index * 100,
                ease: 'Bounce.Out',
                onComplete: () => {
                    // Add subtle floating animation
                    GameAnimations.createFloatingAnimation(scene, card);
                }
            });
        });
    }
    
    // Floating idle animation for cards
    static createFloatingAnimation(scene, card) {
        scene.tweens.add({
            targets: card,
            y: card.y - 5,
            duration: 2000,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });
    }
    
    // Card flip animation with enhanced effects
    static createFlipAnimation(scene, card, callback) {
        const flipDuration = 300;
        
        // First half - flip to middle
        scene.tweens.add({
            targets: card,
            scaleX: 0,
            duration: flipDuration / 2,
            ease: 'Power2.easeIn',
            onComplete: () => {
                // Switch card texture/visibility here
                if (callback) callback();
                
                // Second half - flip to final
                scene.tweens.add({
                    targets: card,
                    scaleX: 1,
                    duration: flipDuration / 2,
                    ease: 'Power2.easeOut'
                });
            }
        });
    }
    
    // Match success animation
    static createMatchAnimation(scene, cards) {
        cards.forEach((card, index) => {
            // Scale up animation
            scene.tweens.add({
                targets: card,
                scaleX: 1.2,
                scaleY: 1.2,
                duration: 200,
                delay: index * 100,
                ease: 'Back.Out',
                onComplete: () => {
                    // Glow effect
                    scene.tweens.add({
                        targets: card,
                        alpha: 0.8,
                        duration: 300,
                        yoyo: true,
                        repeat: 2,
                        onComplete: () => {
                            // Final fade
                            scene.tweens.add({
                                targets: card,
                                alpha: 0.6,
                                scaleX: 1,
                                scaleY: 1,
                                duration: 400,
                                ease: 'Power2.easeOut'
                            });
                        }
                    });
                }
            });
        });
    }
    
    // Shake animation for wrong matches
    static createShakeAnimation(scene, card) {
        const originalX = card.x;
        const shakeIntensity = 15;
        
        scene.tweens.add({
            targets: card,
            x: originalX - shakeIntensity,
            duration: 50,
            ease: 'Power2.easeInOut',
            yoyo: true,
            repeat: 5,
            onComplete: () => {
                card.x = originalX;
            }
        });
        
        // Add rotation shake
        scene.tweens.add({
            targets: card,
            angle: -3,
            duration: 100,
            ease: 'Power2.easeInOut',
            yoyo: true,
            repeat: 2,
            onComplete: () => {
                card.setAngle(0);
            }
        });
    }
    
    // Pulse animation for interactive elements
    static createPulseAnimation(scene, target) {
        scene.tweens.add({
            targets: target,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 800,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });
    }
    
    // Button hover animations
    static createButtonHoverAnimation(scene, button) {
        // Hover in
        const hoverIn = () => {
            scene.tweens.add({
                targets: button,
                scaleX: 1.1,
                scaleY: 1.1,
                duration: 150,
                ease: 'Power2.easeOut'
            });
            
            // Add glow effect
            scene.tweens.add({
                targets: button,
                alpha: 0.9,
                duration: 150
            });
        };
        
        // Hover out
        const hoverOut = () => {
            scene.tweens.add({
                targets: button,
                scaleX: 1,
                scaleY: 1,
                alpha: 1,
                duration: 150,
                ease: 'Power2.easeOut'
            });
        };
        
        button.on('pointerover', hoverIn);
        button.on('pointerout', hoverOut);
        
        return { hoverIn, hoverOut };
    }
    
    // Text typing animation
    static createTypingAnimation(scene, textObject, fullText, speed = 50) {
        let currentText = '';
        let charIndex = 0;
        
        const typeNextChar = () => {
            if (charIndex < fullText.length) {
                currentText += fullText[charIndex];
                textObject.setText(currentText);
                charIndex++;
                
                scene.time.delayedCall(speed, typeNextChar);
            }
        };
        
        typeNextChar();
    }
    
    // Screen transition animations
    static createFadeTransition(scene, duration = 500, color = 0x000000) {
        const fadeOverlay = scene.add.graphics();
        fadeOverlay.fillStyle(color);
        fadeOverlay.fillRect(0, 0, scene.cameras.main.width, scene.cameras.main.height);
        fadeOverlay.setDepth(1000);
        fadeOverlay.setAlpha(0);
        
        return scene.tweens.add({
            targets: fadeOverlay,
            alpha: 1,
            duration: duration,
            onComplete: () => {
                scene.time.delayedCall(100, () => {
                    scene.tweens.add({
                        targets: fadeOverlay,
                        alpha: 0,
                        duration: duration,
                        onComplete: () => {
                            fadeOverlay.destroy();
                        }
                    });
                });
            }
        });
    }
    
    // Victory celebration animation
    static createVictoryAnimation(scene, target) {
        // Rainbow color cycling
        const colors = [0xFF6B6B, 0x4ECDC4, 0x45B7D1, 0x96CEB4, 0xFECA57, 0xFF9FF3];
        let colorIndex = 0;
        
        const colorCycle = () => {
            scene.tweens.add({
                targets: target,
                tint: colors[colorIndex],
                duration: 200,
                onComplete: () => {
                    colorIndex = (colorIndex + 1) % colors.length;
                    if (colorIndex !== 0) {
                        colorCycle();
                    } else {
                        target.clearTint();
                    }
                }
            });
        };
        
        // Start with scale animation
        scene.tweens.add({
            targets: target,
            scaleX: 1.5,
            scaleY: 1.5,
            duration: 300,
            ease: 'Back.Out',
            onComplete: () => {
                colorCycle();
                
                // Rotation animation
                scene.tweens.add({
                    targets: target,
                    angle: 360,
                    duration: 1000,
                    ease: 'Power2.easeOut',
                    onComplete: () => {
                        target.setAngle(0);
                        
                        // Return to normal size
                        scene.tweens.add({
                            targets: target,
                            scaleX: 1,
                            scaleY: 1,
                            duration: 400,
                            ease: 'Elastic.Out'
                        });
                    }
                });
            }
        });
    }
    
    // Loading spinner animation
    static createLoadingSpinner(scene, x, y) {
        const spinner = scene.add.graphics();
        spinner.lineStyle(4, 0x3498db);
        spinner.arc(0, 0, 20, 0, Math.PI * 1.5);
        spinner.setPosition(x, y);
        
        scene.tweens.add({
            targets: spinner,
            angle: 360,
            duration: 1000,
            repeat: -1,
            ease: 'Linear'
        });
        
        return spinner;
    }
}
