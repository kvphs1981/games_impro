// Enhanced orientation and device detection utilities
import { GameState } from '../types/gameTypes';

// Extended interfaces for browser APIs that may not be fully typed
interface LegacyScreenMethods {
    lockOrientation?: (orientation: string | string[]) => boolean;
    mozLockOrientation?: (orientation: string | string[]) => boolean;
    msLockOrientation?: (orientation: string | string[]) => boolean;
}

interface ExtendedScreenOrientation extends ScreenOrientation {
    lock?: (orientation: string) => Promise<void>;
}

// Use intersection type to avoid conflicting with existing Screen interface
type ExtendedScreen = Screen & LegacyScreenMethods & {
    orientation?: ExtendedScreenOrientation;
};

interface ExtendedDocument extends Document {
    webkitFullscreenEnabled?: boolean;
    mozFullScreenEnabled?: boolean;
    msFullscreenEnabled?: boolean;
}

export interface DeviceConfig {
    isMobile: boolean;
    isTablet: boolean;
    isLandscape: boolean;
    devicePixelRatio: number;
    scaleFactor: number;
    viewportWidth: number;
    viewportHeight: number;
    orientation: number;
    supportsOrientationLock: boolean;
    supportsFullscreen: boolean;
}

// Enhanced device detection with better mobile/tablet differentiation
export const detectDeviceAndOrientation = (): DeviceConfig => {
    // SSR safety
    if (typeof window === 'undefined') {
        return {
            isMobile: false,
            isTablet: false,
            isLandscape: false,
            devicePixelRatio: 1,
            scaleFactor: 1,
            viewportWidth: 1280,
            viewportHeight: 720,
            orientation: 0,
            supportsOrientationLock: false,
            supportsFullscreen: false
        };
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const userAgent = navigator.userAgent.toLowerCase();
    const devicePixelRatio = window.devicePixelRatio || 1;
    const extendedScreen = window.screen as ExtendedScreen;
    const orientation = extendedScreen?.orientation?.angle || 0;
    
    // Enhanced user agent detection
    const isMobileUA = /android|webos|iphone|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
    const isTabletUA = /ipad|android.*tablet|kindle|silk|playbook|bb10|rim.*tablet/i.test(userAgent);
    const isAndroidTablet = /android/i.test(userAgent) && !/mobile/i.test(userAgent);
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    
    // Enhanced screen size detection
    const isSmallScreen = width <= 768;
    const isMediumScreen = width > 768 && width <= 1024;
    const isLandscape = width > height;
    
    // More accurate mobile/tablet detection
    let isMobile = false;
    let isTablet = false;
    
    if (isMobileUA && !isTabletUA && !isAndroidTablet) {
        isMobile = true;
    } else if (isTabletUA || isAndroidTablet || (isMediumScreen && isTouchDevice)) {
        isTablet = true;
    } else if (isSmallScreen && isTouchDevice) {
        isMobile = true;
    } else if (isSmallScreen) {
        // Fallback for very small screens
        isMobile = true;
    }
    
    // Calculate appropriate scale factor
    let scaleFactor = 1;
    if (isMobile) {
        if (width < 400) {
            scaleFactor = 0.7;
        } else if (width < 500) {
            scaleFactor = 0.8;
        } else {
            scaleFactor = 0.85;
        }
    } else if (isTablet) {
        scaleFactor = 0.9;
    }
    
    // Check for API support
    const supportsOrientationLock = !!(
        (extendedScreen.orientation && 'lock' in extendedScreen.orientation) ||
        'lockOrientation' in extendedScreen ||
        'mozLockOrientation' in extendedScreen ||
        'msLockOrientation' in extendedScreen
    );
    
    const extendedDocument = document as ExtendedDocument;
    const supportsFullscreen = !!(
        document.fullscreenEnabled ||
        extendedDocument.webkitFullscreenEnabled ||
        extendedDocument.mozFullScreenEnabled ||
        extendedDocument.msFullscreenEnabled
    );
    
    return {
        isMobile,
        isTablet,
        isLandscape,
        devicePixelRatio,
        scaleFactor,
        viewportWidth: width,
        viewportHeight: height,
        orientation,
        supportsOrientationLock,
        supportsFullscreen
    };
};

// Enhanced canvas resize calculation with better mobile support
export const calculateCanvasResize = (gs: GameState, canvas: HTMLCanvasElement): void => {
    if (!canvas) return;
    
    const config = detectDeviceAndOrientation();
    
    // Update game state with current device config
    gs.isMobile = config.isMobile;
    gs.isTablet = config.isTablet;
    gs.devicePixelRatio = config.devicePixelRatio;
    gs.scaleFactor = config.scaleFactor;
    gs.portrait = !config.isLandscape;
    
    const containerWidth = window.innerWidth;
    const containerHeight = window.innerHeight;
    
    // Enhanced aspect ratio handling for mobile
    const gameAspectRatio = gs.stage.w / gs.stage.h;
    const containerAspectRatio = containerWidth / containerHeight;
    
    let canvasWidth, canvasHeight;
    
    if (config.isMobile || config.isTablet) {
        // Mobile-first canvas sizing
        if (config.isLandscape) {
            // In landscape, use full viewport
            canvasWidth = containerWidth;
            canvasHeight = containerHeight;
        } else {
            // In portrait, maintain aspect ratio but fit screen
            if (containerAspectRatio > gameAspectRatio) {
                canvasHeight = containerHeight;
                canvasWidth = canvasHeight * gameAspectRatio;
            } else {
                canvasWidth = containerWidth;
                canvasHeight = canvasWidth / gameAspectRatio;
            }
        }
    } else {
        // Desktop sizing
        if (containerAspectRatio > gameAspectRatio) {
            canvasHeight = containerHeight;
            canvasWidth = canvasHeight * gameAspectRatio;
        } else {
            canvasWidth = containerWidth;
            canvasHeight = canvasWidth / gameAspectRatio;
        }
    }
    
    // Set canvas display size
    canvas.style.width = `${canvasWidth}px`;
    canvas.style.height = `${canvasHeight}px`;
    
    // Set canvas internal resolution with device pixel ratio
    const pixelRatio = Math.min(config.devicePixelRatio, 2); // Cap at 2x for performance
    canvas.width = gs.stage.w * pixelRatio;
    canvas.height = gs.stage.h * pixelRatio;
    
    // Scale canvas context for high DPI displays
    const ctx = canvas.getContext('2d');
    if (ctx) {
        ctx.scale(pixelRatio, pixelRatio);
        
        // Enhanced rendering settings for mobile
        if (config.isMobile || config.isTablet) {
            ctx.imageSmoothingEnabled = false; // Better performance on mobile
            ctx.textBaseline = 'middle';
            ctx.textAlign = 'center';
        }
    }
    
    // Calculate scale factors for mouse/touch coordinates
    gs.scale = gs.stage.w / canvasWidth;
    
    // Update viewport-based calculations
    gs.loffset = (containerWidth - canvasWidth) / 2;
    gs.toffset = (containerHeight - canvasHeight) / 2;
    
    console.log('📐 Canvas Resize:', {
        device: config.isMobile ? 'Mobile' : config.isTablet ? 'Tablet' : 'Desktop',
        orientation: config.isLandscape ? 'Landscape' : 'Portrait',
        containerSize: `${containerWidth}x${containerHeight}`,
        canvasSize: `${canvasWidth}x${canvasHeight}`,
        internalSize: `${canvas.width}x${canvas.height}`,
        scale: gs.scale,
        pixelRatio
    });
};

// Enhanced boundary constraint function for mobile
export const constrainToBoundary = (x: number, y: number, gs: GameState): { x: number, y: number } => {
    // Enhanced boundary calculation that considers mobile scaling and orientation
    const config = detectDeviceAndOrientation();
    
    // Adjust boundaries for mobile devices
    let leftPadding = 50;
    let rightPadding = 50;
    let topPadding = config.isMobile ? 280 : 250; // More space for mobile UI
    let bottomPadding = 50;
    
    // Scale padding based on device
    if (config.isMobile) {
        leftPadding *= config.scaleFactor;
        rightPadding *= config.scaleFactor;
        topPadding *= config.scaleFactor;
        bottomPadding *= config.scaleFactor;
    }
    
    const boundary = {
        left: leftPadding,
        right: gs.stage.w - rightPadding,
        top: topPadding,
        bottom: gs.stage.h - bottomPadding
    };
    
    return {
        x: Math.max(boundary.left, Math.min(boundary.right, x)),
        y: Math.max(boundary.top, Math.min(boundary.bottom, y))
    };
};

// Enhanced mobile detection for game state
export const isMobileDevice = (gs: GameState): boolean => {
    return gs.isMobile || gs.isTablet;
};

// Enhanced function to check if we should use mobile controls
export const shouldUseMobileControls = (gs: GameState): boolean => {
    const isMobile = isMobileDevice(gs);
    const hasValidGameState = gs.gameStarted && !gs.showMenu && !gs.isPaused && !gs.gameover;
    
    return isMobile && hasValidGameState;
};

// Enhanced function to block native events during mobile gameplay
export const shouldBlockNativeEvents = (gs: GameState): boolean => {
    return shouldUseMobileControls(gs);
};

// Enhanced mobile control sizing
export const getMobileControlSizes = (gs: GameState) => {
    const config = detectDeviceAndOrientation();
    
    const baseJoystickSize = config.isMobile ? 
        (config.isLandscape ? 120 : 100) : 
        (config.isLandscape ? 140 : 120);
        
    const baseShootButtonSize = config.isMobile ? 
        (config.isLandscape ? 80 : 70) : 
        (config.isLandscape ? 90 : 80);
    
    return {
        joystickSize: baseJoystickSize * (config.scaleFactor || 1),
        shootButtonSize: baseShootButtonSize * (config.scaleFactor || 1),
        controlSpacing: config.isMobile ? 30 : 40
    };
};

// Utility function to force orientation change
export const requestDeviceOrientation = async (): Promise<boolean> => {
    const config = detectDeviceAndOrientation();
    
    if (!config.supportsOrientationLock) {
        console.warn('⚠️ Device does not support orientation lock');
        return false;
    }
    
    try {
        const extendedScreen = screen as ExtendedScreen;
        if (extendedScreen.orientation && 'lock' in extendedScreen.orientation) {
            await extendedScreen.orientation.lock!('landscape');
            return true;
        }
        
        // Fallback for older browsers
        if (extendedScreen.lockOrientation) {
            return extendedScreen.lockOrientation(['landscape', 'landscape-primary', 'landscape-secondary']);
        }
        
        return false;
    } catch (error) {
        console.error('❌ Failed to lock orientation:', error);
        return false;
    }
};

// Utility function to check if fullscreen is available
export const canRequestFullscreen = (): boolean => {
    const config = detectDeviceAndOrientation();
    return config.supportsFullscreen;
};
