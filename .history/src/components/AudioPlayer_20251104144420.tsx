import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX,
  Repeat,
  Shuffle,
  Heart,
  ShoppingCart,
  Download,
  MoreVertical,
  Loader2
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Track {
  id: string;
  title: string;
  artist?: string;
  genre?: string;
  bpm?: number;
  audioUrl: string;
  imageUrl?: string;
  price?: number;
}

interface AudioPlayerProps {
  currentTrack?: Track | null;
  playlist?: Track[];
  onTrackChange?: (track: Track) => void;
  onAddToCart?: (track: Track) => void;
  onToggleFavorite?: (trackId: string) => void;
  isFavorite?: boolean;
}

const AudioPlayer = ({ 
  currentTrack, 
  playlist = [],
  onTrackChange,
  onAddToCart,
  onToggleFavorite,
  isFavorite = false
}: AudioPlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem("audioPlayerVolume");
    return saved ? parseInt(saved) : 70;
  });
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Show player when track is loaded
  useEffect(() => {
    if (currentTrack) {
      setIsVisible(true);
    }
  }, [currentTrack]);

  // Initialize audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    setIsLoading(true);
    audio.src = currentTrack.audioUrl;
    audio.load();

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
      setIsLoading(false);
      if (isPlaying) {
        audio.play().catch(console.error);
      }
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      if (isRepeat) {
        audio.currentTime = 0;
        audio.play();
      } else {
        handleNext();
      }
    };

    const handleError = () => {
      setIsLoading(false);
      toast.error("Failed to load audio track");
    };

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
    };
  }, [currentTrack, isPlaying, isRepeat]);

  // Handle volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
    }
    localStorage.setItem("audioPlayerVolume", volume.toString());
  }, [volume, isMuted]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.code) {
        case "Space":
          e.preventDefault();
          togglePlay();
          break;
        case "ArrowLeft":
          e.preventDefault();
          handleSeek(currentTime - 5);
          break;
        case "ArrowRight":
          e.preventDefault();
          handleSeek(currentTime + 5);
          break;
        case "ArrowUp":
          e.preventDefault();
          setVolume(Math.min(100, volume + 10));
          break;
        case "ArrowDown":
          e.preventDefault();
          setVolume(Math.max(0, volume - 10));
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [currentTime, volume]);

  const togglePlay = async () => {
    if (!audioRef.current || !currentTrack) return;

    try {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        await audioRef.current.play();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error("Playback error:", error);
      toast.error("Playback failed");
    }
  };

  const handleSeek = (time: number) => {
    if (!audioRef.current) return;
    const newTime = Math.max(0, Math.min(time, duration));
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleProgressChange = ([value]: number[]) => {
    const time = (value / 100) * duration;
    handleSeek(time);
  };

  const handleVolumeChange = ([value]: number[]) => {
    setVolume(value);
    if (value > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handlePrevious = () => {
    if (currentTime > 3) {
      handleSeek(0);
      return;
    }

    if (!currentTrack || playlist.length === 0) return;

    const currentIndex = playlist.findIndex(t => t.id === currentTrack.id);
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : playlist.length - 1;
    
    if (onTrackChange) {
      onTrackChange(playlist[prevIndex]);
    }
  };

  const handleNext = () => {
    if (!currentTrack || playlist.length === 0) return;

    const currentIndex = playlist.findIndex(t => t.id === currentTrack.id);
    let nextIndex: number;

    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * playlist.length);
    } else {
      nextIndex = currentIndex < playlist.length - 1 ? currentIndex + 1 : 0;
    }

    if (onTrackChange) {
      onTrackChange(playlist[nextIndex]);
    }
  };

  const handleAddToCart = () => {
    if (currentTrack && onAddToCart) {
      onAddToCart(currentTrack);
      toast.success("Added to cart");
    }
  };

  const handleToggleFavorite = () => {
    if (currentTrack && onToggleFavorite) {
      onToggleFavorite(currentTrack.id);
      toast.success(isFavorite ? "Removed from favorites" : "Added to favorites");
    }
  };

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!currentTrack || !isVisible) return null;

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;

  return (
    <>
      <audio ref={audioRef} preload="metadata" />
      
      <div 
        className={cn(
          "fixed bottom-0 left-0 right-0 z-50 border-t border-border backdrop-blur-xl bg-card/95 shadow-2xl transition-transform duration-500",
          isVisible ? "translate-y-0 animate-slide-up" : "translate-y-full"
        )}
        role="region"
        aria-label="Audio player"
      >
        <div className="container mx-auto px-4 py-3 sm:py-4">
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Track Info */}
            <div className="flex items-center gap-3 min-w-0 w-[180px] sm:w-[240px]">
              <div className="relative flex-shrink-0 group">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center overflow-hidden">
                  {currentTrack.imageUrl ? (
                    <img 
                      src={currentTrack.imageUrl} 
                      alt={currentTrack.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-lg sm:text-xl font-bold">
                      {currentTrack.title.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                {isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg">
                    <div className="flex gap-0.5">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="w-0.5 bg-primary animate-pulse"
                          style={{
                            height: '12px',
                            animationDelay: `${i * 0.15}s`,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold truncate">
                  {currentTrack.title}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {currentTrack.genre && `${currentTrack.genre} • `}
                  {currentTrack.bpm && `${currentTrack.bpm} BPM`}
                </div>
              </div>
            </div>

            {/* Player Controls */}
            <div className="flex-1 flex flex-col items-center gap-2 min-w-0">
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Shuffle */}
                <Button
                  size="icon"
                  variant="ghost"
                  className={cn(
                    "h-7 w-7 sm:h-8 sm:w-8 hidden sm:flex",
                    isShuffle && "text-primary"
                  )}
                  onClick={() => setIsShuffle(!isShuffle)}
                  aria-label="Toggle shuffle"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                </Button>

                {/* Previous */}
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 sm:h-8 sm:w-8"
                  onClick={handlePrevious}
                  disabled={playlist.length === 0}
                  aria-label="Previous track"
                >
                  <SkipBack className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Button>

                {/* Play/Pause */}
                <Button
                  size="icon"
                  className="h-9 w-9 sm:h-10 sm:w-10 bg-primary hover:bg-primary/90 shadow-lg hover:shadow-primary/50 transition-all duration-300 hover:scale-110"
                  onClick={togglePlay}
                  disabled={isLoading}
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="h-4 w-4 sm:h-5 sm:w-5" />
                  ) : (
                    <Play className="h-4 w-4 sm:h-5 sm:w-5 ml-0.5" />
                  )}
                </Button>

                {/* Next */}
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 sm:h-8 sm:w-8"
                  onClick={handleNext}
                  disabled={playlist.length === 0}
                  aria-label="Next track"
                >
                  <SkipForward className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Button>

                {/* Repeat */}
                <Button
                  size="icon"
                  variant="ghost"
                  className={cn(
                    "h-7 w-7 sm:h-8 sm:w-8 hidden sm:flex",
                    isRepeat && "text-primary"
                  )}
                  onClick={() => setIsRepeat(!isRepeat)}
                  aria-label="Toggle repeat"
                >
                  <Repeat className="h-3.5 w-3.5" />
                </Button>
              </div>

              {/* Progress Bar */}
              <div className="w-full max-w-xl flex items-center gap-2">
                <span className="text-xs text-muted-foreground w-10 sm:w-12 text-right tabular-nums">
                  {formatTime(currentTime)}
                </span>
                <Slider
                  value={[progressPercent]}
                  onValueChange={handleProgressChange}
                  max={100}
                  step={0.1}
                  className="flex-1 cursor-pointer"
                  aria-label="Seek"
                />
                <span className="text-xs text-muted-foreground w-10 sm:w-12 tabular-nums">
                  {formatTime(duration)}
                </span>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-1 sm:gap-2">
              {/* Volume Control - Desktop */}
              <div className="hidden lg:flex items-center gap-2 min-w-[140px]">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  onClick={toggleMute}
                  aria-label={isMuted ? "Unmute" : "Mute"}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
                <Slider
                  value={[isMuted ? 0 : volume]}
                  onValueChange={handleVolumeChange}
                  max={100}
                  step={1}
                  className="w-20"
                  aria-label="Volume"
                />
              </div>

              {/* Favorite */}
              {onToggleFavorite && (
                <Button
                  size="icon"
                  variant="ghost"
                  className={cn(
                    "h-8 w-8 hidden sm:flex",
                    isFavorite && "text-red-500"
                  )}
                  onClick={handleToggleFavorite}
                  aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                >
                  <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
                </Button>
              )}

              {/* More Options */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    aria-label="More options"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {onAddToCart && currentTrack.price && (
                    <>
                      <DropdownMenuItem onClick={handleAddToCart}>
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Add to Cart (${currentTrack.price})
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem className="sm:hidden" onClick={() => setIsShuffle(!isShuffle)}>
                    <Shuffle className="mr-2 h-4 w-4" />
                    Shuffle {isShuffle && "✓"}
                  </DropdownMenuItem>
                  <DropdownMenuItem className="sm:hidden" onClick={() => setIsRepeat(!isRepeat)}>
                    <Repeat className="mr-2 h-4 w-4" />
                    Repeat {isRepeat && "✓"}
                  </DropdownMenuItem>
                  <DropdownMenuItem className="lg:hidden" onClick={toggleMute}>
                    {isMuted ? <Volume2 className="mr-2 h-4 w-4" /> : <VolumeX className="mr-2 h-4 w-4" />}
                    {isMuted ? "Unmute" : "Mute"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="sm:hidden" />
                  <DropdownMenuItem>
                    <Download className="mr-2 h-4 w-4" />
                    Download Sample
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Close Player */}
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 hidden sm:flex"
                onClick={() => setIsVisible(false)}
                aria-label="Close player"
              >
                <span className="text-lg">×</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Loading Progress Bar */}
        {isLoading && (
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary/20">
            <div className="h-full bg-primary animate-pulse" style={{ width: '50%' }} />
          </div>
        )}
      </div>
    </>
  );
};

export default AudioPlayer;