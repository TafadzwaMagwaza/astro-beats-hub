import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Play,
  Sparkles,
  Music,
  Headphones,
  Star,
  Users,
  Shield,
  PauseCircle,
  PlayCircle,
  CheckCircle,
  Download,
  Clock,
  Globe,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// Audio Visualizer Component (kept but visually lighter)
const AudioVisualizer = ({ isPlaying }: { isPlaying: boolean }) => {
  return (
    <div className="flex items-center gap-1 h-6">
      {[...Array(4)].map((_, i) => (
        <motion.div
          key={i}
          className="w-1 bg-gradient-to-t from-primary to-accent rounded-full"
          animate={{
            height: isPlaying ? ["8px", "24px", "8px"] : "8px",
          }}
          transition={{
            duration: 0.6,
            repeat: isPlaying ? Infinity : 0,
            delay: i * 0.12,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

// Live Visitor Counter (unchanged)
const LiveCounter = () => {
  const [count, setCount] = useState(18);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount((prev) => {
        const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
        const newCount = prev + change;
        return Math.max(10, Math.min(29, newCount));
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="inline-flex items-center gap-2 bg-background/80 backdrop-blur-md px-4 py-2 rounded-full">
      <div className="relative">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <div className="absolute inset-0 w-2 h-2 bg-green-500 rounded-full animate-ping" />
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
  const audioRef = useRef<HTMLAudioElement | null>(null);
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
      audioUrl: "/BabyDaiz - Matisa.mp3",
    },
    {
      name: "No Relations",
      artist: "Baby Diaz",
      plays: "38k+",
      duration: "2:56",
      genre: "Hip Hop",
      price: 400,
      audioUrl: "/No Relations.mp3",
    },
    {
      name: "Wok",
      artist: "Astrobeats",
      plays: "3.1M",
      duration: "2:58",
      genre: "Drill",
      price: 79,
      audioUrl: "/Wok.mp3",
    },
  ];

  // Rotating text for dynamic headline
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const headlines = ["Pro Beats", "Hit Songs", "Your Success", "Chart Toppers"];

  useEffect(() => {
    const interval = setInterval(
      () => setHeadlineIndex((prev) => (prev + 1) % headlines.length),
      3000
    );
    return () => clearInterval(interval);
  }, []);

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  // Auto-play first track on mount (best-effort)
  useEffect(() => {
    const playAudio = async () => {
      if (audioRef.current) {
        try {
          await new Promise((resolve) => setTimeout(resolve, 500));
          await audioRef.current.play();
          setIsPlaying(true);
        } catch {
          // autoplay blocked; silently ignore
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
        audioRef.current
          .play()
          .catch(() => setIsPlaying(false));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack]);

  // Update time and duration
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration || 0);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      if (currentTrack < sampleTracks.length - 1) {
        setCurrentTrack((prev) => prev + 1);
        setIsPlaying(true);
      }
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [currentTrack, sampleTracks.length]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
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
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - bounds.left) / bounds.width;
    audio.currentTime = percent * duration;
  };

  return (
    <section
      className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-to-br from-background via-background/95 to-background/90"
      aria-label="Hero section"
    >
      {/* Subtle background image/overlay */}
      <div className="absolute inset-0 -z-10">
        {!imgError ? (
          <img
            src="/trxll.jpg"
            alt="Professional music production studio setup"
            className="w-full h-full object-cover opacity-20"
            loading="eager"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/10 via-accent/10 to-primary/5" />
        )}
        <div className="absolute inset-0 bg-gradient-to-tr from-background/95 via-background/85 to-background/95" />
      </div>

      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={sampleTracks[currentTrack].audioUrl}
        preload="auto"
      />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-12">
        <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-12 lg:gap-16 items-center">
          {/* LEFT: Copy */}
          <div className="max-w-2xl space-y-8">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <LiveCounter />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="flex flex-wrap items-center gap-3"
            >
              <Badge className="px-4 py-1.5 bg-gradient-to-r from-primary to-accent text-white border-0">
                <Sparkles className="w-4 h-4 mr-2" />
                20% OFF first purchase
              </Badge>
              <Badge
                variant="outline"
                className="px-3 py-1.5 bg-background/80 backdrop-blur border-border text-xs"
              >
                <Clock className="w-3 h-3 mr-1.5" />
                Limited time
              </Badge>
            </motion.div>

            <motion.header
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="space-y-4"
            >
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground">
                Elevate your sound with{" "}
                <span className="relative inline-block">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={headlineIndex}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.4 }}
                      className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent"
                    >
                      {headlines[headlineIndex]}
                    </motion.span>
                  </AnimatePresence>
                  <span className="absolute -inset-1 bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 blur-lg -z-10" />
                </span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-muted-foreground">
                Join <span className="text-primary font-semibold">10,000+ artists</span>{" "}
                using our premium beats to create chart-topping records. Instant
                downloads, clear licensing, and mix-ready stems included.
              </p>
            </motion.header>

            {/* Compact benefits row */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              {[
                { icon: CheckCircle, label: "Unlimited license" },
                { icon: Download, label: "Instant download" },
                { icon: Headphones, label: "Studio quality" },
              ].map((item, idx) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2 rounded-lg bg-background/70 border border-border px-3 py-2.5"
                >
                  <item.icon className="w-4 h-4 text-primary" />
                  <span className="text-xs font-medium text-foreground">
                    {item.label}
                  </span>
                </div>
              ))}
            </motion.div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.4 }}
              className="space-y-4"
            >
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  onClick={() => {
                    const beatsSection = document.getElementById("beats");
                    beatsSection?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="group bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all text-base px-7 py-6 font-semibold shadow-lg"
                >
                  <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                  Browse beats
                  <Badge className="ml-2 bg-white/15 text-white border-0 text-xs">
                    500+
                  </Badge>
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate("/services")}
                  className="text-base px-7 py-6 border-border bg-background/80 hover:bg-background font-semibold"
                >
                  <Music className="mr-2 h-5 w-5" />
                  Custom production
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-green-500" />
                  <span>Secure checkout</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-blue-500" />
                  <span>Worldwide license</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-purple-500" />
                  <span>Trusted by 10k+ artists</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500"
                  />
                ))}
                <span className="font-medium">4.9/5 average rating</span>
              </div>
            </motion.div>
          </div>

          {/* RIGHT: Compact Player */}
          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="w-full max-w-md mx-auto lg:mx-0"
          >
            <div className="rounded-2xl border border-border bg-background/95 backdrop-blur p-5 sm:p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                    Now previewing
                  </p>
                  <p className="mt-1 text-base font-semibold">
                    {sampleTracks[currentTrack].name} –{" "}
                    {sampleTracks[currentTrack].artist}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {sampleTracks[currentTrack].genre} •{" "}
                    {sampleTracks[currentTrack].duration}
                  </p>
                </div>
                <AudioVisualizer isPlaying={isPlaying} />
              </div>

              {/* Controls */}
              <div className="flex items-center gap-4">
                <button
                  onClick={togglePlay}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-background hover:bg-primary/90 transition"
                >
                  {isPlaying ? (
                    <PauseCircle className="w-7 h-7" />
                  ) : (
                    <PlayCircle className="w-7 h-7" />
                  )}
                </button>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                  <div
                    className="h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-muted"
                    onClick={handleProgressClick}
                  >
                    <div
                      className="h-full bg-gradient-to-r from-primary to-accent transition-all"
                      style={{
                        width: `${
                          duration ? (currentTime / duration) * 100 : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Track list */}
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Curated beats</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px]">
                    Tap to switch
                  </span>
                </div>
                <div className="space-y-2">
                  {sampleTracks.map((track, index) => (
                    <button
                      key={track.name}
                      type="button"
                      onClick={() => handleTrackSelect(index)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition",
                        currentTrack === index
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-primary/60 hover:bg-background/80"
                      )}
                    >
                      <div className="flex flex-col">
                        <span className="text-[13px] font-medium">
                          {track.name}
                          {track.artist && (
                            <span className="text-muted-foreground font-normal">
                              {" "}
                              – {track.artist}
                            </span>
                          )}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {track.genre} • {track.duration}
                        </span>
                      </div>
                      <div className="text-right ml-2">
                        <span className="block text-[11px] font-semibold text-primary">
                          ${track.price}
                        </span>
                        <span className="block text-[11px] text-muted-foreground">
                          {track.plays}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;