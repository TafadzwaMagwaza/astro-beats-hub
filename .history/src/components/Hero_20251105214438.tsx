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
      <div className="bg-background/90 backdrop-blur-xl border border-primary/20 rounded-full px-3 py-2 flex items-center gap-2 shadow-xl">
        <Icon className="w-4 h-4 text-primary" />
        <span className="text-xs font-semibold text-foreground">{text}</span>
      </div>
    </motion.div>
  );
};

// Live Visitor Counter
const LiveCounter = () => {
  const [count, setCount] = useState(127);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => prev + Math.floor(Math.random() * 3) - 1);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2">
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
  const [email, setEmail] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const audioRef = useRef(null);
  const navigate = useNavigate();

  // Sample tracks for preview
  const sampleTracks = [
    { name: "Midnight Trap", plays: "2.3M", duration: "2:45" },
    { name: "Golden Dreams", plays: "1.8M", duration: "3:20" },
    { name: "808 Paradise", plays: "3.1M", duration: "2:58" },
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

  // Handle play/pause
  const togglePlay = () => {
    setIsPlaying(!isPlaying);
    // Add actual audio playback logic here
  };

  // Handle email submission
  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      setEmail("");
      // Add actual email submission logic here
    }
  };

  return (
    <section 
      className="relative min-h-[100vh] flex items-center overflow-hidden bg-gradient-to-b from-background to-background/95"
      aria-label="Hero section"
    >
      {/* Animated Background Mesh */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        
        {!imgError ? (
          <motion.img 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5 }}
            src="/trxll.jpg"
            alt="Professional music production studio setup" 
            className="w-full h-full object-cover opacity-50"
            loading="eager"
            onError={() => {
              console.error('Hero background image failed to load');
              setImgError(true);
            }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/5 via-accent/5 to-primary/5" />
        )}
        
        {/* Dynamic gradient overlays */}
        <motion.div 
          animate={{ 
            background: [
              "radial-gradient(circle at 20% 50%, rgba(var(--primary-rgb), 0.15) 0%, transparent 50%)",
              "radial-gradient(circle at 80% 50%, rgba(var(--primary-rgb), 0.15) 0%, transparent 50%)",
              "radial-gradient(circle at 20% 50%, rgba(var(--primary-rgb), 0.15) 0%, transparent 50%)",
            ]
          }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute inset-0"
        />
        
        {/* Noise texture */}
        <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.02] mix-blend-overlay"></div>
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
        <div className="grid lg:grid-cols-2 gap-12 items-center">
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

            {/* Premium Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="inline-flex items-center gap-2 mb-6"
            >
              <Badge className="px-4 py-2 bg-gradient-to-r from-primary/20 to-accent/20 border-primary/30 backdrop-blur-xl">
                <Sparkles className="w-4 h-4 mr-2 animate-pulse" />
                LIMITED TIME: 40% OFF First Purchase
              </Badge>
              <Badge variant="outline" className="px-4 py-2 animate-pulse">
                <Clock className="w-4 h-4 mr-2" />
                Ends in 24:00:00
              </Badge>
            </motion.div>

            {/* Dynamic Headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-[1.1]"
            >
              Elevate Your Sound with{" "}
              <span className="relative inline-block">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={headlineIndex}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5 }}
                    className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient bg-[length:200%_auto]"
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

            {/* Description with benefits */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mb-8"
            >
              <p className="text-lg sm:text-xl text-muted-foreground mb-4 leading-relaxed">
                Join 10,000+ artists using our premium beats to create chart-topping hits. 
                Instant downloads, lifetime licenses, and exclusive stems included.
              </p>
              
              {/* Quick Benefits */}
              <div className="grid grid-cols-2 gap-3 mt-6">
                {[
                  { icon: CheckCircle, text: "Unlimited License" },
                  { icon: Download, text: "Instant Download" },
                  { icon: Shield, text: "100% Royalty Free" },
                  { icon: Headphones, text: "Studio Quality" },
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                    className="flex items-center gap-2 text-sm"
                  >
                    <item.icon className="w-4 h-4 text-primary" />
                    <span>{item.text}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* CTA Section with Email Capture */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="space-y-4"
            >
              {/* Email Capture Form */}
              <form onSubmit={handleEmailSubmit} className="flex flex-col sm:flex-row gap-3 mb-4">
                <input
                  type="email"
                  placeholder="Enter your email for free beat"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-lg bg-background/80 backdrop-blur-xl border border-primary/20 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  required
                />
                <Button type="submit" className="bg-gradient-to-r from-primary to-accent hover:opacity-90">
                  <Zap className="w-4 h-4 mr-2" />
                  Get Free Beat
                </Button>
              </form>

              {showSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-green-500/10 border border-green-500/30 text-green-500 px-4 py-2 rounded-lg text-sm"
                >
                  ✓ Success! Check your email for your free beat.
                </motion.div>
              )}

              {/* Primary CTAs */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  onClick={() => {
                    const beatsSection = document.getElementById('beats');
                    beatsSection?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="group bg-gradient-to-r from-primary to-accent hover:opacity-90 hover:scale-105 transition-all duration-300 text-base sm:text-lg px-8 py-6 shadow-xl hover:shadow-2xl hover:shadow-primary/50"
                >
                  <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                  Browse All Beats
                  <Badge className="ml-2 bg-white/20 text-white">NEW</Badge>
                </Button>
                
                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={() => navigate('/services')}
                  className="group text-base sm:text-lg px-8 py-6 border-primary/30 bg-background/60 hover:border-primary hover:bg-background/80 transition-all duration-300 hover:scale-105 backdrop-blur-md"
                >
                  <Music className="mr-2 h-5 w-5 group-hover:rotate-12 transition-transform" />
                  Custom Production
                </Button>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center gap-6 pt-6 border-t border-primary/10">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4 text-primary" />
                  Secure Checkout
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Globe className="w-4 h-4 text-primary" />
                  Worldwide License
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-4 h-4 text-primary" />
                  Join 10k+ Artists
                </div>
              </div>
            </motion.div>

            {/* Social Proof - Recent Sales Ticker */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="mt-8 p-4 bg-background/40 backdrop-blur-xl rounded-lg border border-primary/10"
            >
              <div className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-muted-foreground">
                  <strong>John D.</strong> just purchased "Midnight Trap" • 2 min ago
                </span>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Interactive Beat Player */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative"
          >
            {/* Beat Player Card */}
            <div className="bg-background/80 backdrop-blur-xl rounded-2xl border border-primary/20 p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Featured Beats</h3>
                <AudioVisualizer isPlaying={isPlaying} />
              </div>

              {/* Track List */}
              <div className="space-y-4">
                {sampleTracks.map((track, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ x: 5 }}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-lg border transition-all cursor-pointer",
                      currentTrack === index 
                        ? "bg-primary/10 border-primary/30" 
                        : "bg-background/50 border-primary/10 hover:border-primary/20"
                    )}
                    onClick={() => setCurrentTrack(index)}
                  >
                    <div className="flex items-center gap-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePlay();
                        }}
                        className="text-primary hover:scale-110 transition-transform"
                      >
                        {isPlaying && currentTrack === index ? (
                          <PauseCircle className="w-8 h-8" />
                        ) : (
                          <PlayCircle className="w-8 h-8" />
                        )}
                      </button>
                      <div>
                        <p className="font-semibold">{track.name}</p>
                        <p className="text-sm text-muted-foreground">{track.duration}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-primary">${99 - index * 10}</p>
                      <p className="text-xs text-muted-foreground">{track.plays} plays</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Player Controls */}
              <div className="mt-6 p-4 bg-primary/5 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">0:00</span>
                  <span className="text-xs text-muted-foreground">3:45</span>
                </div>
                <div className="h-2 bg-primary/20 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-primary to-accent"
                    initial={{ width: "0%" }}
                    animate={{ width: isPlaying ? "100%" : "0%" }}
                    transition={{ duration: isPlaying ? 30 : 0 }}
                  />
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-primary/10">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">500+</div>
                  <div className="text-xs text-muted-foreground">Beats</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">24/7</div>
                  <div className="text-xs text-muted-foreground">Support</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">100%</div>
                  <div className="text-xs text-muted-foreground">Quality</div>
                </div>
              </div>
            </div>

            {/* Floating testimonial */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1 }}
              className="absolute -bottom-4 -left-4 bg-background/90 backdrop-blur-xl rounded-lg p-4 border border-primary/20 shadow-xl max-w-xs"
            >
              <div className="flex gap-1 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-sm italic">"Best beats I've ever used! Got my first million streams with Astrobeats."</p>
              <p className="text-xs text-muted-foreground mt-2">- Drake Wilson, Artist</p>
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
        className="absolute top-20 right-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl"
      />
      <motion.div 
        animate={{ 
          x: [0, -100, 0],
          y: [0, 50, 0],
        }}
        transition={{ duration: 25, repeat: Infinity }}
        className="absolute bottom-20 left-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl"
      />

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-muted-foreground">Scroll to explore</span>
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <ArrowRight className="w-5 h-5 text-primary rotate-90" />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;