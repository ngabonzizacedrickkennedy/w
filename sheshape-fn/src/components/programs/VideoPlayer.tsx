'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  SkipBack, 
  SkipForward,
  Settings,
  CheckCircle2,
  X,
  Clock,
  Gauge,
  Video as VideoIcon,
  Subtitles as SubtitlesIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

interface VideoPlayerProps {
  videoUrl: string;
  title: string;
  onComplete?: () => void;
  onNextSession?: () => void;
  hasNextSession?: boolean;
  autoplay?: boolean;
  className?: string;
  subtitles?: Array<{
    label: string;
    src: string;
    srcLang: string;
  }>;
  // NEW: Callback to mark session as completed in backend
  onMarkCompleted?: () => Promise<void>;
}

export function VideoPlayer({
  videoUrl,
  title,
  onComplete,
  onNextSession,
  hasNextSession = false,
  autoplay = false,
  className,
  subtitles = [],
  onMarkCompleted, // NEW
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(autoplay);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSpeedSettings, setShowSpeedSettings] = useState(false);
  const [hasMarkedCompleted, setHasMarkedCompleted] = useState(false); // NEW: Track if already marked
  
  // Settings menu states
  const [showSettings, setShowSettings] = useState(false);
  const [activeSettingsMenu, setActiveSettingsMenu] = useState<string | null>(null);
  const [sleepTimer, setSleepTimer] = useState<number | null>(null);
  const [selectedQuality, setSelectedQuality] = useState('auto');
  const [selectedSubtitle, setSelectedSubtitle] = useState<string>('off');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const sleepTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Settings options
  const playbackSpeeds = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
  const sleepTimerOptions = [
    { label: 'Off', value: null },
    { label: '5 minutes', value: 5 },
    { label: '10 minutes', value: 10 },
    { label: '15 minutes', value: 15 },
    { label: '30 minutes', value: 30 },
    { label: '60 minutes', value: 60 }
  ];
  const qualityOptions = ['auto', '1080p', '720p', '480p', '360p'];

  // Reset video state when videoUrl changes
  useEffect(() => {
    setIsCompleted(false);
    setProgress(0);
    setCurrentTime(0);
    setIsPlaying(autoplay);
    setHasMarkedCompleted(false); // NEW: Reset completion tracking
    
    if (videoRef.current) {
      videoRef.current.load();
      if (autoplay) {
        videoRef.current.play().catch(console.error);
      }
    }
  }, [videoUrl, autoplay]);

  // Sleep timer effect
  useEffect(() => {
    if (sleepTimer) {
      sleepTimerRef.current = setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.pause();
          setIsPlaying(false);
          setSleepTimer(null);
        }
      }, sleepTimer * 60 * 1000);

      return () => {
        if (sleepTimerRef.current) {
          clearTimeout(sleepTimerRef.current);
        }
      };
    }
  }, [sleepTimer]);

  // Format time in MM:SS format
  const formatTime = (timeInSeconds: number): string => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Toggle play/pause
  const togglePlay = useCallback(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  }, [isPlaying]);

  // Toggle mute
  const toggleMute = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  }, [isMuted]);

  // Handle volume change
  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    }
  };

  // Handle progress change (seeking)
  const handleProgressChange = (value: number[]) => {
    const newProgress = value[0];
    if (videoRef.current && duration) {
      const newTime = (newProgress / 100) * duration;
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
      setProgress(newProgress);
    }
  };

  // Skip backward 10 seconds
  const skipBackward = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
    }
  }, []);

  // Skip forward 10 seconds
  const skipForward = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(
        duration,
        videoRef.current.currentTime + 10
      );
    }
  }, [duration]);

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (!playerRef.current) return;

    if (!document.fullscreenElement) {
      playerRef.current.requestFullscreen?.()
        .then(() => {
          setIsFullscreen(true);
        })
        .catch((err) => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
    } else {
      document.exitFullscreen?.()
        .then(() => {
          setIsFullscreen(false);
        })
        .catch((err) => {
          console.error(`Error attempting to exit fullscreen: ${err.message}`);
        });
    }
  };

  // Change playback speed
  const changePlaybackSpeed = (speed: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
      setPlaybackSpeed(speed);
      setShowSpeedSettings(false);
      setActiveSettingsMenu(null);
    }
  };

  // Auto-hide controls after inactivity
  const showControlsTemporarily = () => {
    setShowControls(true);
    
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying && !isCompleted) {
        setShowControls(false);
      }
    }, 3000);
  };

  // Handle watch again
  const handleWatchAgain = () => {
    setIsCompleted(false);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      setIsPlaying(true);
      setProgress(0);
      setCurrentTime(0);
    }
  };

  // Handle next session
  const handleNextSession = () => {
    if (onNextSession) {
      onNextSession();
    }
  };

  // NEW: Handle time update with backend completion marking
  const handleTimeUpdate = async () => {
    if (videoRef.current) {
      const newTime = videoRef.current.currentTime;
      const newProgress = (newTime / duration) * 100;
      setCurrentTime(newTime);
      setProgress(newProgress);
      
      // Check if video is completed (within 1 second of the end)
      if (newTime >= duration - 1 && !isCompleted && duration > 0 && !hasMarkedCompleted) {
        setIsCompleted(true);
        setIsPlaying(false);
        setHasMarkedCompleted(true);
        
        // NEW: Mark as completed in backend
        if (onMarkCompleted) {
          try {
            await onMarkCompleted();
            console.log('Session marked as completed in backend');
          } catch (error) {
            console.error('Failed to mark session as completed:', error);
          }
        }
        
        // Call the original onComplete callback
        if (onComplete) {
          onComplete();
        }
      }
    }
  };

  // Handle metadata loaded
  const handleMetadataLoaded = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      if (autoplay) {
        videoRef.current.play()
          .catch((error) => {
            console.error('Autoplay failed:', error);
            setIsPlaying(false);
          });
      }
    }
  };

  // Handle waiting/buffering
  const handleWaiting = () => {
    setIsBuffering(true);
  };

  // Handle playing after buffering
  const handlePlaying = () => {
    setIsBuffering(false);
  };

  // Handle subtitle change
  const handleSubtitleChange = (trackIndex: string) => {
    setSelectedSubtitle(trackIndex);
    const video = videoRef.current;
    if (video) {
      const tracks = video.textTracks;
      for (let i = 0; i < tracks.length; i++) {
        tracks[i].mode = trackIndex === i.toString() ? 'showing' : 'hidden';
      }
    }
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!playerRef.current?.contains(document.activeElement) && !isFullscreen) return;

      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          break;
        case 'arrowleft':
          e.preventDefault();
          skipBackward();
          break;
        case 'arrowright':
          e.preventDefault();
          skipForward();
          break;
        case 'arrowup':
          e.preventDefault();
          handleVolumeChange([Math.min(1, volume + 0.1)]);
          break;
        case 'arrowdown':
          e.preventDefault();
          handleVolumeChange([Math.max(0, volume - 0.1)]);
          break;
        case '0':
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8':
        case '9':
          e.preventDefault();
          if (videoRef.current && duration) {
            const percent = parseInt(e.key) / 10;
            videoRef.current.currentTime = duration * percent;
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, isPlaying, volume, duration, togglePlay, toggleMute, skipBackward, skipForward]);

  return (
    <div
      ref={playerRef}
      className={cn("relative w-full aspect-video bg-black overflow-hidden group", className)}
      onMouseMove={showControlsTemporarily}
      onMouseLeave={() => {
        if (isPlaying && !isCompleted) {
          setShowControls(false);
        }
      }}
    >
      {/* Video element */}
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        src={videoUrl}
        onClick={togglePlay}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleMetadataLoaded}
        onWaiting={handleWaiting}
        onPlaying={handlePlaying}
        onEnded={async () => {
          setIsCompleted(true);
          setIsPlaying(false);
          
          // NEW: Mark as completed when video ends
          if (onMarkCompleted && !hasMarkedCompleted) {
            try {
              await onMarkCompleted();
              setHasMarkedCompleted(true);
            } catch (error) {
              console.error('Failed to mark session as completed:', error);
            }
          }
          
          if (onComplete) {
            onComplete();
          }
        }}
        playsInline
      >
        {subtitles.map((subtitle, index) => (
          <track
            key={index}
            kind="subtitles"
            src={subtitle.src}
            srcLang={subtitle.srcLang}
            label={subtitle.label}
            default={index === 0}
          />
        ))}
      </video>
      
      {/* Video title */}
      <div 
        className={cn(
          "absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent p-4 text-white transition-opacity duration-300",
          showControls ? "opacity-100" : "opacity-0"
        )}
      >
        <h3 className="font-medium text-lg">{title}</h3>
      </div>
      
      {/* Completed overlay */}
      {isCompleted && (
        <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center text-white z-50">
          <CheckCircle2 className="h-16 w-16 text-green-400 mb-4 animate-pulse" />
          <h3 className="text-2xl font-bold mb-2">Workout Completed!</h3>
          <p className="text-white/80 mb-6">Great job on finishing this session</p>
          <div className="flex space-x-4">
            <Button 
              onClick={handleWatchAgain}
              variant="outline" 
              className="bg-white/10 text-white border-white hover:bg-white hover:text-black"
            >
              Watch Again
            </Button>
            {hasNextSession && (
              <Button 
                onClick={handleNextSession}
                className="bg-primary hover:bg-primary/90"
              >
                Next Session
              </Button>
            )}
          </div>
        </div>
      )}
      
      {/* Buffering indicator */}
      {isBuffering && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
          <div className="h-12 w-12 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
        </div>
      )}
      
      {/* Play/Pause button (big center button) */}
      {!isCompleted && !isPlaying && (
        <button
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-20 w-20 rounded-full bg-primary/90 flex items-center justify-center text-white hover:bg-primary transition-colors"
          onClick={togglePlay}
        >
          <Play className="h-10 w-10" />
        </button>
      )}
      
      {/* Controls bar */}
      <div 
        className={cn(
          "absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent px-4 py-6 transition-opacity duration-300 flex flex-col",
          showControls || !isPlaying ? "opacity-100" : "opacity-0"
        )}
      >
        {/* Progress bar */}
        <div className="mb-4">
          <Slider
            value={[progress]}
            onValueChange={handleProgressChange}
            max={100}
            step={0.1}
            className="w-full cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          {/* Left controls */}
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="ghost"
              className="text-white hover:bg-white/20 h-9 w-9"
              onClick={togglePlay}
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5 ml-0.5" />
              )}
            </Button>

            <Button
              size="icon"
              variant="ghost"
              className="text-white hover:bg-white/20 h-9 w-9"
              onClick={skipBackward}
            >
              <SkipBack className="h-5 w-5" />
            </Button>

            <Button
              size="icon"
              variant="ghost"
              className="text-white hover:bg-white/20 h-9 w-9"
              onClick={skipForward}
            >
              <SkipForward className="h-5 w-5" />
            </Button>

            <div className="flex items-center gap-2 ml-2">
              <Button
                size="icon"
                variant="ghost"
                className="text-white hover:bg-white/20 h-9 w-9"
                onClick={toggleMute}
                onMouseEnter={() => setShowVolumeSlider(true)}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-5 w-5" />
                ) : (
                  <Volume2 className="h-5 w-5" />
                )}
              </Button>

              {showVolumeSlider && (
                <div
                  className="flex items-center"
                  onMouseLeave={() => setShowVolumeSlider(false)}
                >
                  <Slider
                    value={[isMuted ? 0 : volume]}
                    onValueChange={handleVolumeChange}
                    max={1}
                    step={0.01}
                    className="w-24 cursor-pointer"
                  />
                </div>
              )}
            </div>

            <span className="text-white text-sm font-medium ml-2">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Settings button */}
            <Button
              size="icon"
              variant="ghost"
              className="text-white hover:bg-white/20 h-9 w-9"
              onClick={() => {
                setShowSettings(!showSettings);
                setActiveSettingsMenu(null);
              }}
            >
              <Settings className="h-5 w-5" />
            </Button>

            <Button
              size="icon"
              variant="ghost"
              className="text-white hover:bg-white/20 h-9 w-9"
              onClick={toggleFullscreen}
            >
              <Maximize className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute bottom-24 right-4 bg-black/95 rounded-lg shadow-2xl overflow-hidden w-80 text-white z-50">
          {activeSettingsMenu === null ? (
            /* Main Settings Menu */
            <div className="p-2">
              <div className="flex items-center justify-between p-3 border-b border-gray-700">
                <h3 className="font-semibold">Settings</h3>
                <button
                  onClick={() => setShowSettings(false)}
                  className="hover:bg-gray-700 rounded-full p-1 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <button
                onClick={() => setActiveSettingsMenu('speed')}
                className="w-full flex items-center justify-between p-3 hover:bg-gray-800 transition-colors rounded"
              >
                <div className="flex items-center gap-3">
                  <Gauge className="w-5 h-5" />
                  <span>Playback speed</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">{playbackSpeed}x</span>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </button>

              <button
                onClick={() => setActiveSettingsMenu('timer')}
                className="w-full flex items-center justify-between p-3 hover:bg-gray-800 transition-colors rounded"
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5" />
                  <span>Sleep timer</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">
                    {sleepTimer ? `${sleepTimer} min` : 'Off'}
                  </span>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </button>

              <button
                onClick={() => setActiveSettingsMenu('quality')}
                className="w-full flex items-center justify-between p-3 hover:bg-gray-800 transition-colors rounded"
              >
                <div className="flex items-center gap-3">
                  <VideoIcon className="w-5 h-5" />
                  <span>Quality</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">{selectedQuality}</span>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </button>

              {subtitles.length > 0 && (
                <button
                  onClick={() => setActiveSettingsMenu('subtitles')}
                  className="w-full flex items-center justify-between p-3 hover:bg-gray-800 transition-colors rounded"
                >
                  <div className="flex items-center gap-3">
                    <SubtitlesIcon className="w-5 h-5" />
                    <span>Subtitles</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">
                      {selectedSubtitle === 'off' ? 'Off' : subtitles[parseInt(selectedSubtitle)]?.label}
                    </span>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </button>
              )}
            </div>
          ) : (
            /* Sub-menus */
            <div className="p-2">
              <div className="flex items-center gap-3 p-3 border-b border-gray-700">
                <button
                  onClick={() => setActiveSettingsMenu(null)}
                  className="hover:bg-gray-700 rounded-full p-1 transition-colors"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
                <h3 className="font-semibold">
                  {activeSettingsMenu === 'speed' && 'Playback speed'}
                  {activeSettingsMenu === 'timer' && 'Sleep timer'}
                  {activeSettingsMenu === 'quality' && 'Quality'}
                  {activeSettingsMenu === 'subtitles' && 'Subtitles'}
                </h3>
              </div>

              {activeSettingsMenu === 'speed' && (
                <div className="max-h-64 overflow-y-auto">
                  {playbackSpeeds.map((speed) => (
                    <button
                      key={speed}
                      onClick={() => changePlaybackSpeed(speed)}
                      className={`w-full text-left p-3 hover:bg-gray-800 transition-colors flex items-center justify-between ${
                        playbackSpeed === speed ? 'text-red-500' : ''
                      }`}
                    >
                      <span>{speed}x</span>
                      {playbackSpeed === speed && (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {activeSettingsMenu === 'timer' && (
                <div className="max-h-64 overflow-y-auto">
                  {sleepTimerOptions.map((option) => (
                    <button
                      key={option.label}
                      onClick={() => {
                        setSleepTimer(option.value);
                        setActiveSettingsMenu(null);
                      }}
                      className={`w-full text-left p-3 hover:bg-gray-800 transition-colors flex items-center justify-between ${
                        sleepTimer === option.value ? 'text-red-500' : ''
                      }`}
                    >
                      <span>{option.label}</span>
                      {sleepTimer === option.value && (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {activeSettingsMenu === 'quality' && (
                <div className="max-h-64 overflow-y-auto">
                  {qualityOptions.map((quality) => (
                    <button
                      key={quality}
                      onClick={() => {
                        setSelectedQuality(quality);
                        setActiveSettingsMenu(null);
                      }}
                      className={`w-full text-left p-3 hover:bg-gray-800 transition-colors flex items-center justify-between ${
                        selectedQuality === quality ? 'text-red-500' : ''
                      }`}
                    >
                      <span>{quality}</span>
                      {selectedQuality === quality && (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {activeSettingsMenu === 'subtitles' && (
                <div className="max-h-64 overflow-y-auto">
                  <button
                    onClick={() => {
                      handleSubtitleChange('off');
                      setActiveSettingsMenu(null);
                    }}
                    className={`w-full text-left p-3 hover:bg-gray-800 transition-colors flex items-center justify-between ${
                      selectedSubtitle === 'off' ? 'text-red-500' : ''
                    }`}
                  >
                    <span>Off</span>
                    {selectedSubtitle === 'off' && (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                  {subtitles.map((subtitle, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        handleSubtitleChange(index.toString());
                        setActiveSettingsMenu(null);
                      }}
                      className={`w-full text-left p-3 hover:bg-gray-800 transition-colors flex items-center justify-between ${
                        selectedSubtitle === index.toString() ? 'text-red-500' : ''
                      }`}
                    >
                      <span>{subtitle.label}</span>
                      {selectedSubtitle === index.toString() && (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}