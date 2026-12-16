export const getNextSequenceFrame = (currentFrame: number, targetFrame: number): number => {
  if (currentFrame === targetFrame) return currentFrame;
  return currentFrame + Math.sign(targetFrame - currentFrame);
};
