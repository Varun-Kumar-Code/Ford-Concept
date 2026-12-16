/**
 * Helper utility to construct a zero-padded frame URL.
 */
export function constructFrameUrl(
  basePath: string,
  index: number,
  extension: string = 'jpg',
  digits: number = 4
): string {
  const cleanExt = extension.startsWith('.') ? extension.slice(1) : extension;
  const paddedIndex = String(index).padStart(digits, '0');
  return `${basePath}${paddedIndex}.${cleanExt}`;
}

export interface SequenceLoaderOptions {
  frameCount: number;
  framePath: string;
  imageExtension?: string;
  digits?: number;
  onProgress?: (progress: number, loadedCount: number, totalCount: number, currentImages: (HTMLImageElement | null)[]) => void;
  concurrency?: number;
}

/**
 * Efficiently preloads an array of image frames with:
 * - Off-main-thread decoding (img.decode)
 * - Progressive loading updates
 * - Batched concurrent preloading
 */
export function preloadSequenceImages({
  frameCount,
  framePath,
  imageExtension = 'jpg',
  digits = 4,
  onProgress,
  concurrency = 6, // Lower concurrency for mobile stability
}: SequenceLoaderOptions): {
  promise: Promise<(HTMLImageElement | null)[]>;
  cancel: () => void;
} {
  const images: (HTMLImageElement | null)[] = new Array(frameCount).fill(null);
  let loadedCount = 0;
  let isCancelled = false;
  let lastReportedProgress = -1;

  const updateProgress = () => {
    if (isCancelled) return;
    loadedCount++;
    const progress = Math.min(100, Math.round((loadedCount / frameCount) * 100));
    if (onProgress && (progress === 100 || progress - lastReportedProgress >= 5)) {
      lastReportedProgress = progress;
      onProgress(progress, loadedCount, frameCount, images);
    }
  };

  const loadImage = (url: string, index: number): Promise<HTMLImageElement | null> => {
    return new Promise((resolve) => {
      if (isCancelled) {
        resolve(null);
        return;
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = url;

      // Decode image off the main thread before resolving
      img.decode()
        .then(() => {
          if (!isCancelled) {
            images[index] = img;
            updateProgress();
          }
          resolve(img);
        })
        .catch((err) => {
          console.warn(`[ScrollSequence] Failed to decode frame at: ${url}`, err);
          if (!isCancelled) {
            images[index] = img; // Still assign to prevent missing frame errors, let canvas handle bad image
            updateProgress();
          }
          resolve(img);
        });
    });
  };

  const cancel = () => {
    isCancelled = true;
    // Attempt to release memory for pending images
    for (let i = 0; i < images.length; i++) {
      if (images[i]) {
        images[i]!.src = '';
        images[i] = null;
      }
    }
  };

  const promise = new Promise<(HTMLImageElement | null)[]>(async (resolve) => {
    if (frameCount <= 0) {
      resolve([]);
      return;
    }

    // 1. Priority Load First Frame
    const firstFrameUrl = constructFrameUrl(framePath, 1, imageExtension, digits);
    await loadImage(firstFrameUrl, 0);

    if (isCancelled) return;

    if (frameCount === 1) {
      resolve(images);
      return;
    }

    // 2. Load skeletal frames for fast scrubbing (every 5th frame)
    const skeletalIndices: number[] = [];
    const remainingIndices: number[] = [];
    
    for (let i = 1; i < frameCount; i++) {
      if (i % 5 === 0) {
        skeletalIndices.push(i);
      } else {
        remainingIndices.push(i);
      }
    }

    const loadBatch = async (indices: number[]): Promise<void> => {
      const pool: Promise<any>[] = [];
      for (const idx of indices) {
        if (isCancelled) break;
        const url = constructFrameUrl(framePath, idx + 1, imageExtension, digits);
        
        const p = loadImage(url, idx).then(() => {
          const poolIdx = pool.indexOf(p);
          if (poolIdx > -1) pool.splice(poolIdx, 1);
        });

        pool.push(p);

        if (pool.length >= concurrency) {
          await Promise.race(pool);
        }
      }
      await Promise.all(pool);
    };

    // Load skeletal structure first
    await loadBatch(skeletalIndices);
    if (isCancelled) return;
    
    // Then backfill remaining frames
    await loadBatch(remainingIndices);
    
    resolve(images);
  });

  return { promise, cancel };
}
