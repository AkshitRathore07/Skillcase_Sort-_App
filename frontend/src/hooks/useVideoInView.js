import { useEffect, useRef, useState } from "react";

/**
 * Hook that detects when a video element is in the viewport
 * and controls autoplay accordingly.
 */
export function useVideoInView(threshold = 0.75) {
  const videoRef = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [threshold]);

  return { videoRef, isInView };
}
