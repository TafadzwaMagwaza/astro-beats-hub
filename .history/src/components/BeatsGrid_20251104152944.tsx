import { useState, useEffect } from "react";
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
  SlidersHorizontal,
  Loader2,
  Music,
  RefreshCw,
  X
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
  priceRange: [number, number] | null;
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
  const [beats, setBeats] = useState<Beat[]>([]);
  const [filteredBeats, setFilteredBeats] = useState<Beat[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "price_low" | "price_high" | "title">("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({
    genres: [],
    bpmRange: null,
    priceRange: null,
    keys: [],
  });
  const [user, setUser] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    checkUser();
    fetchBeats();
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
      // Use raw query to check if table exists and handle gracefully
      const { data, error } = await supabase.rpc('get_user_favorites', {
        user_id_input: user.id
      }).catch(() => ({ data: null, error: null }));

      if (data) {
        setFavorites(new Set(data.map((f: any) => f.product_id)));
      }
    } catch (error) {
      // Silently fail if favorites table doesn't exist yet
      console.log("Favorites feature not available yet");
    }
  };

  const applyFiltersAndSort = () => {
    let result = [...beats];

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(beat =>
        beat.title.toLowerCase().includes(query) ||
        beat.genre?.toLowerCase().includes(query)
      );
    }

    // Apply genre filter
    if (filters.genres.length > 0) {
      result = result.filter(beat =>
        beat.genre && filters.genres.includes(beat.genre)
      );
    }

    // Apply BPM filter
    if (filters.bpmRange) {
      result = result.filter(beat =>
        beat.bpm &&
        beat.bpm >= filters.bpmRange![0] &&
        beat.bpm <= filters.bpmRange![1]
      );
    }

    // Apply key filter
    if (filters.keys.length > 0) {
      result = result.filter(beat =>
        beat.key && filters.keys.some(k => beat.key?.includes(k))
      );
    }

    // Apply price filter
    if (filters.priceRange && filters.priceRange[0] > 0) {
      result = result.filter(beat => {
        if (!beat.licenses || beat.licenses.length === 0) return false;
        const minPrice = Math.min(...beat.licenses.map(l => l.price_cents));
        return minPrice >= filters.priceRange![0] && minPrice <= filters.priceRange![1];
      });
    }

    // Apply sorting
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

  const handleLoadMore = () => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    fetchBeats(nextPage, true);
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    fetchBeats(1, false);
    if (user) {
      fetchFavorites();
    }
  };

  const handlePlay = (id: string, audioUrl?: string) => {
    setCurrentlyPlaying(currentlyPlaying === id ? null : id);
    // Integrate with your global audio player here
  };

  const handleFavoriteChange = (id: string, isFavorite: boolean) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (isFavorite) {
        next.add(id);
      } else {
        next.delete(id);
      }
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
    setFilters(prev => ({
      ...prev,
      bpmRange: [min, max]
    }));
  };

  const clearFilters = () => {
    setFilters({
      genres: [],
      bpmRange: null,
      priceRange: null,
      keys: [],
    });
    setSearchQuery("");
  };

  const activeFilterCount = 
    filters.genres.length + 
    filters.keys.length + 
    (filters.bpmRange ? 1 : 0) + 
    (filters.priceRange ? 1 : 0);

  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-square bg-muted rounded-lg mb-4" />
          <div className="h-4 bg-muted rounded w-3/4 mb-2" />
          <div className="h-3 bg-muted rounded w-1/2" />
        </div>
      ))}
    </div>
  );

  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
        <Music className="h-10 w-10 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-2">No beats found</h3>
      <p className="text-muted-foreground text-center mb-6 max-w-md">
        {searchQuery || activeFilterCount > 0
          ? "Try adjusting your filters or search query"
          : "No beats available at the moment"}
      </p>
      {(searchQuery || activeFilterCount > 0) && (
        <Button onClick={clearFilters} variant="outline">
          <X className="mr-2 h-4 w-4" />
          Clear Filters
        </Button>
      )}
    </div>
  );

  return (
    <section id="beats" className="py-16 lg:py-24 bg-gradient-to-b from-background to-card/50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-12 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
                Latest Beats
              </h2>
              <p className="text-muted-foreground">
                Premium production-ready instrumentals
                {filteredBeats.length > 0 && ` • ${filteredBeats.length} beats`}
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handleRefresh}
                disabled={loading}
                className="border-primary/30 hover:border-primary hover:bg-primary/10"
                aria-label="Refresh beats"
              >
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search beats by title or genre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Sort */}
            <Select value={sortBy} onValueChange={(value: typeof sortBy) => setSortBy(value)}>
              <SelectTrigger className="w-full lg:w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="price_low">Price: Low to High</SelectItem>
                <SelectItem value="price_high">Price: High to Low</SelectItem>
                <SelectItem value="title">Title: A to Z</SelectItem>
              </SelectContent>
            </Select>

            {/* Filters */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "border-primary/30 hover:border-primary hover:bg-primary/10",
                    activeFilterCount > 0 && "border-primary bg-primary/10"
                  )}
                >
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  Filters
                  {activeFilterCount > 0 && (
                    <Badge variant="secondary" className="ml-2 h-5 px-1.5">
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                {/* Genres */}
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

                {/* BPM */}
                <DropdownMenuLabel>BPM Range</DropdownMenuLabel>
                {BPM_RANGES.map((range) => (
                  <DropdownMenuCheckboxItem
                    key={range.label}
                    checked={
                      filters.bpmRange?.[0] === range.min &&
                      filters.bpmRange?.[1] === range.max
                    }
                    onCheckedChange={() => setBpmRange(range.min, range.max)}
                  >
                    {range.label}
                  </DropdownMenuCheckboxItem>
                ))}

                <DropdownMenuSeparator />

                {/* Keys */}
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
                    <div className="p-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearFilters}
                        className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <X className="mr-2 h-3 w-3" />
                        Clear All Filters
                      </Button>
                    </div>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Active Filters Display */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {filters.genres.map((genre) => (
                <Badge
                  key={genre}
                  variant="secondary"
                  className="cursor-pointer hover:bg-secondary/80"
                  onClick={() => toggleGenreFilter(genre)}
                >
                  {genre}
                  <X className="ml-1 h-3 w-3" />
                </Badge>
              ))}
              {filters.keys.map((key) => (
                <Badge
                  key={key}
                  variant="secondary"
                  className="cursor-pointer hover:bg-secondary/80"
                  onClick={() => toggleKeyFilter(key)}
                >
                  Key: {key}
                  <X className="ml-1 h-3 w-3" />
                </Badge>
              ))}
              {filters.bpmRange && (
                <Badge
                  variant="secondary"
                  className="cursor-pointer hover:bg-secondary/80"
                  onClick={() => setFilters(prev => ({ ...prev, bpmRange: null }))}
                >
                  {filters.bpmRange[0]}-{filters.bpmRange[1]} BPM
                  <X className="ml-1 h-3 w-3" />
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Beats Grid */}
        {loading ? (
          <LoadingSkeleton />
        ) : filteredBeats.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
              {filteredBeats.map((beat, index) => (
                <div
                  key={beat.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <BeatCard
                    id={beat.id}
                    title={beat.title}
                    genre={beat.genre}
                    bpm={beat.bpm}
                    key_signature={beat.key}
                    price={(beat.licenses[0]?.price_cents || 0) / 100}
                    imageUrl={beat.artwork_url}
                    audioUrl={beat.audio_preview_url}
                    previewUrl={beat.audio_preview_url}
                    licenses={beat.licenses}
                    isFavorite={favorites.has(beat.id)}
                    onPlay={handlePlay}
                    onFavoriteChange={handleFavoriteChange}
                    isCurrentlyPlaying={currentlyPlaying === beat.id}
                  />
                </div>
              ))}
            </div>

            {/* Load More */}
            {hasMore && !searchQuery && activeFilterCount === 0 && (
              <div className="text-center animate-fade-in">
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="border-primary/30 hover:border-primary hover:bg-primary/10 min-w-[200px]"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    "Load More Beats"
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default BeatsGrid;