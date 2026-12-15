import React, { useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

type InlineVideoProps = {
  label: string;
  src: string;
};

const InlineVideo: React.FC<InlineVideoProps> = ({ label, src }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackError, setPlaybackError] = useState(false);

  const togglePlayback = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      setPlaybackError(false);
      try {
        await video.play();
      } catch (error) {
        console.error(`Unable to play the ${label} video.`, error);
        setPlaybackError(true);
      }
    } else {
      video.pause();
    }
  };

  return (
    <section aria-label={`${label} video`} className="mx-auto max-w-7xl px-6 pt-8 pb-16 md:px-12 md:pt-12">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-slate-950 shadow-xl">
        <video
          ref={videoRef}
          src={src}
          aria-label={`${label} video`}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onPlay={() => {
            setIsPlaying(true);
            setPlaybackError(false);
          }}
          onPause={() => setIsPlaying(false)}
          onError={(event) => {
            console.error(`Unable to load the ${label} video.`, event.currentTarget.error);
            setPlaybackError(true);
          }}
          className="absolute inset-0 z-0 h-full w-full object-cover"
        />
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? `Pause ${label.toLowerCase()} video` : `Play ${label.toLowerCase()} video`}
          title={isPlaying ? 'Pause video' : 'Play video'}
          className="absolute bottom-4 right-4 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-slate-950 shadow-lg transition hover:scale-105 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
        >
          {isPlaying ? <Pause className="h-5 w-5" fill="currentColor" /> : <Play className="ml-0.5 h-5 w-5" fill="currentColor" />}
        </button>
        {playbackError && (
          <p role="status" className="absolute bottom-4 left-4 z-20 rounded bg-slate-950/80 px-3 py-2 text-sm text-white">
            Video couldn&apos;t be loaded. Please try again.
          </p>
        )}
      </div>
    </section>
  );
};

export default InlineVideo;
