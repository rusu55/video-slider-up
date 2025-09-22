// components/VideoPlayer.js
import { useEffect, useState, useCallback } from "react";

const VideoPlayer = ({ url, playing, muted, onReady, onError }) => {
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Handle client-side mounting
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    // Reset states when URL changes
    setIsLoading(true);
    setHasError(false);
  }, [url]);

  const handleVideoReady = useCallback(() => {
    console.log("Video is ready:", url);
    setIsLoading(false);
    setHasError(false);
    if (onReady) onReady();
  }, [url, onReady]);

  const handleVideoError = useCallback(
    (error) => {
      console.error("Video error:", error);
      setIsLoading(false);
      setHasError(true);
      if (onError) onError(error);
    },
    [onError]
  );

  const handleVideoPlay = useCallback(() => {
    console.log("Video started playing");
    setIsLoading(false);
  }, []);

  // Don't render anything on server-side
  if (!mounted) {
    return (
      <div className="absolute inset-0 bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  // For Vimeo videos, we need to use iframe
  const isVimeo = url.includes("vimeo.com");
  const isYouTube = url.includes("youtube.com") || url.includes("youtu.be");

  // Extract Vimeo video ID
  const getVimeoId = (url) => {
    const match = url.match(/vimeo\.com\/(\d+)/);
    return match ? match[1] : null;
  };

  // Extract YouTube video ID
  const getYouTubeId = (url) => {
    const match = url.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/
    );
    return match ? match[1] : null;
  };

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-black">
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-30">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mb-4"></div>
            <p className="text-white text-sm">Loading video...</p>
          </div>
        </div>
      )}

      {/* Error overlay */}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-30">
          <div className="text-center">
            <div className="text-4xl mb-2">⚠️</div>
            <p className="text-white">Video failed to load</p>
            <p className="text-white text-sm mt-2 opacity-75">{url}</p>
          </div>
        </div>
      )}

      {/* Video Player based on URL type */}
      {mounted && !hasError && (
        <>
          {isVimeo && (
            <iframe
              src={`https://player.vimeo.com/video/${getVimeoId(
                url
              )}?autoplay=${playing ? 1 : 0}&loop=1&muted=${
                muted ? 1 : 0
              }&background=1&controls=0&quality=1080p`}
              className="absolute inset-0 w-full h-full"
              frameBorder="0"
              allow="autoplay; fullscreen; picture-in-picture"
              onLoad={handleVideoReady}
              onError={handleVideoError}
              style={{ border: "none" }}
            />
          )}

          {isYouTube && (
            <iframe
              src={`https://www.youtube.com/embed/${getYouTubeId(
                url
              )}?autoplay=${playing ? 1 : 0}&mute=${
                muted ? 1 : 0
              }&loop=1&playlist=${getYouTubeId(
                url
              )}&controls=0&modestbranding=1&rel=0&showinfo=0`}
              className="absolute inset-0 w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              onLoad={handleVideoReady}
              onError={handleVideoError}
              style={{ border: "none" }}
            />
          )}

          {!isVimeo && !isYouTube && (
            <video
              src={url}
              autoPlay={playing}
              muted={muted}
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
              onLoadedData={handleVideoReady}
              onError={handleVideoError}
              onPlay={handleVideoPlay}
              style={{ objectFit: "cover" }}
            >
              Your browser does not support the video tag.
            </video>
          )}
        </>
      )}
    </div>
  );
};

export default VideoPlayer;
