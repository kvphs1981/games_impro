import { GameState } from '../types/gameTypes';

// ENHANCED: Menu rendering with larger fonts for mobile devices - Removed pause/continue/restart logic
export const renderMenu = (ctx: CanvasRenderingContext2D, gs: GameState): void => {
  
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.fillRect(0, 0, gs.stage.w, gs.stage.h);
  
  const centerX = gs.stage.w / 2;

  // INCREASED FONT SIZES: Enhanced menu font sizes for better mobile readability
  const titleSize = gs.isMobile ? 44 * gs.scaleFactor : gs.isTablet ? 48 * gs.scaleFactor : 48;
  const fontSize = gs.isMobile ? 20 * gs.scaleFactor : gs.isTablet ? 21 * gs.scaleFactor : 20;

  // Game title
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${titleSize}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Smart Shooter', centerX, gs.stage.h * 0.25);

  // Subtitle
  ctx.font = `${fontSize * 0.8}px Arial`;
  ctx.fillStyle = '#cccccc';
  ctx.fillText('Aim and shoot the correct answers!', centerX, gs.stage.h * 0.25 + titleSize * 0.8);

  // Instructions - ENHANCED: Larger font sizes for mobile
  ctx.font = `${fontSize}px Arial`;
  ctx.fillStyle = '#999999';
  ctx.textAlign = 'center';

  const instructionY = gs.stage.h * 0.8;
  const lineHeight = fontSize * 0.9;

  if (gs.isMobile) {
    ctx.fillText('Tap to aim and shoot', centerX, instructionY);
  } else {
    ctx.fillText('Move mouse to aim, click to shoot', centerX, instructionY);
  }
}