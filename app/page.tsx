// pages/index.js
"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Head from "next/head";
import { motion, AnimatePresence } from "framer-motion";
import VideoPlayer from "../components/VideoPlayer";

// Using publicly available video URLs that should work
const videoSlides = [
  {
    id: 1,
    title: "Mountain Adventures",
    description:
      "Explore the breathtaking beauty of mountain ranges across the world.",
    // Try different video sources
    videoUrl:
      "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", // Direct Vimeo URL
    // Alternative: videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    // Alternative: videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    color: "from-blue-500 to-purple-600",
    fallbackImage:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200",
  },
  {
    id: 2,
    title: "Ocean Depths",
    description: "Dive into the mysterious world beneath the waves.",
    videoUrl: "https://vimeo.com/641016886",
    color: "from-teal-500 to-blue-700",
    fallbackImage:
      "https://images.unsplash.com/photo-1471922694854-ff1b63b20054?w=1200",
  },
  {
    id: 3,
    title: "Forest Exploration",
    description:
      "Journey through lush green forests and witness nature's diversity.",
    videoUrl: "https://vimeo.com/641016710",
    color: "from-green-500 to-emerald-700",
    fallbackImage:
      "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200",
  },
  {
    id: 4,
    title: "Urban Landscapes",
    description: "Experience the dynamic energy of modern cities.",
    videoUrl: "https://vimeo.com/641016510",
    color: "from-orange-500 to-red-600",
    fallbackImage:
      "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1200",
  },
];

// Alternative working video URLs you can try:
const alternativeVideos = [
  "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
];

export default function VideoSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const timerRef = useRef(null);

  // Auto-advance slides
  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    if (isPlaying && videoReady) {
      timerRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % videoSlides.length);
        setVideoReady(false);
        setVideoError(false);
      }, 10000); // 10 seconds per slide
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPlaying, videoReady]);

  const handleVideoReady = useCallback(() => {
    console.log("Main component: Video ready");
    setVideoReady(true);
    setVideoError(false);
  }, []);

  const handleVideoError = useCallback((error) => {
    console.error("Main component: Video error", error);
    setVideoReady(false);
    setVideoError(true);
  }, []);

  const changeSlide = useCallback((newIndex) => {
    setCurrentSlide(newIndex);
    setVideoReady(false);
    setVideoError(false);
    setIsPlaying(true);
  }, []);

  const nextSlide = useCallback(() => {
    changeSlide((currentSlide + 1) % videoSlides.length);
  }, [currentSlide, changeSlide]);

  const prevSlide = useCallback(() => {
    changeSlide((currentSlide - 1 + videoSlides.length) % videoSlides.length);
  }, [currentSlide, changeSlide]);

  const goToSlide = useCallback(
    (index) => {
      if (index !== currentSlide) {
        changeSlide(index);
      }
    },
    [currentSlide, changeSlide]
  );

  const togglePlayPause = useCallback(() => {
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    setIsMuted(!isMuted);
  }, [isMuted]);

  return (
    <div className="min-h-screen bg-gray-900 text-white overflow-hidden">
      <Head>
        <title>Video Slider App</title>
        <meta
          name="description"
          content="Beautiful video slider with animations"
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="relative h-screen w-full">
        {/* Background with fallback image always loaded */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${videoSlides[currentSlide].fallbackImage})`,
          }}
        >
          <div className="absolute inset-0 bg-black opacity-50"></div>
        </div>

        {/* Video Layer */}
        <div className="absolute inset-0 z-10 w-full h-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={`video-${currentSlide}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: videoError ? 0 : 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className="relative w-full h-full"
            >
              <VideoPlayer
                url={videoSlides[currentSlide].videoUrl}
                playing={isPlaying}
                muted={isMuted}
                onReady={handleVideoReady}
                onError={handleVideoError}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Overlay gradient */}
        <div
          className={`absolute inset-0 bg-gradient-to-b ${videoSlides[currentSlide].color} opacity-60 mix-blend-overlay z-20`}
        ></div>

        {/* Content */}
        <div className="relative z-30 flex flex-col justify-between h-full max-w-7xl mx-auto px-4 py-12">
          {/* Debug Info (remove in production) */}
          <div className="absolute top-4 right-4 bg-black/50 p-2 rounded text-xs">
            <div>
              Slide: {currentSlide + 1}/{videoSlides.length}
            </div>
            <div>Ready: {videoReady ? "✅" : "⏳"}</div>
            <div>Error: {videoError ? "❌" : "✅"}</div>
            <div>Playing: {isPlaying ? "▶️" : "⏸️"}</div>
          </div>

          {/* Text Content */}
          <div className="flex-1 flex items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={`content-${currentSlide}`}
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -50, opacity: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="max-w-2xl"
              >
                <h1 className="text-5xl md:text-7xl font-bold mb-6">
                  {videoSlides[currentSlide].title}
                </h1>
                <p className="text-xl md:text-2xl mb-8 opacity-90">
                  {videoSlides[currentSlide].description}
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white text-gray-900 font-semibold py-3 px-8 rounded-full text-lg"
                >
                  Explore More
                </motion.button>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <div className="flex flex-col md:flex-row justify-between items-center">
            {/* Slide Indicators */}
            <div className="flex space-x-3 mb-6 md:mb-0">
              {videoSlides.map((slide, index) => (
                <button
                  key={slide.id}
                  onClick={() => goToSlide(index)}
                  className={`h-3 rounded-full transition-all duration-500 cursor-pointer hover:bg-white ${
                    index === currentSlide ? "w-10 bg-white" : "w-3 bg-white/50"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>

            {/* Navigation Controls */}
            <div className="flex space-x-4">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={prevSlide}
                className="p-3 rounded-full bg-black/30 backdrop-blur-sm border border-white/20"
                aria-label="Previous slide"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={togglePlayPause}
                className="p-3 rounded-full bg-black/30 backdrop-blur-sm border border-white/20"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 9v6m4-6v6"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                    />
                  </svg>
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleMute}
                className="p-3 rounded-full bg-black/30 backdrop-blur-sm border border-white/20"
                aria-label={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? (
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                      clipRule="evenodd"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                    />
                  </svg>
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={nextSlide}
                className="p-3 rounded-full bg-black/30 backdrop-blur-sm border border-white/20"
                aria-label="Next slide"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </motion.button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
