import React, { useRef, useEffect, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useImageSequence } from './useImageSequence';
import { drawCanvasFrame } from './canvasRenderer';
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
   * Schedule frame render on RAF
   */
  const requestFrameRender = useCallback(
    (frameIdx: number) => {
      currentFrameRef.current = frameIdx;
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
      rafIdRef.current = requestAnimationFrame(() => {
        renderCurrentFrame(frameIdx);
        rafIdRef.current = null;
      });
    },
    [renderCurrentFrame]
  );

  useEffect(() => {
    let observer: ResizeObserver | null = null;
    
    if (containerRef.current) {
      observer = new ResizeObserver(() => {
        // Force a redraw with the new canvas dimensions
        // Passing true or just relying on requestFrameRender caching
        // Actually, canvas width/height are derived from canvas.clientWidth in canvasRenderer
        // So we can just call requestFrameRender which will evaluate and draw if needed.
        // Wait, if canvas dimensions change, we must force a draw. We'll clear the last cached dimensions.
        if (canvasRef.current) {
          (canvasRef.current as any).__lastWidth = 0;
        }
        requestFrameRender(currentFrameRef.current);
      });
      observer.observe(containerRef.current);
    }

    if (images.length > 0) {
      requestFrameRender(currentFrameRef.current);
    }

    return () => {
      if (observer) {
        observer.disconnect();
      }
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [images, requestFrameRender]);

  /**
   * Scrub a continuous frame value so quick scroll input still plays through
   * the intermediate frames, in either scroll direction.
   */
  useEffect(() => {
    if (!containerRef.current || frameCount <= 0) return;

    const frameState = { value: currentFrameRef.current };
    const ctx = gsap.context(() => {
      gsap.to(frameState, {
        value: frameCount - 1,
        ease: 'none',
        onUpdate: () => {
          const currentProg = frameCount > 1 ? frameState.value / (frameCount - 1) : 0;
          const clampedFrame = Math.min(frameCount - 1, Math.max(0, Math.round(frameState.value)));
          if (clampedFrame !== currentFrameRef.current) {
            if (overlayContent) {
              setCurrentFrame(clampedFrame);
              setScrollProgress(currentProg);
            }
            requestFrameRender(clampedFrame);
            onFrameChange?.(clampedFrame, currentProg);
          }
        },
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.35,
        },
      });
    }, containerRef);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
    };
  }, [frameCount, requestFrameRender, onFrameChange, overlayContent]);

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
