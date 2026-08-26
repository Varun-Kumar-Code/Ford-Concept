import { useState, useEffect, useRef } from 'react';
import { preloadSequenceImages } from './sequenceLoader';

export interface UseImageSequenceOptions {
  frameCount: number;
  framePath: string;
  imageExtension?: string;
  digits?: number;
}

export interface UseImageSequenceResult {
  images: (HTMLImageElement | null)[];
  progress: number;
  isLoaded: boolean;
  isFirstFrameLoaded: boolean;
  loadError: string | null;
}

/**
 * Custom hook to manage preloading and state of an image frame sequence.
 * Supports progressive rendering by streaming loaded frames to state.
 */
export function useImageSequence({
  frameCount,
  framePath,
  imageExtension = 'jpg',
  digits = 4,
}: UseImageSequenceOptions): UseImageSequenceResult {
  const [images, setImages] = useState<(HTMLImageElement | null)[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [isFirstFrameLoaded, setIsFirstFrameLoaded] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loaderRef = useRef<{ cancel: () => void } | null>(null);

  useEffect(() => {
    // Reset state on options change
    setImages(new Array(frameCount).fill(null));
    setProgress(0);
    setIsLoaded(false);
    setIsFirstFrameLoaded(false);
    setLoadError(null);

    const { promise, cancel } = preloadSequenceImages({
      frameCount,
      framePath,
      imageExtension,
      digits,
      onProgress: (prog, loaded, total, currentImages) => {
        setProgress(prog);
        setImages(currentImages);
        if (loaded >= 1) {
          setIsFirstFrameLoaded(true);
        }
      },
    });

    loaderRef.current = { cancel };

    promise
      .then((loadedImages) => {
        setImages(loadedImages);
        setIsLoaded(true);
        setProgress(100);
      })
      .catch((err) => {
        console.error('[useImageSequence] Failed loading frames:', err);
        setLoadError(err?.message || 'Failed to preload sequence frames');
      });

    return () => {
      if (loaderRef.current) {
        loaderRef.current.cancel();
      }
    };
  }, [frameCount, framePath, imageExtension, digits]);

  return {
    images,
    progress,
    isLoaded,
    isFirstFrameLoaded,
    loadError,
  };
}
