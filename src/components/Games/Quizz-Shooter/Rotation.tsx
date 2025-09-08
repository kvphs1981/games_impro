import React, { useState, useEffect } from "react";
import styles from "./Rotation.module.css";

interface RotationPromptProps {
  isVisible: boolean;
  onRotate: () => Promise<void>;
  onDismiss?: () => void;
}

const RotationPrompt: React.FC<RotationPromptProps> = ({
  isVisible,
  onRotate,
  onDismiss,
}) => {
  const [screenInfo, setScreenInfo] = useState({
    isLandscape: false,
    isMobile: false,
    isSmallScreen: false,
    width: 0,
    height: 0,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateScreenInfo = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isLandscape = width > height;
      const isMobile = width <= 768;
      const isSmallScreen = height < 600 || width < 400;

      setScreenInfo({
        isLandscape,
        isMobile,
        isSmallScreen,
        width,
        height,
      });
    };

    // Initial check
    updateScreenInfo();

    // Add event listeners
    window.addEventListener("resize", updateScreenInfo);
    window.addEventListener("orientationchange", () => {
      // Small delay to ensure orientation change is complete
      setTimeout(updateScreenInfo, 100);
    });

    return () => {
      window.removeEventListener("resize", updateScreenInfo);
      window.removeEventListener("orientationchange", updateScreenInfo);
    };
  }, []);

  // Prevent body scroll when rotation prompt is shown
  useEffect(() => {
    if (isVisible) {
      document.body.style.overflow = "hidden";
      document.body.style.position = "absolute";
      document.body.style.width = "100%";
      document.body.style.height = "100%";
    } else {
      document.body.style.overflow = "unset";
      document.body.style.position = "unset";
      document.body.style.width = "unset";
      document.body.style.height = "unset";
    }

    // Cleanup function to restore scroll when component unmounts
    return () => {
      document.body.style.overflow = "unset";
      document.body.style.position = "unset";
      document.body.style.width = "unset";
      document.body.style.height = "unset";
    };
  }, [isVisible]);

  if (!isVisible) return null;

  const handleRotateClick = async (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      await onRotate();
    } catch (error) {
      console.error("Failed to rotate:", error);
    }
  };

  const handleDismiss = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (onDismiss) {
      onDismiss();
    }
  };

  return (
    <div className={styles.rotationOverlay}>
      <div className={styles.rotationContainer}>
        {screenInfo.isLandscape && screenInfo.isMobile ? (
          <>
            <div className={styles.phoneIcon}>📱</div>
            <div className={styles.contentSection}>
              <h2 className={styles.rotationTitle}>Rotate Your Device</h2>
              <p className={styles.rotationDescription}>
                For the best gaming experience, please rotate your device to
                landscape mode.
              </p>
            </div>
            <div className={styles.buttonSection}>
              <button
                onClick={handleRotateClick}
                onTouchEnd={handleRotateClick}
                className={styles.rotationButton}
              >
                🎮 Enable Landscape
              </button>
            </div>
          </>
        ) : (
          <>
            <div className={styles.contentSection}>
              <div className={styles.phoneIcon}>📱</div>
              <h2 className={styles.rotationTitle}>Rotate Your Device</h2>
              <p className={styles.rotationDescription}>
                For the best gaming experience, please rotate your device to
                landscape mode.
              </p>
              <h1>click on the button !</h1>
            </div>
            <div className={styles.buttonSection}>
              <button
                onClick={handleRotateClick}
                onTouchEnd={handleRotateClick}
                className={styles.rotationButton}
              >
                🎮 Enable Landscape Mode
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RotationPrompt;
