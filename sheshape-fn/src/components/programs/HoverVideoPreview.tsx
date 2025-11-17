// src/components/programs/HoverVideoPreview.tsx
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

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.play().catch((error) => {
        console.error("Video play failed:", error);
      });
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0; // Reset to start
    }
  };

  // If no video URL, show fallback
  if (!videoUrl || videoUrl.trim() === "") {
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
        preload="metadata" // Loads first frame
      />
      {children}
    </div>
  );
}