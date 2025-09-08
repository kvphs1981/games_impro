import { MutableRefObject } from 'react';
import { GameState } from '../types/gameTypes';
import { Star as StarClass } from '../classes/gameClasses';

export const drawHeart = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number) => {
    ctx.beginPath();
    ctx.arc(x - w / 4, y, w / 4, 0.75 * Math.PI, 0);
    ctx.arc(x + w / 4, y, w / 4, 1 * Math.PI, 2.25 * Math.PI);
    ctx.lineTo(x, y + w / 1.5);
    ctx.closePath();
    ctx.fill();
};

export const renderStars = (ctx: CanvasRenderingContext2D, gameStateRef: MutableRefObject<GameState>) => {
    const gs = gameStateRef.current;
    ctx.fillStyle = "#ffffff";
    
    for (let i = 0; i < gs.stars.length; i++) {
        const st = gs.stars[i];
        st.x += Math.sin(st.a) * st.v;
        st.y += Math.cos(st.a) * st.v;
        st.r += st.v / 200;
        
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 2 * Math.PI, 0);
        ctx.fill();
        
        if (st.x > gs.stage.w || st.x < 0 || st.y < 0 || st.y > gs.stage.h) {
            gs.stars[i] = new StarClass(gameStateRef);
        }
    }
};

