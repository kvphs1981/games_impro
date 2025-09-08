import { useEffect, useState, useCallback } from "react";

// Type definitions for orientation lock values
type OrientationLockType =
  | "any"
  | "natural"
  | "landscape"
  | "portrait"
  | "portrait-primary"
  | "portrait-secondary"
  | "landscape-primary"
  | "landscape-secondary";

// Extended Document interface for fullscreen APIs
interface ExtendedDocument extends Document {
  webkitFullscreenElement?: Element;
  mozFullScreenElement?: Element;
  msFullscreenElement?: Element;
  webkitExitFullscreen?: () => Promise<void>;
  mozCancelFullScreen?: () => Promise<void>;
  msExitFullscreen?: () => Promise<void>;
}

// Extended HTMLElement interface for fullscreen APIs
interface ExtendedHTMLElement extends HTMLElement {
  webkitRequestFullscreen?: (options?: FullscreenOptions) => Promise<void>;
  webkitRequestFullScreen?: (options?: FullscreenOptions) => Promise<void>;
  mozRequestFullScreen?: (options?: FullscreenOptions) => Promise<void>;
  msRequestFullscreen?: (options?: FullscreenOptions) => Promise<void>;
}

// Extended CSSStyleDeclaration interface for WebKit properties
interface ExtendedCSSStyleDeclaration {
  webkitUserSelect?: string;
  webkitTouchCallout?: string;
  overflow?: string;
  position?: string;
  width?: string;
  height?: string;
  touchAction?: string;
  userSelect?: string;
}

// Type definitions for legacy browser APIs
interface LegacyScreen {
  lockOrientation?: (orientation: string | string[]) => boolean;
  unlockOrientation?: () => boolean;
  mozLockOrientation?: (orientation: string | string[]) => boolean;
  mozUnlockOrientation?: () => boolean;
  msLockOrientation?: (orientation: string | string[]) => boolean;
  msUnlockOrientation?: () => boolean;
}

// Type for cleanup functions
type CleanupFunction = () => void;

// Extended window interface for game cleanup functions
interface ExtendedWindow extends Window {
  __gameCleanupFunctions?: CleanupFunction[];
}

interface OrientationState {
  isLandscape: boolean;
  isMobile: boolean;
  showRotatePrompt: boolean;
  orientation: number;
  isFullscreen: boolean;
}

