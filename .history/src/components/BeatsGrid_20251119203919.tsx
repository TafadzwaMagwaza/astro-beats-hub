import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import BeatCard from "./BeatCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Loader2,
  Music,
  RefreshCw,
  X,
  Filter
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface License {
  id: string;
  name: string;
  price_cents: number;
  description?: string;
}

interface Beat {
  id: string;
  title: string;
  genre?: string;
  bpm?: number;
  key?: string;
  artwork_url?: string;
  audio_preview_url?: string;
  created_at: string;
  licenses: License[];
}

interface Filters {
  genres: string[];
  bpmRange: [number, number] | null;
  keys: string[];
}

const ITEMS_PER_PAGE = 12;
const AVAILABLE_GENRES = ["Trap", "Hip Hop", "R&B", "Pop", "Drill", "Lo-Fi", "Jazz", "EDM"];
const AVAILABLE_KEYS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const BPM_RANGES = [
  { label: "Slow (60-90)", min: 60, max: 90 },
  { label: "Medium (90-120)", min: 90, max: 120 },
  { label: "Fast (120-150)", min: 120, max: 150 },
  { label: "Very Fast (150+)", min: 150, max: 300 },
];

const BeatsGrid = () => {
  // Data State
  const [beats, setBeats] = useState<Beat[]>([]);
  const [filteredBeats, setFilteredBeats] = useState<Beat[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  
  // UI State
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "price_low" | "price_high" | "title">("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  // Audio State
  const [currentBeatId, setCurrentBeatId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Currency State
  const [currency, setCurrency] = useState({ symbol: "R", rate: 1 });

  // Filter State
  const [filters, setFilters] = useState<Filters>({
    genres: [],
    bpmRange: null,
    keys: [],
  });
  
  const [user, setUser] = useState<any>(null);
  const { toast } = useToast();

  // Initial Load & Currency Check
  useEffect(() => {
    checkUser();
    fetchBeats();
    detectLocation();
    
    // Cleanup audio on unmount
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (user) {
      fetchFavorites();
    }
  }, [user]);

  useEffect(() => {
    applyFiltersAndSort();
  }, [beats, searchQuery, sortBy, filters]);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  // Detect Location for Currency
  const detectLocation = () => {
    try {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      // If timezone is South Africa
      if (timeZone === "Africa/Johannesburg") {
        setCurrency({ symbol: "R", rate: 1 });
      } else {
        // Default to USD for everyone else
        // Approx exchange rate: 1 ZAR = 0.055 USD (Customize this rate as needed)
        setCurrency({ symbol: "$", rate: 0.055 });
      }
    } catch (e) {
      // Fallback to USD if detection fails
      setCurrency({ symbol: "$", rate: 0.055 });
    }
  };

  const fetchBeats = async (page = 1, append = false) => {
    try {
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const from = (page - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;

      const { data, error } = await supabase
        .from("products")
        .select(`
          id,
          title,
          genre,
          bpm,
          key,
          artwork_url,
          audio_preview_url,
          created_at,
          licenses (
            id,
            name,
            price_cents,
            description
          )
        `)
        .eq("product_type", "beat")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;

      const newBeats = (data || []) as Beat[];
      setBeats(append ? [...beats, ...newBeats] : newBeats);
      setHasMore(newBeats.length === ITEMS_PER_PAGE);
      
      if (page === 1) {
        setCurrentPage(1);
      }
    } catch (error) {
      console.error("Error fetching beats:", error);
      toast({
        title: "Error",
        description: "Failed to load beats. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const fetchFavorites = async () => {
    if (!user) return;
    try {
      const { data } = await supabase
        .from("favorites")
        .select("product_id")
        .eq("user_id", user.id);

      if (data) {
        setFavorites(new Set(data.map((f: any) => f.product_id)));
      }
    } catch (error) {
      console.log("Favorites feature not available yet");
    }
  };

  // --- AUDIO LOGIC ---
  const handlePlay = (id: string, audioUrl?: string) => {
    if (!audioUrl) {
      toast({
        title: "No Audio",
        description: "This beat doesn't have a preview available.",
        variant: "destructive",
      });
      return;
    }

    // If clicking the currently playing track
    if (currentBeatId === id) {
      if (isPlaying) {
        audioRef.current?.pause();
        setIsPlaying(false);
      } else {
        audioRef.current?.play();
        setIsPlaying(true);
      }
      return;
    }

    // If clicking a new track
    if (audioRef.current) {
      audioRef.current.pause();
    }

    // Create new audio instance
    const audio = new Audio(audioUrl);
    audioRef.current = audio;
    
    audio.play().catch(error => {
      console.error("Playback error:", error);
      toast({
        title: "Playback Error",
        description: "Could not play audio file.",
        variant: "destructive"
      });
    });

    setCurrentBeatId(id);
    setIsPlaying(true);

    // Reset state when track ends
    audio.onended = () => {
      setIsPlaying(false);
    };
  };

  const applyFiltersAndSort = () => {
    let result = [...beats];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(beat =>
        beat.title.toLowerCase().includes(query) ||
        beat.genre?.toLowerCase().includes(query)
      );
    }

    // Filters
    if (filters.genres.length > 0) {
      result = result.filter(beat =>
        beat.genre && filters.genres.includes(beat.genre)
      );
    }
    if (filters.bpmRange) {
      result = result.filter(beat =>
        beat.bpm &&
        beat.bpm >= filters.bpmRange![0] &&
        beat.bpm <= filters.bpmRange![1]
      );
    }
    if (filters.keys.length > 0) {
      result = result.filter(beat =>
        beat.key && filters.keys.some(k => beat.key?.includes(k))
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "oldest":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "price_low": {
          const minA = a.licenses.length > 0 ? Math.min(...a.licenses.map(l => l.price_cents)) : 0;
          const minB = b.licenses.length > 0 ? Math.min(...b.licenses.map(l => l.price_cents)) : 0;
          return minA - minB;
        }
        case "price_high": {
          const maxA = a.licenses.length > 0 ? Math.max(...a.licenses.map(l => l.price_cents)) : 0;
          const maxB = b.licenses.length > 0 ? Math.max(...b.licenses.map(l => l.price_cents)) : 0;
          return maxB - maxA;
        }
        case "title":
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    setFilteredBeats(result);
  };

  // --- Event Handlers ---
  const handleLoadMore = () => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    fetchBeats(nextPage, true);
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    setSearchQuery("");
    clearFilters();
    fetchBeats(1, false);
    if (user) fetchFavorites();
  };

  const handleFavoriteChange = (id: string, isFavorite: boolean) => {
    setFavorites(prev => {
      const next = new Set(prev);
      isFavorite ? next.add(id) : next.delete(id);
      return next;
    });
  };

  const toggleGenreFilter = (genre: string) => {
    setFilters(prev => ({
      ...prev,
      genres: prev.genres.includes(genre)
        ? prev.genres.filter(g => g !== genre)
        : [...prev.genres, genre]
    }));
  };

  const toggleKeyFilter = (key: string) => {
    setFilters(prev => ({
      ...prev,
      keys: prev.keys.includes(key)
        ? prev.keys.filter(k => k !== key)
        : [...prev.keys, key]
    }));
  };

  const setBpmRange = (min: number, max: number) => {
    setFilters(prev => ({ ...prev, bpmRange: [min, max] }));
  };

  const clearFilters = () => {
    setFilters({ genres: [], bpmRange: null, keys: [] });
    setSearchQuery("");
  };

  const activeFilterCount = 
    filters.genres.length + 
    filters.keys.length + 
    (filters.bpmRange ? 1 : 0);

  // --- Render Helpers ---
  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="animate-pulse border rounded-xl p-4 space-y-3">
          <div className="aspect-square bg-muted rounded-lg" />
          <div className="h-4 bg-muted rounded w-3/4" />
          <div className="h-3 bg-muted rounded w-1/2" />
        </div>
      ))}
    </div>
  );

  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center py-16 px-4 border-2 border-dashed rounded-xl bg-muted/30">
      <div className="w-20 h-20 rounded-full bg-background border shadow-sm flex items-center justify-center mb-4">
        <Music className="h-10 w-10 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-2">No beats found</h3>
      <p className="text-muted-foreground text-center mb-6 max-w-md">
        {searchQuery || activeFilterCount > 0
          ? "We couldn't find any tracks matching your filters."
          : "No beats have been uploaded yet. Check back soon!"}
      </p>
      {(searchQuery || activeFilterCount > 0) && (
        <Button onClick={clearFilters} variant="secondary">
          <X className="mr-2 h-4 w-4" />
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <section id="beats" className="py-16 lg:py-24 min-h-screen">
      <div className="container mx-auto px-4">
        
        {/* Header Area */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-2">
              Latest Releases
            </h2>
            <p className="text-muted-foreground text-lg">
              Premium production-ready instrumentals.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="h-8 px-3 text-sm">
              {filteredBeats.length} Beats
            </Badge>
            <Button
              variant="outline"
              size="icon"
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            </Button>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="sticky top-[70px] z-30 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-4 mb-8 border-b">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by title or genre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              {/* Sort */}
              <Select value={sortBy} onValueChange={(value: typeof sortBy) => setSortBy(value)}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="price_low">Price: Low to High</SelectItem>
                  <SelectItem value="price_high">Price: High to Low</SelectItem>
                  <SelectItem value="title">Title: A to Z</SelectItem>
                </SelectContent>
              </Select>

              {/* Filters Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant={activeFilterCount > 0 ? "default" : "outline"}>
                    <Filter className="mr-2 h-4 w-4" />
                    Filters
                    {activeFilterCount > 0 && (
                      <Badge variant="secondary" className="ml-2 h-5 px-1.5 bg-white/20 text-white">
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 max-h-[400px] overflow-y-auto">
                  <DropdownMenuLabel>Genre</DropdownMenuLabel>
                  {AVAILABLE_GENRES.map((genre) => (
                    <DropdownMenuCheckboxItem
                      key={genre}
                      checked={filters.genres.includes(genre)}
                      onCheckedChange={() => toggleGenreFilter(genre)}
                    >
                      {genre}
                    </DropdownMenuCheckboxItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>BPM Range</DropdownMenuLabel>
                  {BPM_RANGES.map((range) => (
                    <DropdownMenuCheckboxItem
                      key={range.label}
                      checked={filters.bpmRange?.[0] === range.min && filters.bpmRange?.[1] === range.max}
                      onCheckedChange={() => setBpmRange(range.min, range.max)}
                    >
                      {range.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Key</DropdownMenuLabel>
                  <div className="grid grid-cols-4 gap-1 p-2">
                    {AVAILABLE_KEYS.map((key) => (
                      <Button
                        key={key}
                        variant={filters.keys.includes(key) ? "default" : "outline"}
                        size="sm"
                        className="h-8 text-xs"
                        onClick={() => toggleKeyFilter(key)}
                      >
                        {key}
                      </Button>
                    ))}
                  </div>
                  {activeFilterCount > 0 && (
                    <>
                      <DropdownMenuSeparator />
                      <Button variant="ghost" size="sm" onClick={clearFilters} className="w-full mt-2">
                        <X className="mr-2 h-3 w-3" /> Clear Filters
                      </Button>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Active Filter Badges */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mt-4 animate-in fade-in slide-in-from-top-2">
              {filters.genres.map((genre) => (
                <Badge key={genre} variant="secondary" className="cursor-pointer hover:bg-destructive/10 hover:text-destructive transition-colors" onClick={() => toggleGenreFilter(genre)}>
                  {genre} <X className="ml-1 h-3 w-3" />
                </Badge>
              ))}
              {filters.keys.map((key) => (
                <Badge key={key} variant="secondary" className="cursor-pointer hover:bg-destructive/10 hover:text-destructive transition-colors" onClick={() => toggleKeyFilter(key)}>
                  Key: {key} <X className="ml-1 h-3 w-3" />
                </Badge>
              ))}
              {filters.bpmRange && (
                <Badge variant="secondary" className="cursor-pointer hover:bg-destructive/10 hover:text-destructive transition-colors" onClick={() => setFilters(prev => ({ ...prev, bpmRange: null }))}>
                  {filters.bpmRange[0]}-{filters.bpmRange[1]} BPM <X className="ml-1 h-3 w-3" />
                </Badge>
              )}
              <Button variant="ghost" size="sm" className="h-6 text-xs text-muted-foreground" onClick={clearFilters}>
                Clear all
              </Button>
            </div>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <LoadingSkeleton />
        ) : filteredBeats.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredBeats.map((beat) => {
                // Calculate price based on location
                const basePrice = (beat.licenses[0]?.price_cents || 0) / 100;
                const displayPrice = basePrice * currency.rate;

                return (
                  <BeatCard
                    key={beat.id}
                    id={beat.id}
                    title={beat.title}
                    genre={beat.genre}
                    bpm={beat.bpm}
                    key_signature={beat.key}
                    price={displayPrice}
                    currency={currency.symbol} // Pass the dynamic currency symbol
                    imageUrl={beat.artwork_url}
                    audioUrl={beat.audio_preview_url}
                    previewUrl={beat.audio_preview_url}
                    licenses={beat.licenses}
                    isFavorite={favorites.has(beat.id)}
                    onPlay={handlePlay}
                    onFavoriteChange={handleFavoriteChange}
                    isCurrentlyPlaying={currentBeatId === beat.id && isPlaying}
                  />
                );
              })}
            </div>

            {hasMore && !searchQuery && activeFilterCount === 0 && (
              <div className="flex justify-center pt-8">
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="min-w-[200px]"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading more...
                    </>
                  ) : (
                    "Load More Beats"
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default BeatsGrid;