import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  Music, 
  Star,
  TrendingUp,
  Shield,
  PauseCircle,
  PlayCircle,
  CheckCircle,
  Award,
  Download
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// Audio Visualizer Component
const AudioVisualizer = ({ isPlaying }: { isPlaying: boolean }) => {
  return (
    <div className="flex items-center gap-1 h-6">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="w-1 bg-primary rounded-full shadow-[0_0_10px_rgba(var(--primary),0.5)]"
          animate={{
            height: isPlaying ? ["6px", "20px", "6px"] : "6px",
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

// Floating Badge Component
const FloatingBadge = ({ icon: Icon, text, delay = 0, position }: any) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className={cn("absolute", position)}
    >
      <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-full px-3 py-2 flex items-center gap-2 shadow-lg">
        <Icon className="w-4 h-4 text-primary" />
        <span className="text-xs font-semibold text-white">{text}</span>
      </div>
    </motion.div>
  );
};

// Live Visitor Counter
const LiveCounter = () => {
  const [count, setCount] = useState(18);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => {
        const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
        const newCount = prev + change;
        // Keep between 10 and 29
        return Math.max(10, Math.min(29, newCount));
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full inline-flex border border-white/10">
      <div className="relative">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <div className="absolute inset-0 w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
      </div>
      <span className="text-sm font-medium text-white">{count} artists online now</span>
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

  // Sample tracks with actual MP3 files and BPM added
  const sampleTracks = [
    { 
      name: "Matisa", 
      artist: "Baby Diaz",
      plays: "382k+", 
      duration: "2:39", 
      genre: "African Hip-Hop",
      bpm: 112,
      price: 1500,
      audioUrl: "/BabyDaiz - Matisa.mp3"
    },
    { 
      name: "No Relations", 
      artist: "Baby Diaz",
      plays: "38k+", 
      duration: "2:56", 
      genre: "Hip Hop",
      bpm: 140,
      price: 400,
      audioUrl: "/No Relations.mp3"
    },
    { 
      name: "Wok", 
      artist: "Astrobeats",
      plays: "3.1M", 
      duration: "2:58", 
      genre: "Drill",
      bpm: 142,
      price: 79,
      audioUrl: "/Wok.mp3"
    },
  ];

  // Rotating text for dynamic headline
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

  // Format time helper
  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Auto-play Matisa on component mount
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

  // Handle track change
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

  // Update time
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      // Auto-play next track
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

  // Handle play/pause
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

  // Handle track selection
  const handleTrackSelect = (index: number) => {
    if (currentTrack === index) {
      togglePlay();
    } else {
      setCurrentTrack(index);
      setIsPlaying(true);
    }
  };

  // Handle progress bar click
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - bounds.left) / bounds.width;
      audioRef.current.currentTime = percent * duration;
    }
  };

  return (
    <section 
      className="relative min-h-[100vh] flex items-center overflow-hidden"
      aria-label="Hero section"
    >
      {/* Hidden Audio Element */}
      <audio 
        ref={audioRef} 
        src={sampleTracks[currentTrack].audioUrl}
        preload="auto"
      />

      {/* Background with Overlays */}
      <div className="absolute inset-0 z-0">
        {!imgError ? (
          <motion.img 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5 }}
            src="/trxll.jpg"
            alt="Professional music production studio setup" 
            className="w-full h-full object-cover"
            loading="eager"
            onError={() => {
              console.error('Hero background image failed to load');
              setImgError(true);
            }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/5 via-accent/5 to-primary/5" />
        )}
        
        {/* Darker overlay to make text pop, but keep image visible */}
        <div className="absolute inset-0 bg-black/50" />
        
        {/* Subtle gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-background" />
      </div>

      {/* Floating Elements */}
      <FloatingBadge 
        icon={Award} 
        text="#1 on BeatStars" 
        delay={0.8} 
        position="top-24 right-10 hidden xl:block"
      />
      <FloatingBadge 
        icon={TrendingUp} 
        text="50+ Chart Hits" 
        delay={1} 
        position="top-32 left-10 hidden xl:block"
      />

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-12">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column - Text Content */}
          <div className="lg:col-span-7 max-w-3xl">
            {/* Live Counter */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-8"
            >
              <LiveCounter />
            </motion.div>

            {/* Dynamic Headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-[1.1] text-white tracking-tight"
            >
              Elevate Your Sound with{" "}
              <span className="relative inline-block mt-1">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={headlineIndex}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5 }}
                    className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient bg-[length:200%_auto] font-extrabold"
                  >
                    {headlines[headlineIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.h1>

            {/* Description with benefits */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mb-8"
            >
              <p className="text-lg sm:text-xl text-gray-200 mb-6 leading-relaxed font-medium max-w-2xl">
                Join <span className="text-primary font-bold">10,000+ artists</span> using our premium beats. 
                Instant downloads, lifetime licenses, and exclusive stems included.
              </p>
              
              {/* Quick Benefits - Horizontal row */}
              <div className="flex flex-wrap gap-4">
                {[
                  { icon: CheckCircle, text: "Unlimited License" },
                  { icon: Download, text: "Instant Download" },
                  { icon: Shield, text: "100% Royalty Free" },
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                    className="flex items-center gap-2 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10"
                  >
                    <item.icon className="w-4 h-4 text-primary" />
                    <span className="font-medium text-sm text-white">{item.text}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* CTA Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button 
                size="lg" 
                onClick={() => {
                  const beatsSection = document.getElementById('beats');
                  beatsSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group bg-primary hover:bg-primary/90 text-white text-lg px-8 py-6 rounded-full shadow-xl shadow-primary/20"
              >
                <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                Browse Beats
              </Button>
              
              <Button 
                size="lg" 
                variant="outline" 
                onClick={() => navigate('/services')}
                className="group text-lg px-8 py-6 rounded-full border-2 border-white/20 bg-black/20 text-white hover:bg-white/10 hover:border-white/40 backdrop-blur-sm"
              >
                <Music className="mr-2 h-5 w-5 group-hover:rotate-12 transition-transform" />
                Custom Production
              </Button>
            </motion.div>
          </div>

          {/* Right Column - Compact Transparent Player */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="lg:col-span-5 mt-8 lg:mt-0"
          >
            {/* Player Container */}
            <div className="bg-black/30 backdrop-blur-md rounded-2xl border border-white/10 p-5 shadow-2xl max-w-md mx-auto lg:ml-auto lg:mr-0">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30 animate-pulse">LIVE</Badge>
                  <h3 className="text-lg font-bold text-white">Trending</h3>
                </div>
                <AudioVisualizer isPlaying={isPlaying} />
              </div>

              {/* Track List - Compact */}
              <div className="space-y-2 mb-4">
                {sampleTracks.map((track, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ x: 2 }}
                    className={cn(
                      "flex items-center justify-between p-2.5 rounded-lg transition-all cursor-pointer group",
                      currentTrack === index 
                        ? "bg-white/10 border border-primary/30" 
                        : "hover:bg-white/5 border border-transparent"
                    )}
                    onClick={() => handleTrackSelect(index)}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="relative">
                         {isPlaying && currentTrack === index ? (
                          <PauseCircle className="w-8 h-8 text-primary" />
                        ) : (
                          <PlayCircle className={cn("w-8 h-8 transition-colors", currentTrack === index ? "text-primary" : "text-white/70 group-hover:text-white")} />
                        )}
                      </div>
                      
                      <div className="min-w-0 flex-1">
                        <p className={cn("font-bold text-sm truncate", currentTrack === index ? "text-primary" : "text-white")}>
                          {track.name}
                        </p>
                        <p className="text-xs text-white/60 truncate">
                          {track.artist} • {track.bpm ? `${track.bpm} BPM` : track.genre}
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 pl-2">
                      <Badge variant="secondary" className="bg-white/10 hover:bg-white/20 text-white text-xs border-0">
                        ${track.price}
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Compact Player Controls */}
              <div className="p-3 bg-black/20 rounded-lg border border-white/5">
                <div className="flex items-center justify-between mb-2 text-[10px] text-white/50 font-mono">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
                <div 
                  className="h-1.5 bg-white/10 rounded-full overflow-hidden cursor-pointer group"
                  onClick={handleProgressClick}
                >
                  <div
                    className="h-full bg-primary transition-all group-hover:bg-primary/80"
                    style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Testimonial Card - Restored & Styled for Compactness */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1 }}
              className="mt-4 bg-black/30 backdrop-blur-md rounded-xl p-4 border border-white/10 shadow-lg max-w-md mx-auto lg:ml-auto lg:mr-0"
            >
              <div className="flex gap-1 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                ))}
              </div>
              <p className="text-xs sm:text-sm font-medium italic mb-3 text-white/90">
                "Best beats I've ever used! I got one of my biggest recognitions from FIFA (they even commented on it) through my collaboration with Astrobeats."
              </p>
              <div className="flex items-center gap-3">
                {!imgErrorDiaz ? (
                  <img 
                    src="/diaz.jpg" 
                    alt="Baby Diaz"
                    className="w-8 h-8 rounded-full object-cover border border-white/20"
                    onError={() => setImgErrorDiaz(true)}
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xs">
                    BD
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold text-white">Baby Diaz</p>
                  <p className="text-[10px] text-white/60">Recording Artist</p>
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