export const useOrientationLock = () => {
  const [orientationState, setOrientationState] = useState<OrientationState>({
    isLandscape: false,
    isMobile: false,
    showRotatePrompt: false,
    orientation: 0,
    isFullscreen: false,
  });

  const detectMobileDevice = useCallback((): boolean => {
    if (typeof window === "undefined") return false;

    const userAgent = navigator.userAgent.toLowerCase();
    const isMobileUserAgent =
      /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
        userAgent
      );
    const isMobileScreen = window.innerWidth <= 768;
    const isTouchDevice =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;

    return isMobileUserAgent || isMobileScreen || isTouchDevice;
  }, []);

  const isInFullscreen = useCallback((): boolean => {
    if (typeof document === "undefined") return false;

    const doc = document as ExtendedDocument;
    return !!(
      document.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
      doc.msFullscreenElement
    );
  }, []);

  // Enhanced mobile viewport setup
  const setupMobileViewport = useCallback(() => {
    if (typeof document === "undefined") return;

    let viewportMeta = document.querySelector(
      'meta[name="viewport"]'
    ) as HTMLMetaElement;
    if (!viewportMeta) {
      viewportMeta = document.createElement("meta");
      viewportMeta.name = "viewport";
      document.head.appendChild(viewportMeta);
    }

    // Enhanced viewport configuration for mobile gaming
    viewportMeta.content =
      "width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no, viewport-fit=cover, shrink-to-fit=no";

    // Set CSS custom property for viewport height handling
    const setVH = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty("--vh", `${vh}px`);
    };

    setVH();

    // Update VH on resize and orientation change
    window.addEventListener("resize", setVH);
    window.addEventListener("orientationchange", () => setTimeout(setVH, 100));

    return () => {
      window.removeEventListener("resize", setVH);
      window.removeEventListener("orientationchange", setVH);
    };
  }, []);

  const checkOrientation = useCallback((): void => {
    if (typeof window === "undefined") return;

    const isMobile = detectMobileDevice();
    const isLandscape = window.innerWidth > window.innerHeight;
    const orientation = window.screen?.orientation?.angle || 0;
    const isFullscreen = isInFullscreen();

    setOrientationState((prev) => ({
      ...prev,
      isLandscape,
      isMobile,
      showRotatePrompt: isMobile && !isLandscape,
      orientation,
      isFullscreen,
    }));
  }, [detectMobileDevice, isInFullscreen]);

  const requestLandscapeOrientation = useCallback(async (): Promise<void> => {
    if (typeof window === "undefined") return;

    try {
      // Try modern screen orientation API first
      if (
        "orientation" in screen &&
        screen.orientation &&
        "lock" in screen.orientation
      ) {
        const orientation = screen.orientation as unknown as {
          lock: (orientation: OrientationLockType) => Promise<void>;
        };
        await orientation.lock("landscape");
      }
      // Fallback for older browsers with broader orientation support
      else {
        const legacyScreen = screen as unknown as LegacyScreen;
        if (legacyScreen.lockOrientation) {
          const success = legacyScreen.lockOrientation([
            "landscape",
            "landscape-primary",
            "landscape-secondary",
          ]);
        } else if (legacyScreen.mozLockOrientation) {
          const success = legacyScreen.mozLockOrientation([
            "landscape",
            "landscape-primary",
            "landscape-secondary",
          ]);
        } else if (legacyScreen.msLockOrientation) {
          const success = legacyScreen.msLockOrientation([
            "landscape",
            "landscape-primary",
            "landscape-secondary",
          ]);
        }
      }
    } catch (error) {
      console.warn("⚠️ Could not lock orientation:", error);
    }
  }, []);

  const requestFullscreen = useCallback(async (): Promise<boolean> => {
    if (typeof document === "undefined") return false;

    try {
      const element = document.documentElement as ExtendedHTMLElement;

      // Setup mobile viewport first
      setupMobileViewport();

      // Hide address bar on mobile by scrolling to top
      window.scrollTo(0, 0);

      // Wait a bit for scroll to complete on mobile
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Request fullscreen with different browser APIs
      if (element.requestFullscreen) {
        await element.requestFullscreen({ navigationUI: "hide" });
      } else if (element.webkitRequestFullscreen) {
        await element.webkitRequestFullscreen();
      } else if (element.webkitRequestFullScreen) {
        await element.webkitRequestFullScreen();
      } else if (element.mozRequestFullScreen) {
        await element.mozRequestFullScreen();
      } else if (element.msRequestFullscreen) {
        await element.msRequestFullscreen();
      } else {
        console.warn("⚠️ No fullscreen API available");
        return false;
      }

      // Enhanced mobile-specific adjustments
      if (detectMobileDevice()) {
        // Hide scrollbars and ensure full viewport usage
        const bodyStyle = document.body.style as CSSStyleDeclaration &
          ExtendedCSSStyleDeclaration;
        bodyStyle.overflow = "hidden";
        bodyStyle.position = "absolute";
        bodyStyle.width = "100%";
        bodyStyle.height = "100%";
        document.documentElement.style.overflow = "hidden";

        // Prevent touch behaviors that interfere with game
        bodyStyle.touchAction = "none";
        bodyStyle.userSelect = "none";
        bodyStyle.webkitUserSelect = "none";
        bodyStyle.webkitTouchCallout = "none";

        // Prevent zooming and scrolling
        const preventZoom = (e: TouchEvent) => {
          if (e.touches.length > 1) {
            e.preventDefault();
          }
        };

        const preventGesture = (e: Event) => {
          e.preventDefault();
        };

        document.addEventListener("touchmove", preventZoom, { passive: false });
        document.addEventListener("gesturestart", preventGesture, {
          passive: false,
        });
        document.addEventListener("gesturechange", preventGesture, {
          passive: false,
        });
        document.addEventListener("gestureend", preventGesture, {
          passive: false,
        });

        // Store cleanup functions
        (window as ExtendedWindow).__gameCleanupFunctions = [
          () => document.removeEventListener("touchmove", preventZoom),
          () => document.removeEventListener("gesturestart", preventGesture),
          () => document.removeEventListener("gesturechange", preventGesture),
          () => document.removeEventListener("gestureend", preventGesture),
        ];
      }

      return true;
    } catch (error) {
      console.warn("⚠️ Fullscreen request failed:", error);
      return false;
    }
  }, [setupMobileViewport, detectMobileDevice]);

  const exitFullscreen = useCallback(async (): Promise<void> => {
    if (typeof document === "undefined") return;

    try {
      const doc = document as ExtendedDocument;

      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      } else if (doc.mozCancelFullScreen) {
        await doc.mozCancelFullScreen();
      } else if (doc.msExitFullscreen) {
        await doc.msExitFullscreen();
      }

      // Reset mobile-specific styles
      if (detectMobileDevice()) {
        const bodyStyle = document.body.style as CSSStyleDeclaration &
          ExtendedCSSStyleDeclaration;
        bodyStyle.overflow = "";
        bodyStyle.position = "";
        bodyStyle.width = "";
        bodyStyle.height = "";
        bodyStyle.touchAction = "";
        bodyStyle.userSelect = "";
        bodyStyle.webkitUserSelect = "";
        bodyStyle.webkitTouchCallout = "";
        document.documentElement.style.overflow = "";

        // Clean up event listeners
        const cleanupFunctions = (window as ExtendedWindow)
          .__gameCleanupFunctions;
        if (cleanupFunctions && Array.isArray(cleanupFunctions)) {
          cleanupFunctions.forEach((cleanup) => cleanup());
          delete (window as ExtendedWindow).__gameCleanupFunctions;
        }
      }
    } catch (error) {
      console.warn("⚠️ Could not exit fullscreen:", error);
    }
  }, [detectMobileDevice]);

  const unlockOrientation = useCallback((): void => {
    if (typeof window === "undefined") return;

    try {
      // Try modern screen orientation API first
      if (
        "orientation" in screen &&
        screen.orientation &&
        "unlock" in screen.orientation
      ) {
        const orientation = screen.orientation as unknown as {
          unlock: () => void;
        };
        orientation.unlock();
      }
      // Fallback for older browsers
      else {
        const legacyScreen = screen as unknown as LegacyScreen;
        if (legacyScreen.unlockOrientation) {
          legacyScreen.unlockOrientation();
        } else if (legacyScreen.mozUnlockOrientation) {
          legacyScreen.mozUnlockOrientation();
        } else if (legacyScreen.msUnlockOrientation) {
          legacyScreen.msUnlockOrientation();
        }
      }
    } catch (error) {
      console.warn("⚠️ Could not unlock orientation:", error);
    }
  }, []);

  // Enhanced fullscreen and orientation handler
  const handleFullscreenAndOrientation =
    useCallback(async (): Promise<void> => {
      try {
        // For mobile devices, we need user interaction to trigger fullscreen
        const isMobile = detectMobileDevice();

        if (isMobile) {
          // On mobile, request fullscreen first
          const fullscreenSuccess = await requestFullscreen();

          if (fullscreenSuccess) {
            // Wait for fullscreen to be established
            await new Promise((resolve) => setTimeout(resolve, 300));

            // Then request landscape orientation
            await requestLandscapeOrientation();

            // Force orientation check after a delay
            setTimeout(() => {
              checkOrientation();
              window.dispatchEvent(new Event("resize"));
              window.dispatchEvent(new Event("orientationchange"));
            }, 500);
          } else {
            console.warn(
              "⚠️ Fullscreen failed on mobile, trying orientation only"
            );
            await requestLandscapeOrientation();

            // Still trigger checks even without fullscreen
            setTimeout(() => {
              checkOrientation();
            }, 200);
          }
        } else {
          // On desktop, just handle orientation if needed
          checkOrientation();
        }
      } catch (error) {
        console.error("❌ Fullscreen and orientation setup failed:", error);
        // Always try orientation lock as fallback
        try {
          await requestLandscapeOrientation();
          checkOrientation();
        } catch (orientationError) {
          console.error("❌ Orientation lock also failed:", orientationError);
        }
      }
    }, [
      requestFullscreen,
      requestLandscapeOrientation,
      checkOrientation,
      detectMobileDevice,
    ]);

  // Initialize viewport and check orientation
  useEffect(() => {
    // Setup mobile viewport
    const cleanupViewport = setupMobileViewport();

    // Initial orientation check
    checkOrientation();

    return cleanupViewport;
  }, [setupMobileViewport, checkOrientation]);

  useEffect(() => {
    // Event listeners for orientation and fullscreen changes
    const handleOrientationChange = () => {
      setTimeout(() => {
        checkOrientation();
        // Update viewport height after orientation change
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty("--vh", `${vh}px`);
      }, 300); // Increased delay for mobile browsers
    };

    const handleResize = () => {
      // Update CSS custom property for mobile viewport height
      if (detectMobileDevice()) {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty("--vh", `${vh}px`);
      }
      checkOrientation();
    };

    const handleFullscreenChange = () => {
      setTimeout(checkOrientation, 200);
    };

    const handleVisibilityChange = () => {
      // Re-check orientation when page becomes visible
      if (!document.hidden) {
        setTimeout(checkOrientation, 100);
      }
    };

    // Add event listeners
    window.addEventListener("orientationchange", handleOrientationChange, {
      passive: true,
    });
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("load", checkOrientation, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange, {
      passive: true,
    });
    document.addEventListener("fullscreenchange", handleFullscreenChange, {
      passive: true,
    });
    document.addEventListener(
      "webkitfullscreenchange",
      handleFullscreenChange,
      { passive: true }
    );
    document.addEventListener("mozfullscreenchange", handleFullscreenChange, {
      passive: true,
    });
    document.addEventListener("MSFullscreenChange", handleFullscreenChange, {
      passive: true,
    });

    // Cleanup
    return () => {
      window.removeEventListener("orientationchange", handleOrientationChange);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("load", checkOrientation);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange
      );

      // Cleanup when component unmounts
      unlockOrientation();
      if (isInFullscreen()) {
        exitFullscreen();
      }
    };
  }, [
    checkOrientation,
    unlockOrientation,
    exitFullscreen,
    isInFullscreen,
    detectMobileDevice,
  ]);

  return {
    ...orientationState,
    requestLandscapeOrientation: handleFullscreenAndOrientation,
    exitFullscreen,
    unlockOrientation,
    checkOrientation,
    isInFullscreen,
  };
};
