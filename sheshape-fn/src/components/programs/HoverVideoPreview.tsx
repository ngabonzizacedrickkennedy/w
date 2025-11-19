"use client";

import { useRef, useState } from "react";
import { Video } from "lucide-react";
import { cn } from "@/lib/utils";

interface HoverVideoPreviewProps {
  videoUrl: string;
  className?: string;
  children?: React.ReactNode;
}

export function HoverVideoPreview({
  videoUrl,
  className,
  children,
}: HoverVideoPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const isValidVideoUrl = (url: string): boolean => {
    if (!url || url.trim() === "") return false;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleMouseEnter = async () => {
    setIsHovered(true);
    if (videoRef.current && !hasError && !isPlaying) {
      try {
        await videoRef.current.play();
        setIsPlaying(true);
      } catch (error) {
        // Silently handle - no console error
        setIsPlaying(false);
      }
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current && isPlaying) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  const handleError = () => {
    setHasError(true);
    setIsPlaying(false);
  };

  if (!isValidVideoUrl(videoUrl) || hasError) {
    return (
      <div className={cn("relative overflow-hidden bg-neutral-900 flex items-center justify-center", className)}>
        <Video className="h-12 w-12 text-neutral-600" />
        {children}
      </div>
    );
  }

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        loop
        muted
        playsInline
        className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
        preload="metadata"
        onError={handleError}
        onLoadedMetadata={() => setHasError(false)}
      />
      {children}
    </div>
  );
}