// ENHANCED: Increased font sizes for better mobile/tablet readability
export const renderQuestion = (ctx: CanvasRenderingContext2D, gs: GameState) => {
    if (gs.currentQuestion) {
        ctx.fillStyle = '#00ffff';
        // ENHANCED FONT SIZES: Increased question and instruction font sizes for mobile/tablet
        const questionFontSize = gs.isMobile ? 32 * gs.scaleFactor : gs.isTablet ? 38 * gs.scaleFactor : 36 * gs.scaleFactor; // Increased from 24/30 to 32/38
        const instructionFontSize = gs.isMobile ? 18 * gs.scaleFactor : gs.isTablet ? 22 * gs.scaleFactor : 20 * gs.scaleFactor; // Increased from 14/17 to 18/22
        
        ctx.font = `bold ${questionFontSize}px arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        
        if (gs.isMobile && gs.currentQuestion.question.length > 30) {
            const words = gs.currentQuestion.question.split(' ');
            const midpoint = Math.ceil(words.length / 2);
            const line1 = words.slice(0, midpoint).join(' ');
            const line2 = words.slice(midpoint).join(' ');
            ctx.fillText(line1, gs.stage.w / 2, gs.stage.h * 0.08);
            ctx.fillText(line2, gs.stage.w / 2, gs.stage.h * 0.12);
        } else {
            ctx.fillText(gs.currentQuestion.question, gs.stage.w / 2, gs.stage.h * 0.1);
        }
        
        ctx.font = `${instructionFontSize}px arial`;
        const instructionText = gs.isMobile ? "Tap an answer to shoot!" : "Hover over an answer and tap to shoot!";
        const instructionY = gs.isMobile && gs.currentQuestion.question.length > 30 ? gs.stage.h * 0.17 : gs.stage.h * 0.15;
        ctx.fillText(instructionText, gs.stage.w / 2, instructionY);
    }
};

export const renderEnemies = (ctx: CanvasRenderingContext2D, gs: GameState) => {
    for (let i = 0; i < gs.enemies.length; i++) {
        const en = gs.enemies[i];
        ctx.lineWidth = 2;
        ctx.strokeStyle = (en === gs.hoverTarget) ? "rgba(255,255,0,1)" : "rgba(0,255,255," + en.op + ")";
        ctx.fillStyle = (en === gs.hoverTarget) ? "rgba(255,255,0,0.2)" : "rgba(0,255,255," + en.op * 0.2 + ")";
        
        if (!en.des) {
            en.vx += (Math.random() - 0.5) * 0.2;
            en.vy += (Math.random() - 0.5) * 0.2;

            const currentSpeed = Math.sqrt(en.vx * en.vx + en.vy * en.vy);
            if (currentSpeed > en.speed) {
                en.vx = (en.vx / currentSpeed) * en.speed;
                en.vy = (en.vy / currentSpeed) * en.speed;
            }

            en.x += en.vx;
            en.y += en.vy;
            
            const padding = 10;
            const topBoundary = en.r + gs.stage.h * 0.2;
            const bottomBoundary = gs.stage.h - en.r - padding;
            const leftBoundary = en.r + padding;
            const rightBoundary = gs.stage.w - en.r - padding;

            if (en.x < leftBoundary) { en.x = leftBoundary; en.vx *= -1; }
            if (en.x > rightBoundary) { en.x = rightBoundary; en.vx *= -1; }
            if (en.y < topBoundary) { en.y = topBoundary; en.vy *= -1; }
            if (en.y > bottomBoundary) { en.y = bottomBoundary; en.vy *= -1; }

            ctx.beginPath();
            ctx.arc(en.x, en.y, en.r, 0, 2 * Math.PI);
            ctx.stroke();
            ctx.fill();

            ctx.fillStyle = "#ffffff";
            ctx.font = `bold ${en.fontSize}px arial`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            const words = en.optionText.split(' ');
            if (words.length > 2) {
                const midpoint = Math.ceil(words.length / 2);
                const line1 = words.slice(0, midpoint).join(' ');
                const line2 = words.slice(midpoint).join(' ');
                const lineSpacing = en.fontSize * 0.5;
                ctx.fillText(line1, en.x, en.y - lineSpacing);
                ctx.fillText(line2, en.x, en.y + lineSpacing);
            } else {
                ctx.fillText(en.optionText, en.x, en.y);
            }
        } else {
            en.op += (0 - en.op) / 5;
            en.r += (en.baseR + 20 - en.r) / 10;
            ctx.strokeStyle = "rgba(255, 100, 100," + en.op + ")";
            ctx.beginPath();
            ctx.arc(en.x, en.y, en.r, 0, 2 * Math.PI);
            ctx.stroke();
            if (en.op <= 0.1) {
                gs.enemies.splice(i, 1);
                i--;
            }
        }
    }
};

export const renderFloatingPoints = (ctx: CanvasRenderingContext2D, gs: GameState) => {
    for (let i = 0; i < gs.pointsDisplay.length; i++) {
        const fp = gs.pointsDisplay[i];
        fp.timer++;
        fp.y -= 2;
        fp.opacity -= 0.02;
        fp.scale += 0.01;
        ctx.fillStyle = fp.isPositive ? `rgba(0,255,0,${fp.opacity})` : `rgba(255,50,50,${fp.opacity})`;
        ctx.font = `bold ${24 * fp.scale}px arial`;
        ctx.textAlign = "center";
        ctx.fillText(fp.text, fp.x, fp.y);
        if (fp.opacity <= 0 || fp.timer > 120) {
            gs.pointsDisplay.splice(i, 1);
            i--;
        }
    }
};

// ENHANCED: Increased HUD font sizes for better mobile/tablet readability
export const renderHUD = (ctx: CanvasRenderingContext2D, gs: GameState) => {
    // ENHANCED HUD SIZES: Increased font sizes and heart sizes for mobile/tablet
    const hudFontSize = gs.isMobile ? 22 * gs.scaleFactor : gs.isTablet ? 26 * gs.scaleFactor : 24 * gs.scaleFactor; // Increased from 18/21 to 22/26
    const heartSize = gs.isMobile ? 22 * gs.scaleFactor : gs.isTablet ? 26 * gs.scaleFactor : 25 * gs.scaleFactor; // Increased from 18/21 to 22/26
    const heartSpacing = gs.isMobile ? 35 * gs.scaleFactor : gs.isTablet ? 40 * gs.scaleFactor : 40 * gs.scaleFactor; // Increased spacing from 30/35 to 35/40
    const hudMargin = gs.isMobile ? 30 * gs.scaleFactor : gs.isTablet ? 40 * gs.scaleFactor : 40 * gs.scaleFactor; // Increased margin from 25/35 to 30/40
    
    ctx.font = `bold ${hudFontSize}px arial`;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ff0000";
    ctx.textAlign = "left";
    for (let i = 0; i < gs.lives; i++) drawHeart(ctx, hudMargin + i * heartSpacing, hudMargin, heartSize);
    ctx.fillStyle = "#ffff00";
    ctx.textAlign = "center";
    ctx.fillText("Shots: " + gs.shots, gs.stage.w / 2, hudMargin);
    ctx.fillStyle = "#00ffff";
    ctx.textAlign = "right";
    ctx.fillText("Score: " + gs.score, gs.stage.w - hudMargin, hudMargin);

    if (gs.showingResult) {
        ctx.fillStyle = 'rgba(255, 0, 0, 0.7)';
        // ENHANCED RESULT FONT: Increased result message font size for mobile/tablet
        const resultFontSize = gs.isMobile ? 48 * gs.scaleFactor : gs.isTablet ? 65 * gs.scaleFactor : 70 * gs.scaleFactor; // Increased from 40/55 to 48/65
        ctx.font = `bold ${resultFontSize}px arial`;
        ctx.textAlign = "center";
        ctx.fillText("OUT OF SHOTS!", gs.stage.w / 2, gs.stage.h / 2);
    }
};

// ENHANCED: Increased game over screen font sizes for better mobile/tablet readability
export const renderGameOver = (ctx: CanvasRenderingContext2D, gs: GameState) => {
    ctx.fillStyle = '#00ffff';
    // ENHANCED GAME OVER SIZES: Increased all font sizes for mobile/tablet
    const gameOverFontSize = gs.isMobile ? 50 * gs.scaleFactor : gs.isTablet ? 70 * gs.scaleFactor : 80 * gs.scaleFactor; // Increased from 40/60 to 50/70
    const scoreFontSize = gs.isMobile ? 30 * gs.scaleFactor : gs.isTablet ? 42 * gs.scaleFactor : 50 * gs.scaleFactor; // Increased from 25/37 to 30/42
    const buttonFontSize = gs.isMobile ? 22 * gs.scaleFactor : gs.isTablet ? 28 * gs.scaleFactor : 30 * gs.scaleFactor; // Increased from 18/24 to 22/28
    
    ctx.font = `bold ${gameOverFontSize}px arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (gs.gameWon) {
        if (gs.isMobile) {
            ctx.fillText("CONGRATULATIONS!", gs.stage.w / 2, gs.stage.h / 3.5);
        } else {
            ctx.fillText("CONGRATULATIONS!", gs.stage.w / 2, gs.stage.h / 3);
        }
    } else {
        ctx.fillText("GAME OVER", gs.stage.w / 2, gs.stage.h / 3);
    }
    ctx.font = `bold ${scoreFontSize}px arial`;
    ctx.fillText("FINAL SCORE: " + gs.score, gs.stage.w / 2, gs.stage.h / 2);
    ctx.font = `bold ${buttonFontSize}px arial`;
    
    // ENHANCED BUTTON SIZES: Slightly increased button sizes for mobile/tablet
    const buttonWidth = gs.isMobile ? 180 * gs.scaleFactor : gs.isTablet ? 210 * gs.scaleFactor : 220; // Increased from 160/190 to 180/210
    const buttonHeight = gs.isMobile ? 40 * gs.scaleFactor : gs.isTablet ? 48 * gs.scaleFactor : 50; // Increased from 35/42 to 40/48
    
//    ctx.strokeRect((gs.stage.w - buttonWidth) / 2, gs.stage.h * 0.65 - buttonHeight/2, buttonWidth, buttonHeight);
  //  ctx.fillText("PLAY AGAIN", gs.stage.w / 2, gs.stage.h * 0.65);
};

export const renderCannons = (ctx: CanvasRenderingContext2D, gs: GameState) => {
    for (let i = gs.cannons.length - 1; i >= 0; i--) {
        const can = gs.cannons[i];
        can.x += (can.tx - can.x) / 5;
        can.y += (can.ty - can.y) / 5;
        can.r += (0 - can.r) / 5;

        ctx.fillStyle = "#00ffff";
        ctx.beginPath();
        ctx.arc(can.x, can.y, can.r, 0, 2 * Math.PI);
        ctx.fill();
    }
};

export const renderArms = (ctx: CanvasRenderingContext2D, gs: GameState) => {
    ctx.strokeStyle = "#00ffff";
    ctx.fillStyle = "#00ffff";
    ctx.lineWidth = 2;
    
    // Determine target position for arms
    let targetX, targetY;
    
    if (gs.gameover) {
        // When game is over, arms should point to "Play Again" button
        targetX = gs.stage.w / 2;
        targetY = gs.stage.h * 0.65;
    } else {
        // During gameplay, arms point to current pointer position
        targetX = gs.pointer.x;
        targetY = gs.pointer.y;
    }
    
    // Draw all arm segments pointing to target
    ctx.beginPath();
    ctx.moveTo(targetX + (gs.arm.x - targetX) / 3, targetY + (gs.arm.y - targetY) / 3 + 10);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 2.5, targetY + (gs.arm.y - targetY) / 2.5 + 10);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 2, targetY + (gs.arm.y - targetY) / 2 + 10);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 1.5, targetY + (gs.arm.y - targetY) / 1.5 + 50);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 1.2, targetY + (gs.arm.y - targetY) / 1.2 + 80);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 1.1, targetY + (gs.arm.y - targetY) / 1.1 + 100);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(targetX + (gs.arm.x - targetX) / 3 - 10, targetY + (gs.arm.y - targetY) / 3);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 2.5 - 10, targetY + (gs.arm.y - targetY) / 2.5);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 2 - 10, targetY + (gs.arm.y - targetY) / 2);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 1.5 - 50, targetY + (gs.arm.y - targetY) / 1.5);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 1.2 - 80, targetY + (gs.arm.y - targetY) / 1.2);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 1.1 - 100, targetY + (gs.arm.y - targetY) / 1.1);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(targetX + (gs.arm.x - targetX) / 3, targetY + (gs.arm.y - targetY) / 3 - 10);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 2.5, targetY + (gs.arm.y - targetY) / 2.5 - 10);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 2, targetY + (gs.arm.y - targetY) / 2 - 10);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 1.5, targetY + (gs.arm.y - targetY) / 1.5 - 50);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 1.2, targetY + (gs.arm.y - targetY) / 1.2 - 80);
    ctx.lineTo(targetX + (gs.arm.x - targetX) / 1.1, targetY + (gs.arm.y - targetY) / 1.1 - 100);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(gs.arm2.x + targetX - (targetX) / 3, targetY + (gs.arm2.y - targetY) / 3 + 10);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 2.5, targetY + (gs.arm2.y - targetY) / 2.5 + 10);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 2, targetY + (gs.arm2.y - targetY) / 2 + 10);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 1.5, targetY + (gs.arm2.y - targetY) / 1.5 + 50);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 1.2, targetY + (gs.arm2.y - targetY) / 1.2 + 80);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 1.1, targetY + (gs.arm2.y - targetY) / 1.1 + 100);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(gs.arm2.x + targetX - (targetX) / 3 - 10, targetY + (gs.arm2.y - targetY) / 3);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 2.5 - 10, targetY + (gs.arm2.y - targetY) / 2.5);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 2 - 10, targetY + (gs.arm2.y - targetY) / 2);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 1.5 - 50, targetY + (gs.arm2.y - targetY) / 1.5);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 1.2 - 80, targetY + (gs.arm2.y - targetY) / 1.2);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 1.1 - 100, targetY + (gs.arm2.y - targetY) / 1.1);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(gs.arm2.x + targetX - (targetX) / 3, targetY + (gs.arm2.y - targetY) / 3 - 10);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 2.5, targetY + (gs.arm2.y - targetY) / 2.5 - 10);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 2, targetY + (gs.arm2.y - targetY) / 2 - 10);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 1.5, targetY + (gs.arm2.y - targetY) / 1.5 - 50);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 1.2, targetY + (gs.arm2.y - targetY) / 1.2 - 80);
    ctx.lineTo(gs.arm2.x + targetX - (targetX) / 1.1, targetY + (gs.arm2.y - targetY) / 1.1 - 100);
    ctx.stroke();
    
    // Draw arm circles pointing to target
    ctx.beginPath();
    ctx.arc(targetX + (gs.arm.x - targetX) / 3, targetY + (gs.arm.y - targetY) / 3, 10, 0, 2 * Math.PI);
    ctx.arc(targetX + (gs.arm.x - targetX) / 2.5, targetY + (gs.arm.y - targetY) / 2.5, 10, 0, 2 * Math.PI);
    ctx.arc(targetX + (gs.arm.x - targetX) / 2, targetY + (gs.arm.y - targetY) / 2, 10, 0, 2 * Math.PI);
    ctx.arc(targetX + (gs.arm.x - targetX) / 1.5, targetY + (gs.arm.y - targetY) / 1.5, 50, 0, 2 * Math.PI);
    ctx.arc(targetX + (gs.arm.x - targetX) / 1.2, targetY + (gs.arm.y - targetY) / 1.2, 80, 0, 2 * Math.PI);
    ctx.arc(targetX + (gs.arm.x - targetX) / 1.1, targetY + (gs.arm.y - targetY) / 1.1, 100, 0, 2 * Math.PI);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(gs.arm2.x + targetX - (targetX / 3), targetY + (gs.arm2.y - targetY) / 3, 10, 0, 2 * Math.PI);
    ctx.arc(gs.arm2.x + targetX - (targetX / 2.5), targetY + (gs.arm2.y - targetY) / 2.5, 10, 0, 2 * Math.PI);
    ctx.arc(gs.arm2.x + targetX - (targetX) / 2, targetY + (gs.arm2.y - targetY) / 2, 10, 0, 2 * Math.PI);
    ctx.arc(gs.arm2.x + targetX - (targetX) / 1.5, targetY + (gs.arm2.y - targetY) / 1.5, 50, 0, 2 * Math.PI);
    ctx.arc(gs.arm2.x + targetX - (targetX) / 1.2, targetY + (gs.arm2.y - targetY) / 1.2, 80, 0, 2 * Math.PI);
    ctx.arc(gs.arm2.x + targetX - (targetX) / 1.1, targetY + (gs.arm2.y - targetY) / 1.1, 100, 0, 2 * Math.PI);
    ctx.stroke();
};

export const renderCrosshair = (ctx: CanvasRenderingContext2D, gs: GameState) => {
    ctx.strokeStyle = "#00ffff";
    ctx.lineWidth = 2;
    
    ctx.beginPath();
    ctx.moveTo(gs.pointer.x - 20, gs.pointer.y);
    ctx.lineTo(gs.pointer.x + 20, gs.pointer.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gs.pointer.x, gs.pointer.y - 20);
    ctx.lineTo(gs.pointer.x, gs.pointer.y + 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gs.pointer.x, gs.pointer.y, 8, 0, 2 * Math.PI);
    ctx.stroke();
};

export const renderFooter = (ctx: CanvasRenderingContext2D, gs: GameState) => {
    ctx.fillStyle = '#004444';
    // ENHANCED FOOTER: Increased footer font size for mobile/tablet
    const footerFontSize = gs.isMobile ? 12 * gs.scaleFactor : gs.isTablet ? 14 * gs.scaleFactor : 14; // Increased from 10/12 to 12/14
    ctx.font = `${footerFontSize}px arial`;
    ctx.textAlign = "center";
    ctx.fillText("Educational Quiz Shooter", gs.stage.w / 2, gs.stage.h - 20);
};
