import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  Sparkles, 
  ArrowRight, 
  Music, 
  Headphones,
  Star,
  TrendingUp,
  Users,
  Shield,
  Zap,
  Volume2,
  PauseCircle,
  PlayCircle,
  CheckCircle,
  Award,
  Download,
  Clock,
  Globe
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// Audio Visualizer Component
const AudioVisualizer = ({ isPlaying }) => {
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

// Floating Badge Component
const FloatingBadge = ({ icon: Icon, text, delay = 0, position }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className={cn("absolute", position)}
    >
      <div className="bg-background/95 backdrop-blur-xl border border-primary/20 rounded-full px-3 py-2 flex items-center gap-2 shadow-xl">
        <Icon className="w-4 h-4 text-primary" />
        <span className="text-xs font-semibold text-foreground">{text}</span>
      </div>
    </motion.div>
  );
};

// Live Visitor Counter - Updated to stay below 30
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
    <div className="flex items-center gap-2 bg-background/80 backdrop-blur-md px-4 py-2 rounded-full inline-flex">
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
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);
  const navigate = useNavigate();

  // Sample tracks with actual MP3 files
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
  const formatTime = (time) => {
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
          // Wait a bit before auto-playing for better UX
          await new Promise(resolve => setTimeout(resolve, 1000));
          await audioRef.current.play();
          setIsPlaying(true);
        } catch (error) {
          console.log("Autoplay prevented by browser:", error);
          // Autoplay might be blocked, user will need to click play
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
  const handleTrackSelect = (index) => {
    if (currentTrack === index) {
      togglePlay();
    } else {
      setCurrentTrack(index);
      setIsPlaying(true);
    }
  };

  // Handle progress bar click
  const handleProgressClick = (e) => {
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

      {/* Background with Overlays - More visible */}
      <div className="absolute inset-0 z-0">
        {!imgError ? (
          <motion.img 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5 }}
            src="/trxll.jpg"
            alt="Professional music production studio setup" 
            className="w-full h-full object-cover opacity-60"
            loading="eager"
            onError={() => {
              console.error('Hero background image failed to load');
              setImgError(true);
            }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/5 via-accent/5 to-primary/5" />
        )}
        
        {/* Lighter overlay for more visible background */}
        <div className="absolute inset-0 bg-black/40"></div>
        
        {/* Reduced gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/20 to-background/70"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-background/40 via-transparent to-background/40"></div>
      </div>

      {/* Floating Elements */}
      <FloatingBadge 
        icon={Award} 
        text="#1 on BeatStars" 
        delay={0.8} 
        position="top-20 right-20 hidden lg:block"
      />
      <FloatingBadge 
        icon={TrendingUp} 
        text="50+ Chart Hits" 
        delay={1} 
        position="top-40 left-20 hidden lg:block"
      />
      <FloatingBadge 
        icon={Star} 
        text="4.9/5 Rating" 
        delay={1.2} 
        position="bottom-40 right-32 hidden lg:block"
      />

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-12">
        <div className="grid lg:grid-cols-2 gap-12 xl:gap-16 items-start">
          
          {/* Left Column - Text Content */}
          <div className="max-w-2xl">
            {/* Live Counter */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-6"
            >
              <LiveCounter />
            </motion.div>

            {/* Premium Badge - Updated to 20% OFF */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex flex-wrap items-center gap-2 mb-8"
            >
              <Badge className="px-4 py-2 bg-gradient-to-r from-primary to-accent text-white border-0">
                <Sparkles className="w-4 h-4 mr-2 animate-pulse" />
                LIMITED TIME: 20% OFF First Purchase
              </Badge>
              <Badge variant="outline" className="px-4 py-2 bg-background/80 backdrop-blur-md animate-pulse">
                <Clock className="w-4 h-4 mr-2" />
                Ends in 24:00:00
              </Badge>
            </motion.div>

            {/* Dynamic Headline - Enhanced for clarity */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-8 leading-[1.1] text-white drop-shadow-2xl"
              style={{
                textShadow: '0 4px 30px rgba(0,0,0,0.8), 0 2px 10px rgba(0,0,0,0.9)'
              }}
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
                    className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient bg-[length:200%_auto] font-extrabold"
                  >
                    {headlines[headlineIndex]}
                  </motion.span>
                </AnimatePresence>
                <motion.span 
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -inset-2 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 blur-2xl -z-10"
                />
              </span>
            </motion.h1>

            {/* Description with enhanced background */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mb-8"
            >
              <div className="bg-background/80 backdrop-blur-xl p-6 rounded-xl border border-primary/10">
                <p className="text-lg sm:text-xl text-foreground mb-6 leading-relaxed font-medium">
                  Join <span className="text-primary font-bold">10,000+ artists</span> using our premium beats to create chart-topping hits. 
                  Instant downloads, lifetime licenses, and exclusive stems included.
                </p>
                
                {/* Quick Benefits - Clear and organized */}
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: CheckCircle, text: "Unlimited License", color: "text-green-500" },
                    { icon: Download, text: "Instant Download", color: "text-blue-500" },
                    { icon: Shield, text: "100% Royalty Free", color: "text-purple-500" },
                    { icon: Headphones, text: "Studio Quality", color: "text-orange-500" },
                  ].map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                      className="flex items-center gap-3 bg-background/50 p-3 rounded-lg"
                    >
                      <item.icon className={cn("w-5 h-5", item.color)} />
                      <span className="font-semibold text-sm">{item.text}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* CTA Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="space-y-6"
            >
              {/* Primary CTAs */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  onClick={() => {
                    const beatsSection = document.getElementById('beats');
                    beatsSection?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="group bg-gradient-to-r from-primary to-accent hover:opacity-90 hover:scale-105 transition-all duration-300 text-base sm:text-lg px-8 py-7 shadow-2xl hover:shadow-primary/50 font-semibold"
                >
                  <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                  Browse All Beats
                  <Badge className="ml-2 bg-white/20 text-white border-0">500+</Badge>
                </Button>
                
                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={() => navigate('/services')}
                  className="group text-base sm:text-lg px-8 py-7 border-2 border-primary/50 bg-background/90 hover:border-primary hover:bg-background transition-all duration-300 hover:scale-105 backdrop-blur-md font-semibold"
                >
                  <Music className="mr-2 h-5 w-5 group-hover:rotate-12 transition-transform" />
                  Custom Production
                </Button>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center gap-6 p-4 bg-background/60 backdrop-blur-md rounded-lg">
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="w-5 h-5 text-green-500" />
                  <span className="font-medium">Secure Checkout</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Globe className="w-5 h-5 text-blue-500" />
                  <span className="font-medium">Worldwide License</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-5 h-5 text-purple-500" />
                  <span className="font-medium">Join 10k+ Artists</span>
                </div>
              </div>

              {/* Social Proof - Recent Sales Ticker */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.7 }}
                className="p-4 bg-gradient-to-r from-primary/10 to-accent/10 backdrop-blur-xl rounded-lg border border-primary/20"
              >
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="font-medium">
                    <strong className="text-primary">John D.</strong> just purchased "Midnight Trap" • 2 min ago
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Right Column - Interactive Beat Player */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative lg:pl-8"
          >
            {/* Beat Player Card */}
            <div className="bg-background/95 backdrop-blur-xl rounded-2xl border-2 border-primary/20 p-6 md:p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">🔥 Trending Astro Beats</h3>
                <AudioVisualizer isPlaying={isPlaying} />
              </div>

              {/* Track List */}
              <div className="space-y-4 mb-6">
                {sampleTracks.map((track, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ x: 5 }}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer",
                      currentTrack === index 
                        ? "bg-gradient-to-r from-primary/20 to-accent/20 border-primary" 
                        : "bg-background/70 border-primary/10 hover:border-primary/50"
                    )}
                    onClick={() => handleTrackSelect(index)}
                  >
                    <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTrackSelect(index);
                        }}
                        className="text-primary hover:scale-110 transition-transform flex-shrink-0"
                      >
                        {isPlaying && currentTrack === index ? (
                          <PauseCircle className="w-8 h-8 md:w-10 md:h-10" />
                        ) : (
                          <PlayCircle className="w-8 h-8 md:w-10 md:h-10" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-base md:text-lg truncate">
                          {track.name}
                          {track.artist && <span className="text-muted-foreground font-normal"> - {track.artist}</span>}
                        </p>
                        <p className="text-xs md:text-sm text-muted-foreground">
                          {track.genre} • {track.duration}
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      <p className="text-base md:text-lg font-bold text-primary">${track.price}</p>
                      <p className="text-xs text-muted-foreground font-medium">{track.plays} plays</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Player Controls */}
              <div className="mb-6 p-4 bg-gradient-to-r from-primary/5 to-accent/5 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium">{formatTime(currentTime)}</span>
                  <span className="text-xs font-medium">{formatTime(duration)}</span>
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

              {/* Quick Stats - Fixed spacing */}
              <div className="grid grid-cols-3 gap-3 md:gap-4 pt-6 border-t-2 border-primary/10">
                <div className="text-center p-3 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg">
                  <div className="text-2xl md:text-3xl font-bold text-primary">500+</div>
                  <div className="text-xs font-medium uppercase tracking-wider mt-1">Beats</div>
                </div>
                <div className="text-center p-3 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg">
                  <div className="text-2xl md:text-3xl font-bold text-primary">24/7</div>
                  <div className="text-xs font-medium uppercase tracking-wider mt-1">Support</div>
                </div>
                <div className="text-center p-3 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg">
                  <div className="text-2xl md:text-3xl font-bold text-primary">100%</div>
                  <div className="text-xs font-medium uppercase tracking-wider mt-1">Quality</div>
                </div>
              </div>
            </div>

            {/* Testimonial Card - With Baby Diaz Image */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1 }}
              className="mt-6 bg-background/95 backdrop-blur-xl rounded-xl p-5 border-2 border-primary/20 shadow-2xl"
            >
              <div className="flex gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                ))}
              </div>
              <p className="text-sm font-medium italic mb-3 text-foreground">
                "Best beats I've ever used! I got one of my biggest recognitions from FIFA (they even commented on it) through my collaboration with Astrobeats. We reached hundreds of thousands of streams within just two months."
              </p>
              <div className="flex items-center gap-3">
                <img 
                  src="/diaz.jpg" 
                  alt="Baby Diaz"
                  className="w-10 h-10 rounded-full object-cover border-2 border-primary/20"
                  onError={(e) => {
                    // Fallback if image doesn't load
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div 
                  className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-accent items-center justify-center text-white font-bold text-sm hidden"
                  style={{ display: 'none' }}
                >
                  BD
                </div>
                <div>
                  <p className="text-sm font-semibold">Baby Diaz</p>
                  <p className="text-xs text-muted-foreground">Recording Artist</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Animated gradient orbs */}
      <motion.div 
        animate={{ 
          x: [0, 100, 0],
          y: [0, -50, 0],
        }}
        transition={{ duration: 20, repeat: Infinity }}
        className="absolute top-20 right-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <motion.div 
        animate={{ 
          x: [0, -100, 0],
          y: [0, 50, 0],
        }}
        transition={{ duration: 25, repeat: Infinity }}
        className="absolute bottom-20 left-20 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Scroll indicator - REMOVED */}
    </section>
  );
};

export default Hero;