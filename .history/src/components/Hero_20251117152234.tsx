import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  Music, 
  Headphones,
  Star,
  Users,
  Shield,
  PauseCircle,
  PlayCircle,
  CheckCircle,
  Download,
  Zap
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// Audio Visualizer Component
const AudioVisualizer = ({ isPlaying }: { isPlaying: boolean }) => {
  return (
    <div className="flex items-center gap-1 h-8">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="w-1 bg-gradient-to-t from-primary to-accent rounded-full"
          animate={{
            height: isPlaying ? ["8px", "32px", "8px"] : "8px",
          }}
          transition={{
            duration: 0.5,
            repeat: isPlaying ? Infinity : 0,
            delay: i * 0.1,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

// Live Visitor Counter
const LiveCounter = () => {
  const [count, setCount] = useState(23);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => {
        const change = Math.floor(Math.random() * 5) - 2;
        const newCount = prev + change;
        return Math.max(15, Math.min(35, newCount));
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="inline-flex items-center gap-2 bg-background/80 backdrop-blur-md border border-primary/20 rounded-full px-4 py-2">
      <div className="relative">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <div className="absolute inset-0 w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
      </div>
      <span className="text-sm font-medium">{count} artists online now</span>
    </div>
  );
};

const Hero = () => {
  const [imgError, setImgError] = useState(false);
  const [imgErrorDiaz, setImgErrorDiaz] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const navigate = useNavigate();

  const sampleTracks = [
    { 
      name: "Matisa", 
      artist: "Baby Diaz",
      plays: "382k+", 
      duration: "2:39", 
      genre: "African Hip-Hop",
      price: 1500,
      audioUrl: "/BabyDaiz - Matisa.mp3"
    },
    { 
      name: "No Relations", 
      artist: "Baby Diaz",
      plays: "38k+", 
      duration: "2:56", 
      genre: "Hip Hop",
      price: 400,
      audioUrl: "/No Relations.mp3"
    },
    { 
      name: "Wok", 
      artist: "Astrobeats",
      plays: "3.1M", 
      duration: "2:58", 
      genre: "Drill",
      price: 79,
      audioUrl: "/Wok.mp3"
    },
  ];

  const [headlineIndex, setHeadlineIndex] = useState(0);
  const headlines = [
    "Pro Beats",
    "Hit Songs",
    "Your Success",
    "Chart Toppers"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setHeadlineIndex((prev) => (prev + 1) % headlines.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    const playAudio = async () => {
      if (audioRef.current) {
        try {
          await new Promise(resolve => setTimeout(resolve, 1000));
          await audioRef.current.play();
          setIsPlaying(true);
        } catch (error) {
          console.log("Autoplay prevented by browser:", error);
        }
      }
    };
    playAudio();
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.src = sampleTracks[currentTrack].audioUrl;
      audioRef.current.load();
      
      if (isPlaying) {
        audioRef.current.play().catch(err => {
          console.log("Play prevented:", err);
          setIsPlaying(false);
        });
      }
    }
  }, [currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      if (currentTrack < sampleTracks.length - 1) {
        setCurrentTrack(prev => prev + 1);
        setIsPlaying(true);
      }
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTrack]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(err => {
          console.log("Play prevented:", err);
        });
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTrackSelect = (index: number) => {
    if (currentTrack === index) {
      togglePlay();
    } else {
      setCurrentTrack(index);
      setIsPlaying(true);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - bounds.left) / bounds.width;
      audioRef.current.currentTime = percent * duration;
    }
  };

  return (
    <section 
      className="relative min-h-screen flex items-center overflow-hidden"
      aria-label="Hero section"
    >
      <audio 
        ref={audioRef} 
        src={sampleTracks[currentTrack].audioUrl}
        preload="auto"
      />

      {/* Background */}
      <div className="absolute inset-0 z-0">
        {!imgError ? (
          <motion.img 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5 }}
            src="/trxll.jpg"
            alt="Professional music production studio setup" 
            className="w-full h-full object-cover opacity-40"
            loading="eager"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/5 via-accent/5 to-primary/5" />
        )}
        
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/50 to-background/90"></div>
      </div>

      {/* Animated gradient orbs */}
      <motion.div 
        animate={{ 
          x: [0, 100, 0],
          y: [0, -50, 0],
        }}
        transition={{ duration: 20, repeat: Infinity }}
        className="absolute top-20 right-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <motion.div 
        animate={{ 
          x: [0, -100, 0],
          y: [0, 50, 0],
        }}
        transition={{ duration: 25, repeat: Infinity }}
        className="absolute bottom-20 left-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20">
        <div className="grid lg:grid-cols-2 gap-12 xl:gap-16 items-center max-w-7xl mx-auto">
          
          {/* Left Column */}
          <div className="text-center lg:text-left space-y-8">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <LiveCounter />
            </motion.div>

            {/* Headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-5xl sm:text-6xl md:text-7xl font-bold leading-tight"
            >
              Elevate Your Sound with{" "}
              <span className="relative inline-block mt-2">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={headlineIndex}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5 }}
                    className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent bg-[length:200%_auto]"
                  >
                    {headlines[headlineIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-xl md:text-2xl text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Join <span className="text-primary font-bold">10,000+ artists</span> creating chart-topping hits with our premium, royalty-free beats.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <Button 
                size="lg" 
                onClick={() => {
                  const beatsSection = document.getElementById('beats');
                  beatsSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group bg-gradient-to-r from-primary to-accent hover:opacity-90 hover:scale-105 transition-all text-lg px-8 py-6 shadow-2xl hover:shadow-primary/50"
              >
                <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                Browse Beats
              </Button>
              
              <Button 
                size="lg" 
                variant="outline" 
                onClick={() => navigate('/services')}
                className="text-lg px-8 py-6 border-2 hover:bg-background/50 backdrop-blur-md hover:scale-105 transition-all"
              >
                <Music className="mr-2 h-5 w-5" />
                Custom Production
              </Button>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-wrap gap-6 justify-center lg:justify-start text-sm"
            >
              {[
                { icon: CheckCircle, text: "Instant Download" },
                { icon: Shield, text: "100% Royalty Free" },
                { icon: Zap, text: "Studio Quality" }
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <item.icon className="w-5 h-5 text-primary" />
                  <span className="font-medium">{item.text}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right Column - Beat Player */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <div className="bg-background/95 backdrop-blur-xl rounded-3xl border border-primary/20 p-8 shadow-2xl">
              
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold flex items-center gap-2">
                  <span>🔥</span> Trending Now
                </h3>
                <AudioVisualizer isPlaying={isPlaying} />
              </div>

              {/* Track List */}
              <div className="space-y-4 mb-6">
                {sampleTracks.map((track, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.02 }}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer",
                      currentTrack === index 
                        ? "bg-gradient-to-r from-primary/10 to-accent/10 border-primary/30" 
                        : "bg-background/50 border-primary/10 hover:border-primary/30"
                    )}
                    onClick={() => handleTrackSelect(index)}
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTrackSelect(index);
                        }}
                        className="text-primary hover:scale-110 transition-transform"
                      >
                        {isPlaying && currentTrack === index ? (
                          <PauseCircle className="w-10 h-10" />
                        ) : (
                          <PlayCircle className="w-10 h-10" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-lg truncate">
                          {track.name}
                          <span className="text-muted-foreground font-normal"> - {track.artist}</span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {track.genre} • {track.duration}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary">${track.price}</p>
                      <p className="text-xs text-muted-foreground">{track.plays} plays</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Progress Bar */}
              <div className="mb-6 p-4 bg-gradient-to-r from-primary/5 to-accent/5 rounded-xl">
                <div className="flex items-center justify-between mb-2 text-xs font-medium text-muted-foreground">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
                <div 
                  className="h-2 bg-primary/20 rounded-full overflow-hidden cursor-pointer"
                  onClick={handleProgressClick}
                >
                  <div
                    className="h-full bg-gradient-to-r from-primary to-accent transition-all"
                    style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { value: "500+", label: "Beats" },
                  { value: "24/7", label: "Support" },
                  { value: "10k+", label: "Artists" }
                ].map((stat, index) => (
                  <div key={index} className="text-center p-4 bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl">
                    <div className="text-3xl font-bold text-primary">{stat.value}</div>
                    <div className="text-xs font-medium uppercase tracking-wider mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonial */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1 }}
              className="mt-6 bg-background/95 backdrop-blur-xl rounded-2xl border border-primary/20 p-6"
            >
              <div className="flex gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-500 text-yellow-500" />
                ))}
              </div>
              <p className="text-sm italic text-foreground mb-4">
                "Best beats I've ever used! Got recognition from FIFA through my collaboration with Astrobeats. Reached hundreds of thousands of streams in just two months."
              </p>
              <div className="flex items-center gap-3">
                {!imgErrorDiaz ? (
                  <img 
                    src="/diaz.jpg" 
                    alt="Baby Diaz"
                    className="w-10 h-10 rounded-full object-cover border-2 border-primary/20"
                    onError={() => setImgErrorDiaz(true)}
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center text-white font-bold">
                    BD
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold">Baby Diaz</p>
                  <p className="text-xs text-muted-foreground">Recording Artist</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;