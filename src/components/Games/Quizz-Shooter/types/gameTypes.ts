

export interface Position {
    x: number;
    y: number;
}

export interface Question {
    question: string;
    correct: string;
    options: string[];
}

export interface Enemy extends Position {
    r: number;
    baseR: number;
    des: boolean;
    op: number;
    isCorrect: boolean;
    vx: number;
    vy: number;
    speed: number;
    optionText: string;
    fontSize: number;
}

export interface Cannon extends Position {
    tx: number;
    ty: number;
    r: number;
}

export interface Star extends Position {
    a: number;
    v: number;
    r: number;
}

export interface FloatingPoints extends Position {
    text: string;
    isPositive: boolean;
    opacity: number;
    scale: number;
    timer: number;
}

// NEW: Game save state interface
export interface GameSaveState {
    score: number;
    lives: number;
    currentQuestionIndex: number;
    shots: number;
    questionAnswered: boolean;
    showingResult: boolean;
    enemies: Enemy[];
    cannons: Cannon[];
    pointsDisplay: FloatingPoints[];
    currentQuestion: Question | null;
    hoverTarget: Enemy | null;
}

export interface GameState {
    stage: { w: number; h: number };
    pointer: Position;
    scale: number;
    portrait: boolean;
    loffset: number;
    toffset: number;
    mxpos: number;
    mypos: number;
    shots: number;
    fireTimer: number;
    currentQuestionIndex: number;
    currentQuestion: Question | null;
    questionAnswered: boolean;
    showingResult: boolean;
    hoverTarget: Enemy | null;
    enemies: Enemy[];
    cannons: Cannon[];
    pointsDisplay: FloatingPoints[];
    stars: Star[];
    arm: Position;
    arm2: Position;
    questions: Question[];
    score: number;
    lives: number;
    gameover: boolean;
    gameWon: boolean;
    isMobile: boolean;
    isTablet: boolean;
    devicePixelRatio: number;
    scaleFactor: number;
    soundEnabled: boolean;
    
    // NEW: Pause/Menu system properties
    isPaused: boolean;
    showMenu: boolean;
    gameStarted: boolean;
    savedGameState: GameSaveState | null;
    hasSavedGame: boolean;
}

export interface SoundConfig {
    volume: number;
    loop: boolean;
    preload: boolean;
}

export interface GameSounds {
    shoot: HTMLAudioElement;
    correctHit: HTMLAudioElement;
    wrongHit: HTMLAudioElement;
    lifeLost: HTMLAudioElement;
    gameOver: HTMLAudioElement;
    gameWin: HTMLAudioElement;
    backgroundMusic: HTMLAudioElement;
    questionAppear: HTMLAudioElement;
    uiClick: HTMLAudioElement;
    hoverSound: HTMLAudioElement;
}

export type SoundType = keyof GameSounds;

// Add these interfaces to your existing gameTypes.ts file

export interface JoystickPosition {
    x: number;
    y: number;
}

export interface MobileControlState {
    joystickActive: boolean;
    shootButtonPressed: boolean;
    lastJoystickMovement: JoystickPosition;
}

// Extend your existing GameState interface with mobile control properties
export interface EnhancedGameState extends GameState {
    // Mobile control state
    mobileControls: MobileControlState;
    
    // Touch handling flags
    touchHandled: boolean;
    preventMouseEvents: boolean;
}