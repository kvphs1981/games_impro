import { GameState, Enemy, Position } from '../types/gameTypes';

// SSR-safe window check
const isClient = typeof window !== 'undefined';

export const detectDevice = (): { isMobile: boolean, isTablet: boolean, devicePixelRatio: number } => {
    if (!isClient) {
        return { isMobile: false, isTablet: false, devicePixelRatio: 1 };
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const userAgent = navigator.userAgent.toLowerCase();
    const devicePixelRatio = window.devicePixelRatio || 1;
    
    // Enhanced mobile detection
    const isMobileUA = /android|webos|iphone|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
    const isTabletUA = /ipad|android|tablet/i.test(userAgent);
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    
    // Determine device type based on screen size and user agent
    const isMobile = width <= 768 || (isMobileUA && width <= 1024);
    const isTablet = (width > 768 && width <= 1200 && (isTabletUA || isTouchDevice)) || 
                    (width <= 1024 && isTabletUA);
    
    return { isMobile, isTablet, devicePixelRatio };
};

export const calculateScaleFactor = (isMobile: boolean, isTablet: boolean): number => {
    if (!isClient) return 1;
    
    if (isMobile) {
        return window.innerWidth < 400 ? 0.7 : 0.85;
    } else if (isTablet) {
        return 0.9;
    }
    return 1;
};

// Function to get game boundary area (same as used by enemies)
export const getGameBoundary = (gs: GameState) => {
    return {
        left: 50,
        right: gs.stage.w - 50,
        top: 250, // Same as enemy spawn area
        bottom: gs.stage.h - 50
    };
};

// Function to check if a point is within the game boundary
export const isWithinBoundary = (x: number, y: number, gs: GameState): boolean => {
    const boundary = getGameBoundary(gs);
    return x >= boundary.left && x <= boundary.right && y >= boundary.top && y <= boundary.bottom;
};

// Function to constrain a position within the boundary
export const constrainToBoundary = (x: number, y: number, gs: GameState): Position => {
    const boundary = getGameBoundary(gs);
    
    return {
        x: Math.max(boundary.left, Math.min(boundary.right, x)),
        y: Math.max(boundary.top, Math.min(boundary.bottom, y))
    };
};

// SSR-safe mobile device detection - Only uses game state
export const isMobileDevice = (gs: GameState): boolean => {
    // Only check game state properties which are set during initialization
    return gs.isMobile || gs.isTablet;
};

export const shouldUseMobileControls = (gs: GameState): boolean => {
    const isMobile = isMobileDevice(gs);
    const hasValidGameState = gs.gameStarted && !gs.showMenu && !gs.isPaused && !gs.gameover;
    
    return isMobile && hasValidGameState;
};

// Function to disable mouse/touch events on mobile - SSR safe
export const shouldBlockNativeEvents = (gs: GameState): boolean => {
    return shouldUseMobileControls(gs);
};

export const getMobileControlSizes = (gs: GameState) => {
    const baseJoystickSize = gs.isMobile ? 100 : 120;
    const baseShootButtonSize = gs.isMobile ? 70 : 80;
    
    return {
        joystickSize: baseJoystickSize * (gs.scaleFactor || 1),
        shootButtonSize: baseShootButtonSize * (gs.scaleFactor || 1),
        controlSpacing: gs.isMobile ? 30 : 40
    };
};

// Enhanced touch detection - SSR safe (FIXED: Removed legacy msMaxTouchPoints)
export const isTouchDevice = (): boolean => {
    if (!isClient) return false;
    
    return (('ontouchstart' in window) ||
           (navigator.maxTouchPoints > 0));
};

// Function to normalize joystick movement for consistent speed across devices - ENHANCED SPEED
export const normalizeJoystickMovement = (deltaX: number, deltaY: number, gs: GameState): Position => {
    // INCREASED SPEED: Enhanced speed multipliers for mobile and tablet
    const speedMultiplier = gs.isMobile ? 4.5 : gs.isTablet ? 5.0 : 3.5; // Increased from 2.5/3.5 to 4.5/5.0
    const scaledSpeedMultiplier = speedMultiplier * (gs.scaleFactor || 1);
    
    return {
        x: deltaX * scaledSpeedMultiplier,
        y: deltaY * scaledSpeedMultiplier
    };
};

// ENHANCED: Increased bubble sizes and font sizes for mobile/tablet
export const calculateUniformSizing = (options: string[], ctx: CanvasRenderingContext2D, gs: GameState): { radius: number, fontSize: number } => {
    // ENHANCED SIZING: Increased base sizes for mobile/tablet readability
    const baseMinRadius = gs.isMobile ? 50 : gs.isTablet ? 60 : 50;      // Increased from 35/45 to 50/60
    const baseMaxRadius = gs.isMobile ? 95 : gs.isTablet ? 110 : 100;    // Increased from 70/85 to 95/110
    const baseFontSize = gs.isMobile ? 16 : gs.isTablet ? 18 : 16;       // Increased from 12/14 to 16/18
    const minFontSize = gs.isMobile ? 12 : gs.isTablet ? 14 : 10;        // Increased from 8/9 to 12/14
    const padding = gs.isMobile ? 16 : gs.isTablet ? 20 : 20;            // Increased padding from 12/16 to 16/20
    
    const minRadius = baseMinRadius * (gs.scaleFactor || 1);
    const maxRadius = baseMaxRadius * (gs.scaleFactor || 1);
    const startingFontSize = baseFontSize * (gs.scaleFactor || 1);
    const finalMinFontSize = minFontSize * (gs.scaleFactor || 1);
    
    let maxRequiredRadius = minRadius;
    
    for (const option of options) {
        ctx.font = `bold ${startingFontSize}px arial`;
        
        const words = option.split(' ');
        let lines: string[] = [];
        
        if (words.length <= 2) {
            lines = [option];
        } else {
            const midpoint = Math.ceil(words.length / 2);
            lines = [
                words.slice(0, midpoint).join(' '),
                words.slice(midpoint).join(' ')
            ];
        }
        
        let maxWidth = 0;
        for (const line of lines) {
            const metrics = ctx.measureText(line);
            maxWidth = Math.max(maxWidth, metrics.width);
        }
        
        const lineHeight = startingFontSize;
        const totalHeight = lines.length * lineHeight + (lines.length - 1) * 4;
        
        const widthRadius = (maxWidth / 2) + padding;
        const heightRadius = (totalHeight / 2) + padding;
        const requiredRadius = Math.max(widthRadius, heightRadius);
        
        maxRequiredRadius = Math.max(maxRequiredRadius, requiredRadius);
    }
    
    let finalRadius = maxRequiredRadius;
    let finalFontSize = startingFontSize;
    
    if (maxRequiredRadius > maxRadius) {
        finalRadius = maxRadius;
        
        let testFontSize = startingFontSize;
        let fitsInMaxRadius = false;
        
        while (testFontSize >= finalMinFontSize && !fitsInMaxRadius) {
            let maxTestRadius = minRadius;
            
            for (const option of options) {
                ctx.font = `bold ${testFontSize}px arial`;
                
                const words = option.split(' ');
                let lines: string[] = [];
                
                if (words.length <= 2) {
                    lines = [option];
                } else {
                    const midpoint = Math.ceil(words.length / 2);
                    lines = [
                        words.slice(0, midpoint).join(' '),
                        words.slice(midpoint).join(' ')
                    ];
                }
                
                let maxWidth = 0;
                for (const line of lines) {
                    const metrics = ctx.measureText(line);
                    maxWidth = Math.max(maxWidth, metrics.width);
                }
                
                const lineHeight = testFontSize;
                const totalHeight = lines.length * lineHeight + (lines.length - 1) * 4;
                
                const widthRadius = (maxWidth / 2) + padding;
                const heightRadius = (totalHeight / 2) + padding;
                const requiredRadius = Math.max(widthRadius, heightRadius);
                
                maxTestRadius = Math.max(maxTestRadius, requiredRadius);
            }
            
            if (maxTestRadius <= maxRadius) {
                fitsInMaxRadius = true;
                finalFontSize = testFontSize;
            } else {
                testFontSize--;
            }
        }
        
        if (!fitsInMaxRadius) {
            finalFontSize = finalMinFontSize;
        }
    }
    
    return { radius: finalRadius, fontSize: finalFontSize };
};

export const generateNonOverlappingPositions = (enemies: Enemy[], gs: GameState): Position[] => {
    const positions: Position[] = [];
    const attempts = 1000;
    const boundary = getGameBoundary(gs);
    
    for (let i = 0; i < enemies.length; i++) {
        const enemy = enemies[i];
        let valid = false;
        let newPos: Position = { x: 0, y: 0 };
        let currentAttempts = 0;
        
        while (!valid && currentAttempts < attempts) {
            newPos = {
                x: enemy.r + boundary.left + Math.random() * (boundary.right - boundary.left - enemy.r * 2),
                y: enemy.r + boundary.top + Math.random() * (boundary.bottom - boundary.top - enemy.r * 2)
            };
            valid = true;
            
            for (let j = 0; j < positions.length; j++) {
                const otherEnemy = enemies[j];
                const dx = newPos.x - positions[j].x;
                const dy = newPos.y - positions[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const minDistance = enemy.r + otherEnemy.r + 20;
                if (distance < minDistance) {
                    valid = false;
                    break;
                }
            }
            currentAttempts++;
        }
        positions.push(newPos);
    }
    return positions;
};
