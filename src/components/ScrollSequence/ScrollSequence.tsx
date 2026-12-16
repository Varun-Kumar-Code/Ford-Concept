import React, { useRef, useEffect, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useImageSequence } from './useImageSequence';
import { drawCanvasFrame } from './canvasRenderer';
import { getNextSequenceFrame } from './frameSequence';
import './ScrollSequence.css';

// Ensure GSAP ScrollTrigger plugin is registered
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export interface ScrollSequenceProps {
  /**
   * Total number of image frames in the sequence (e.g. 600 or 40)
   */
  frameCount: number;
  /**
  * Base path to frame files (e.g. "/frames/ezgif-frame-")
   */
  framePath: string;
  /**
   * File extension for images (e.g. "jpg", "png", "webp"). Default is "jpg"
   */
  imageExtension?: string;
  /**
   * Number of digits used for zero-padding frame numbers. Default is 4 (e.g. 0001)
   */
  digits?: number;
  /**
   * How the frame images fit into the canvas: "cover" | "contain". Default is "cover"
   */
  objectFit?: 'cover' | 'contain';
  /**
   * The height of the scrollable section relative to viewport height (e.g., 400 for 400vh scroll height).
   * Higher values give more scroll room for ultra-smooth frame scrubbing.
   */
  scrollDistanceVh?: number;
  /**
   * Optional custom overlay render function receiving (currentFrameIndex, scrollProgress [0-1])
   */
  overlayContent?: (currentFrame: number, progress: number) => React.ReactNode;
  /**
   * Optional callback triggered whenever the frame changes
   */
  onFrameChange?: (frameIndex: number, progress: number) => void;
  /**
   * Custom CSS class name for the root container
   */
  className?: string;
  /**
   * Title shown on the loading screen
   */
  loadingTitle?: string;
  /**
   * ID for the root container
   */
  id?: string;
}

export const ScrollSequence: React.FC<ScrollSequenceProps> = ({
  frameCount,
  framePath,
  imageExtension = 'jpg',
  digits = 4,
  objectFit = 'cover',
  scrollDistanceVh = 400,
  overlayContent,
  onFrameChange,
  className = '',
  loadingTitle = 'FORD DIGITAL SHOWROOM',
  id,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [currentFrame, setCurrentFrame] = useState<number>(0);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  // Preload frames hook
  const { images, progress: loadProgress, isLoaded } = useImageSequence({
    frameCount,
    framePath,
    imageExtension,
    digits,
  });

  // RAF render optimization refs
  const currentFrameRef = useRef<number>(0);
  const targetFrameRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>(images);

  // Sync ref with state images
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  /**
   * Core draw execution wrapper utilizing requestAnimationFrame to prevent layout thrashing
   */
  const renderCurrentFrame = useCallback(
    (frameIdx: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const imgList = imagesRef.current;
      const targetImg = imgList[frameIdx] || null;

      drawCanvasFrame({
        canvas,
        context: ctx,
        image: targetImg,
        fallbackImages: imgList,
        requestedFrameIndex: frameIdx,
        objectFit,
      });
    },
    [objectFit]
  );

  /**
   * Walk each frame between the current position and the latest scroll target.
   */
  const requestFrameRender = useCallback(
    (frameIdx: number, updateTarget = true) => {
      if (updateTarget) {
      targetFrameRef.current = Math.min(Math.max(0, frameCount - 1), Math.max(0, frameIdx));
      }
      if (rafIdRef.current !== null) return;

      const renderNextFrame = () => {
        const currentFrame = currentFrameRef.current;
        const nextFrame = getNextSequenceFrame(currentFrame, targetFrameRef.current);
        renderCurrentFrame(nextFrame);

        if (nextFrame !== currentFrame) {
          currentFrameRef.current = nextFrame;
          const progress = frameCount > 1 ? nextFrame / (frameCount - 1) : 0;
          if (overlayContent) {
            setCurrentFrame(nextFrame);
            setScrollProgress(progress);
          }
          onFrameChange?.(nextFrame, progress);
        }

        if (nextFrame !== targetFrameRef.current) {
          rafIdRef.current = requestAnimationFrame(renderNextFrame);
        } else {
          rafIdRef.current = null;
        }
      };

      rafIdRef.current = requestAnimationFrame(renderNextFrame);
    },
    [frameCount, onFrameChange, overlayContent, renderCurrentFrame]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      if (canvasRef.current) {
        const canvas = canvasRef.current as HTMLCanvasElement & { __lastWidth?: number; __lastHeight?: number };
        canvas.__lastWidth = 0;
        canvas.__lastHeight = 0;
      }
      requestFrameRender(currentFrameRef.current, false);
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [requestFrameRender]);

  useEffect(() => {
    imagesRef.current = images;
    requestFrameRender(currentFrameRef.current, false);
  }, [images, requestFrameRender]);

  useEffect(() => {
    if (!containerRef.current || frameCount <= 0) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          requestFrameRender(Math.round(self.progress * (frameCount - 1)));
        },
      });
    }, containerRef);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
    };
  }, [frameCount, requestFrameRender]);

  return (
    <div
      id={id}
      ref={containerRef}
      className={`scroll-sequence-container ${className}`}
      style={{ height: `${scrollDistanceVh}vh` }}
    >
      {/* Pinned Viewport Container */}
      <div className="scroll-sequence-sticky">
        {/* HTML5 Canvas Element */}
        <canvas
          ref={canvasRef}
          className="scroll-sequence-canvas"
          aria-label="Interactive 360 degree vehicle scroll sequence"
        />

        {/* Loading Overlay */}
        <div className={`scroll-sequence-loader ${isLoaded ? 'loaded' : ''}`}>
          <div className="scroll-sequence-loader-content">
            <span className="scroll-sequence-badge">FORD PERFORMANCE</span>
            <h3 className="scroll-sequence-loader-title">{loadingTitle}</h3>
            
            <div className="scroll-sequence-progress-bar-track">
              <div
                className="scroll-sequence-progress-bar-fill"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
            
            <div className="scroll-sequence-progress-text">
              PRELOADING EXPERIENCE: {loadProgress}%
            </div>
          </div>
        </div>

        {/* Optional Custom Overlay Content */}
        {overlayContent && (
          <div className="scroll-sequence-hud">
            {overlayContent(currentFrame, scrollProgress)}
          </div>
        )}
      </div>
    </div>
  );
};

export default ScrollSequence;
