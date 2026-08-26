export interface RenderFrameOptions {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  image: HTMLImageElement | null;
  fallbackImages?: (HTMLImageElement | null)[];
  requestedFrameIndex?: number;
  objectFit?: 'cover' | 'contain';
}

/**
 * Draws an image frame onto an HTML5 Canvas with responsive aspect-ratio scaling
 * and Retina/HDPI display pixel ratio optimization.
 */
export function drawCanvasFrame({
  canvas,
  context,
  image,
  fallbackImages = [],
  requestedFrameIndex = 0,
  objectFit = 'cover',
}: RenderFrameOptions): boolean {
  if (!canvas || !context) return false;

  // 1. Resolve active frame image or nearest available loaded frame (prevents flickering)
  let activeImage = image;

  if (!activeImage || !activeImage.complete || activeImage.naturalWidth === 0) {
    // Search nearest preloaded frame backward then forward
    if (fallbackImages.length > 0) {
      for (let offset = 1; offset < fallbackImages.length; offset++) {
        const prevIdx = requestedFrameIndex - offset;
        const nextIdx = requestedFrameIndex + offset;
        if (prevIdx >= 0 && fallbackImages[prevIdx]?.complete && fallbackImages[prevIdx]?.naturalWidth! > 0) {
          activeImage = fallbackImages[prevIdx];
          break;
        }
        if (nextIdx < fallbackImages.length && fallbackImages[nextIdx]?.complete && fallbackImages[nextIdx]?.naturalWidth! > 0) {
          activeImage = fallbackImages[nextIdx];
          break;
        }
      }
    }
  }

  if (!activeImage || !activeImage.complete || activeImage.naturalWidth === 0) {
    return false;
  }

  const containerWidth = canvas.clientWidth || window.innerWidth;
  const containerHeight = canvas.clientHeight || window.innerHeight;

  // Render optimization: Skip if this exact frame is already drawn at these dimensions
  const cAsAny = canvas as any;
  if (
    cAsAny.__lastDrawnImage === activeImage &&
    cAsAny.__lastWidth === containerWidth &&
    cAsAny.__lastHeight === containerHeight
  ) {
    return true; // Already drawn, skip expensive paint
  }

  cAsAny.__lastDrawnImage = activeImage;
  cAsAny.__lastWidth = containerWidth;
  cAsAny.__lastHeight = containerHeight;

  // 2. Adjust Canvas Dimensions for Crisp HDPI / Retina Displays
  const dpr = Math.min(window.devicePixelRatio || 1, 2); // Cap at 2 for performance

  const targetCanvasWidth = Math.floor(containerWidth * dpr);
  const targetCanvasHeight = Math.floor(containerHeight * dpr);

  if (canvas.width !== targetCanvasWidth || canvas.height !== targetCanvasHeight) {
    canvas.width = targetCanvasWidth;
    canvas.height = targetCanvasHeight;
  }

  // Reset transform & setup scale matrix for DPR
  context.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Enable high-quality image smoothing
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';

  // 3. Compute Aspect Ratio Scaling (Cover / Contain)
  const imgWidth = activeImage.naturalWidth;
  const imgHeight = activeImage.naturalHeight;
  const imgAspect = imgWidth / imgHeight;
  const canvasAspect = containerWidth / containerHeight;

  let renderWidth: number;
  let renderHeight: number;
  let offsetX: number;
  let offsetY: number;

  if (objectFit === 'cover') {
    if (canvasAspect > imgAspect) {
      renderWidth = containerWidth;
      renderHeight = containerWidth / imgAspect;
    } else {
      renderHeight = containerHeight;
      renderWidth = containerHeight * imgAspect;
    }
  } else {
    // Contain
    if (canvasAspect > imgAspect) {
      renderHeight = containerHeight;
      renderWidth = containerHeight * imgAspect;
    } else {
      renderWidth = containerWidth;
      renderHeight = containerWidth / imgAspect;
    }
  }

  // Center alignment
  offsetX = (containerWidth - renderWidth) / 2;
  offsetY = (containerHeight - renderHeight) / 2;

  // Clear previous frame cleanly
  context.clearRect(0, 0, containerWidth, containerHeight);

  // Draw current frame image
  context.drawImage(activeImage, offsetX, offsetY, renderWidth, renderHeight);

  return true;
}
