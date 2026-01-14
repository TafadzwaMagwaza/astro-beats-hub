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
  MoreVertical,
  Loader2,
  X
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
          "fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 backdrop-blur-xl bg-card/90 shadow-lg transition-transform duration-300",
          isVisible ? "translate-y-0" : "translate-y-full"
        )}
        role="region"
        aria-label="Audio player"
      >
        {/* Progress Bar - Top */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-muted/30 cursor-pointer group" onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const percent = ((e.clientX - rect.left) / rect.width) * 100;
          handleProgressChange([percent]);
        }}>
          <div 
            className="h-full bg-primary transition-all relative"
            style={{ width: `${progressPercent}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          {isLoading && (
            <div className="absolute inset-0 bg-primary/30 animate-pulse" />
          )}
        </div>

        <div className="container mx-auto px-3 py-2">
          <div className="flex items-center gap-3">
            {/* Track Info - Compact */}
            <div className="flex items-center gap-2 min-w-0 w-[140px] sm:w-[180px]">
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 rounded bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center overflow-hidden">
                  {currentTrack.imageUrl ? (
                    <img 
                      src={currentTrack.imageUrl} 
                      alt={currentTrack.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-sm font-bold">
                      {currentTrack.title.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                {isPlaying && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-primary rounded-full animate-pulse" />
                )}
              </div>
              
              <div className="min-w-0 flex-1 hidden sm:block">
                <div className="text-xs font-medium truncate">
                  {currentTrack.title}
                </div>
                <div className="text-[10px] text-muted-foreground truncate">
                  {currentTrack.genre} {currentTrack.bpm && `• ${currentTrack.bpm} BPM`}
                </div>
              </div>
            </div>

            {/* Player Controls - Compact */}
            <div className="flex-1 flex items-center justify-center gap-1 sm:gap-2">
              {/* Shuffle - Desktop Only */}
              <Button
                size="icon"
                variant="ghost"
                className={cn(
                  "h-7 w-7 hidden lg:flex",
                  isShuffle && "text-primary"
                )}
                onClick={() => setIsShuffle(!isShuffle)}
              >
                <Shuffle className="h-3 w-3" />
              </Button>

              {/* Previous */}
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7"
                onClick={handlePrevious}
                disabled={playlist.length === 0}
              >
                <SkipBack className="h-3.5 w-3.5" />
              </Button>

              {/* Play/Pause */}
              <Button
                size="icon"
                className="h-8 w-8 bg-primary hover:bg-primary/90 shadow-md"
                onClick={togglePlay}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4 ml-0.5" />
                )}
              </Button>

              {/* Next */}
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7"
                onClick={handleNext}
                disabled={playlist.length === 0}
              >
                <SkipForward className="h-3.5 w-3.5" />
              </Button>

              {/* Repeat - Desktop Only */}
              <Button
                size="icon"
                variant="ghost"
                className={cn(
                  "h-7 w-7 hidden lg:flex",
                  isRepeat && "text-primary"
                )}
                onClick={() => setIsRepeat(!isRepeat)}
              >
                <Repeat className="h-3 w-3" />
              </Button>

              {/* Time Display - Desktop Only */}
              <div className="hidden md:flex items-center gap-1.5 ml-2 text-[11px] text-muted-foreground tabular-nums">
                <span>{formatTime(currentTime)}</span>
                <span>/</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Right Actions - Compact */}
            <div className="flex items-center gap-1">
              {/* Volume - Desktop Only */}
              <div className="hidden xl:flex items-center gap-1.5">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  onClick={toggleMute}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                </Button>
                <Slider
                  value={[isMuted ? 0 : volume]}
                  onValueChange={handleVolumeChange}
                  max={100}
                  step={1}
                  className="w-16"
                />
              </div>

              {/* Favorite - Desktop Only */}
              {onToggleFavorite && (
                <Button
                  size="icon"
                  variant="ghost"
                  className={cn(
                    "h-7 w-7 hidden md:flex",
                    isFavorite && "text-red-500"
                  )}
                  onClick={handleToggleFavorite}
                >
                  <Heart className={cn("h-3.5 w-3.5", isFavorite && "fill-current")} />
                </Button>
              )}

              {/* More Options */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                  >
                    <MoreVertical className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {onAddToCart && currentTrack.price && (
                    <>
                      <DropdownMenuItem onClick={handleAddToCart} className="text-xs">
                        <ShoppingCart className="mr-2 h-3.5 w-3.5" />
                        Add to Cart (${currentTrack.price})
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  {onToggleFavorite && (
                    <DropdownMenuItem onClick={handleToggleFavorite} className="text-xs md:hidden">
                      <Heart className="mr-2 h-3.5 w-3.5" />
                      {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem className="text-xs lg:hidden" onClick={() => setIsShuffle(!isShuffle)}>
                    <Shuffle className="mr-2 h-3.5 w-3.5" />
                    Shuffle {isShuffle && "✓"}
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-xs lg:hidden" onClick={() => setIsRepeat(!isRepeat)}>
                    <Repeat className="mr-2 h-3.5 w-3.5" />
                    Repeat {isRepeat && "✓"}
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-xs xl:hidden" onClick={toggleMute}>
                    {isMuted ? <Volume2 className="mr-2 h-3.5 w-3.5" /> : <VolumeX className="mr-2 h-3.5 w-3.5" />}
                    {isMuted ? "Unmute" : "Mute"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Close */}
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7"
                onClick={() => setIsVisible(false)}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AudioPlayer;