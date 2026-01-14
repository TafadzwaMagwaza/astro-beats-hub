import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause, SkipBack, SkipForward, Volume2 } from "lucide-react";
import { Slider } from "@/components/ui/slider";

const AudioPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(70);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border backdrop-blur-lg bg-card/95 animate-slide-up">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-4">
          {/* Currently Playing Info */}
          <div className="flex items-center gap-3 min-w-[200px]">
            <div className="w-12 h-12 rounded bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <span className="text-lg font-bold">A</span>
            </div>
            <div className="hidden sm:block">
              <div className="text-sm font-medium">Dark Nights</div>
              <div className="text-xs text-muted-foreground">Trap • 140 BPM</div>
            </div>
          </div>

          {/* Player Controls */}
          <div className="flex-1 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" className="h-8 w-8">
                <SkipBack className="h-4 w-4" />
              </Button>
              <Button 
                size="icon" 
                className="h-10 w-10 bg-primary hover:bg-primary/90"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
              </Button>
              <Button size="icon" variant="ghost" className="h-8 w-8">
                <SkipForward className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full max-w-2xl flex items-center gap-2">
              <span className="text-xs text-muted-foreground w-10 text-right">1:23</span>
              <Slider 
                value={[currentTime]} 
                onValueChange={([value]) => setCurrentTime(value)}
                max={100} 
                step={1}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground w-10">3:45</span>
            </div>
          </div>

          {/* Volume Control */}
          <div className="hidden md:flex items-center gap-2 min-w-[150px]">
            <Volume2 className="h-4 w-4 text-muted-foreground" />
            <Slider 
              value={[volume]} 
              onValueChange={([value]) => setVolume(value)}
              max={100} 
              step={1}
              className="w-24"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudioPlayer;
