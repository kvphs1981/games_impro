import { useCallback, useEffect } from "react";
import { GameState } from "../types/gameTypes";
import { detectDeviceAndOrientation } from "../utils/Orientation";

// Clamp utility function
function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export const useGameInitialization = (
  gameStateRef: React.MutableRefObject<GameState>,
  canvasRef: React.RefObject<HTMLCanvasElement>,
  isClient: boolean,
  isMobile: boolean,
  isLandscape: boolean,
  isFullscreen: boolean,
  forcePortraitPlay: boolean,
  setForcePortraitPlay: React.Dispatch<React.SetStateAction<boolean>>,
  requestLandscapeOrientation: () => Promise<void>,
  resize: () => void,
  orientationTimeoutRef: React.MutableRefObject<NodeJS.Timeout | null>,
  resizeTimeoutRef: React.MutableRefObject<NodeJS.Timeout | null>
) => {
  // Enhanced viewport height handling for mobile with CSS custom properties
  useEffect(() => {
    if (!isClient) return;

    const updateViewportHeight = () => {
      const vh = window.innerHeight * 0.01;
      const vw = window.innerWidth * 0.01;
      document.documentElement.style.setProperty("--vh", `${vh}px`);
      document.documentElement.style.setProperty("--vw", `${vw}px`);

      const fullVh = window.screen.height * 0.01;
      document.documentElement.style.setProperty("--100vh", `${fullVh}px`);
    };

    updateViewportHeight();

    const handleViewportResize = () => {
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
      resizeTimeoutRef.current = setTimeout(() => {
        updateViewportHeight();
        resize();
      }, 150);
    };

    const handleOrientationChange = () => {
      if (orientationTimeoutRef.current) {
        clearTimeout(orientationTimeoutRef.current);
      }
      orientationTimeoutRef.current = setTimeout(() => {
        updateViewportHeight();

        const config = detectDeviceAndOrientation();
        const gs = gameStateRef.current;
        gs.isMobile = config.isMobile;
        gs.isTablet = config.isTablet;
        gs.devicePixelRatio = config.devicePixelRatio;
        gs.scaleFactor = config.scaleFactor;
        gs.portrait = !config.isLandscape;

        resize();
      }, 300);
    };

    window.addEventListener("resize", handleViewportResize, { passive: true });
    window.addEventListener("orientationchange", handleOrientationChange, {
      passive: true,
    });

    if (window.visualViewport) {
      const visualViewportHandler = () => {
        if (resizeTimeoutRef.current) {
          clearTimeout(resizeTimeoutRef.current);
        }
        resizeTimeoutRef.current = setTimeout(updateViewportHeight, 100);
      };
      window.visualViewport.addEventListener("resize", visualViewportHandler, {
        passive: true,
      });

      return () => {
        window.removeEventListener("resize", handleViewportResize);
        window.removeEventListener(
          "orientationchange",
          handleOrientationChange
        );
        window.visualViewport?.removeEventListener(
          "resize",
          visualViewportHandler
        );
        if (orientationTimeoutRef.current) {
          clearTimeout(orientationTimeoutRef.current);
        }
        if (resizeTimeoutRef.current) {
          clearTimeout(resizeTimeoutRef.current);
        }
      };
    }

    return () => {
      window.removeEventListener("resize", handleViewportResize);
      window.removeEventListener("orientationchange", handleOrientationChange);
      if (orientationTimeoutRef.current) {
        clearTimeout(orientationTimeoutRef.current);
      }
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, [isClient, resize, gameStateRef, orientationTimeoutRef, resizeTimeoutRef]);

  // SSR check with enhanced mobile setup
  useEffect(() => {
    if (typeof window !== "undefined") {
      let viewportMeta = document.querySelector(
        'meta[name="viewport"]'
      ) as HTMLMetaElement;
      if (!viewportMeta) {
        viewportMeta = document.createElement("meta");
        viewportMeta.name = "viewport";
        document.head.appendChild(viewportMeta);
      }

      viewportMeta.content =
        "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover, shrink-to-fit=no";
    }
  }, []);

  /** Orientation handlers **/
  const handleRotationRequest = useCallback(async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      await new Promise((res) => setTimeout(res, 200));

      // Type-safe screen orientation lock
      if (screen.orientation && "lock" in screen.orientation) {
        try {
          await (
            screen.orientation as ScreenOrientation & {
              lock: (orientation: string) => Promise<void>;
            }
          ).lock("landscape-primary");
        } catch (lockError) {
          console.warn("Screen orientation lock failed:", lockError);
        }
      }

      await requestLandscapeOrientation();
      await new Promise((res) => setTimeout(res, 500));
      Object.assign(gameStateRef.current, {
        ...detectDeviceAndOrientation(),
        portrait: !detectDeviceAndOrientation().isLandscape,
      });
      resize();
    } catch (err) {
      console.warn("Rotation request failed", err);
    }
  }, [gameStateRef, requestLandscapeOrientation, resize]);

  const handleRotationDismiss = useCallback(() => {
    setForcePortraitPlay(true);
    setTimeout(resize, 100);
    Object.assign(gameStateRef.current, {
      ...detectDeviceAndOrientation(),
      portrait: true,
    });
  }, [gameStateRef, setForcePortraitPlay, resize]);

  /** Mobile controls visible? **/
  const shouldShowMobileControls = useCallback(() => {
    const gs = gameStateRef.current;
    return (
      (gs.isMobile || gs.isTablet) &&
      gs.gameStarted &&
      !gs.showMenu &&
      !gs.isPaused &&
      !gs.gameover
      // Removed showRotatePrompt and showQuestionUI since they're not in GameState
    );
  }, [gameStateRef]);

  /** Shared style for buttons **/
  const getButtonBaseStyle = useCallback((): React.CSSProperties => {
    const mp = isMobile && !isLandscape;
    const ml = isMobile && isLandscape;
    return {
      position: "absolute",
      zIndex: 1000,
      width: mp ? "50px" : ml ? "55px" : "60px",
      height: mp ? "50px" : ml ? "55px" : "60px",
      borderRadius: "15px",
      border: "2px solid rgba(0, 255, 255, 0.6)",
      backgroundColor: "rgba(0, 0, 0, 0.7)",
      color: "#00ffff",
      fontSize: mp ? "18px" : ml ? "20px" : "24px",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backdropFilter: "blur(15px)",
      transition: "all 0.3s ease",
      touchAction: "manipulation",
      boxShadow: "0 4px 20px rgba(0, 255, 255, 0.3)",
      fontFamily: "Arial, sans-serif",
      fontWeight: "bold",
      textShadow: "0 0 10px rgba(0, 255, 255, 0.8)",
      outline: "none",
      userSelect: "none",
      WebkitUserSelect: "none",
      WebkitTouchCallout: "none",
      WebkitTapHighlightColor: "transparent",
    };
  }, [isMobile, isLandscape]);

  /** NEW: Responsive Center Button Style (Start Quiz / Play Again) **/
  const getCenterButtonStyle = useCallback((): React.CSSProperties => {
    return {
      position: "absolute",
      transform: "translate(-50%, -50%)",
      whiteSpace: "nowrap" as const,
      minWidth:
        typeof window !== "undefined"
          ? `${clamp(window.innerWidth * 0.25, 120, 260)}px`
          : "200px",
      padding:
        typeof window !== "undefined"
          ? `${clamp(window.innerHeight * 0.018, 10, 16)}px ${clamp(
              window.innerWidth * 0.04,
              20,
              32
            )}px`
          : "14px 28px",
      backgroundColor: "rgba(0,255,255,0.2)",
      border: "2px solid rgba(0,255,255,0.8)",
      borderRadius: "12px",
      fontSize:
        typeof window !== "undefined"
          ? isLandscape
            ? `${clamp(window.innerWidth * 0.04, 14, 18)}px`
            : `${clamp(window.innerWidth * 0.045, 16, 22)}px`
          : isMobile
          ? "18px"
          : "22px",
      fontWeight: "bold",
      color: "#00ffff",
      cursor: "pointer",
      zIndex: 2000,
      backdropFilter: "blur(8px)",
      boxShadow: "0 0 15px rgba(0,255,255,0.6)",
      textShadow: "0 0 8px rgba(0,255,255,0.8)",
      touchAction: "manipulation",
      outline: "none",
      userSelect: "none",
      WebkitUserSelect: "none",
      WebkitTouchCallout: "none",
      WebkitTapHighlightColor: "transparent",
    };
  }, [isMobile, isLandscape]);

  /** Mouse+Touch handlers for buttons **/
  const createButtonHandlers = useCallback(
    (clickHandler: (e: React.MouseEvent | React.TouchEvent) => void) => ({
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        clickHandler(e);
      },
      onTouchStart: (e: React.TouchEvent) => {
        e.preventDefault();
        e.stopPropagation();
        clickHandler(e);
      },
      onMouseEnter: (e: React.MouseEvent) => {
        const target = e.currentTarget as HTMLButtonElement;
        target.style.backgroundColor = "rgba(0, 255, 255, 0.15)";
        target.style.transform = "scale(1.1)";
        target.style.borderColor = "rgba(0, 255, 255, 0.9)";
        target.style.boxShadow =
          "0 6px 25px rgba(0, 255, 255, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)";
        target.style.textShadow = "0 0 15px rgba(0, 255, 255, 1)";
      },
      onMouseLeave: (e: React.MouseEvent) => {
        const target = e.currentTarget as HTMLButtonElement;
        target.style.backgroundColor = "rgba(0, 0, 0, 0.7)";
        target.style.transform = "scale(1)";
        target.style.borderColor = "rgba(0, 255, 255, 0.6)";
        target.style.boxShadow =
          "0 4px 20px rgba(0, 255, 255, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)";
        target.style.textShadow = "0 0 10px rgba(0, 255, 255, 0.8)";
      },
    }),
    []
  );

  /** NEW: Center Button handlers with responsive transform fix **/
  const createCenterButtonHandlers = useCallback(
    (clickHandler: (e: React.MouseEvent | React.TouchEvent) => void) => ({
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        clickHandler(e);
      },
      onTouchStart: (e: React.TouchEvent) => {
        e.preventDefault();
        e.stopPropagation();
        clickHandler(e);
      },
      onMouseEnter: (e: React.MouseEvent) => {
        const target = e.currentTarget as HTMLButtonElement;
        target.style.backgroundColor = "rgba(0, 255, 255, 0.3)";
        target.style.transform = "translate(-50%, -50%) scale(1.05)"; // Keep centered during hover
        target.style.borderColor = "rgba(0, 255, 255, 0.9)";
        target.style.boxShadow = "0 0 20px rgba(0, 255, 255, 0.8)";
        target.style.textShadow = "0 0 12px rgba(0, 255, 255, 1)";
      },
      onMouseLeave: (e: React.MouseEvent) => {
        const target = e.currentTarget as HTMLButtonElement;
        target.style.backgroundColor = "rgba(0, 255, 255, 0.2)";
        target.style.transform = "translate(-50%, -50%) scale(1)"; // Keep centered when not hovering
        target.style.borderColor = "rgba(0, 255, 255, 0.8)";
        target.style.boxShadow = "0 0 15px rgba(0, 255, 255, 0.6)";
        target.style.textShadow = "0 0 8px rgba(0, 255, 255, 0.8)";
      },
    }),
    []
  );

  // Dynamic styling functions for responsive design
  const getMainContainerStyle = useCallback(
    (): React.CSSProperties => ({
      margin: 0,
      padding: 0,
      overflow: "hidden",
      background: "#000",
      cursor: "crosshair",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: isMobile
        ? isLandscape
          ? "100vh"
          : forcePortraitPlay
          ? "calc(var(--vh, 1vh) * 100)"
          : "calc(var(--vh, 1vh) * 100)"
        : isFullscreen
        ? "100vh"
        : "calc(var(--vh, 1vh) * 100)",
      width: "100vw",
      position: "relative",
      touchAction: "manipulation",
      userSelect: "none",
      WebkitUserSelect: "none",
      WebkitTouchCallout: "none",
      WebkitTapHighlightColor: "transparent",
      ...(isMobile && {
        minHeight: isLandscape ? "100vh" : "calc(var(--vh, 1vh) * 100)",
        WebkitBackfaceVisibility: "hidden",
        backfaceVisibility: "hidden",
        transform: "translateZ(0)",
        WebkitTransform: "translateZ(0)",
        WebkitPerspective: "1000px",
      }),
    }),
    [isMobile, isLandscape, isFullscreen, forcePortraitPlay]
  );

  const getCanvasStyle = useCallback(
    (): React.CSSProperties => ({
      display: "block",
      margin: "auto",
      background: "#000",
      touchAction: "manipulation",
      pointerEvents: "auto",
      maxWidth: "100vw",
      maxHeight: isMobile
        ? isLandscape
          ? "100vh"
          : forcePortraitPlay
          ? "calc(var(--vh, 1vh) * 100)"
          : "calc(var(--vh, 1vh) * 100)"
        : isFullscreen
        ? "100vh"
        : "calc(var(--vh, 1vh) * 100)",
      objectFit: "contain",
      width: "100%",
      height: "100%",
      imageRendering: "auto",
      ...(isMobile && {
        WebkitBackfaceVisibility: "hidden",
        backfaceVisibility: "hidden",
      }),
    }),
    [isMobile, isLandscape, isFullscreen, forcePortraitPlay]
  );

  return {
    handleRotationRequest,
    handleRotationDismiss,
    shouldShowMobileControls,
    getButtonBaseStyle,
    getCenterButtonStyle, // NEW: Responsive center button style
    createButtonHandlers,
    createCenterButtonHandlers, // NEW: Center button handlers
    getMainContainerStyle,
    getCanvasStyle,
  };
};
