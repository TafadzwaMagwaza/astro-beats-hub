import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AudioPlayer from "@/components/AudioPlayer";
import BeatCard from "@/components/BeatCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useAudio } from "@/contexts/AudioContext"; 
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { 
  Filter, 
  Search, 
  X,
  Loader2,
  Package,
  Download,
  Music,
  Sparkles,
  TrendingUp,
  SlidersHorizontal
} from "lucide-react";
import { Slider } from "@/components/ui/slider";

// 1. Updated Interface to match your Database Column (audio_preview_url)
interface SoundKit {
  id: string;
  title: string;
  genre?: string;
  bpm?: number;
  key?: string;
  artwork_url?: string;
  description?: string;
  audio_preview_url?: string; // <--- CHANGED from preview_url to audio_preview_url
  created_at: string;
  licenses: Array<{
    id: string;
    name: string;
    price_cents: number;
  }>;
}

const SoundKits = () => {
  // Use the Audio Context hooks
  const { play, pause, currentTrack, isPlaying } = useAudio();
  
  const [kits, setKits] = useState<SoundKit[]>([]);
  const [filteredKits, setFilteredKits] = useState<SoundKit[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [priceRange, setPriceRange] = useState<number[]>([0, 500]);
  const [maxPrice, setMaxPrice] = useState(500);
  const [genres, setGenres] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadKits();
  }, []);

  useEffect(() => {
    filterAndSortKits();
  }, [kits, searchTerm, selectedGenre, sortBy, priceRange]);

  const loadKits = async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select(`
          *,
          licenses(*)
        `)
        .eq("product_type", "sound_kit")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      const kitsData = data || [];
      setKits(kitsData);
      
      // Extract unique genres
      const uniqueGenres = Array.from(
        new Set(kitsData.map(kit => kit.genre).filter(Boolean))
      ) as string[];
      setGenres(uniqueGenres);

      // Calculate max price
      const prices = kitsData.flatMap(kit => 
        kit.licenses?.map(l => l.price_cents / 100) || [0]
      );
      const max = Math.max(...prices, 500);
      setMaxPrice(Math.ceil(max / 10) * 10);
      setPriceRange([0, Math.ceil(max / 10) * 10]);

    } catch (error) {
      console.error("Error loading kits:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = (id: string, audioUrl?: string) => {
    const kitToPlay = kits.find((k) => k.id === id);
    // Pass the correct URL property here as well for safety
    const urlToPlay = audioUrl || kitToPlay?.audio_preview_url;

    if (!kitToPlay || !urlToPlay) return;

    if (currentTrack?.id === id && isPlaying) {
      pause();
    } else {
      play({
        id: kitToPlay.id,
        title: kitToPlay.title,
        artist: "Sound Kit", 
        audioUrl: urlToPlay,
        imageUrl: kitToPlay.artwork_url,
        price: kitToPlay.licenses?.[0]?.price_cents ? kitToPlay.licenses[0].price_cents / 100 : 0
      });
    }
  };

  const filterAndSortKits = () => {
    let filtered = [...kits];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(kit =>
        kit.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        kit.genre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        kit.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Genre filter
    if (selectedGenre && selectedGenre !== "all") {
      filtered = filtered.filter(kit => kit.genre === selectedGenre);
    }

    // Price filter
    filtered = filtered.filter(kit => {
      const minPrice = kit.licenses?.[0]?.price_cents / 100 || 0;
      return minPrice >= priceRange[0] && minPrice <= priceRange[1];
    });

    // Sorting
    switch (sortBy) {
      case "newest":
        filtered.sort((a, b) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        break;
      case "oldest":
        filtered.sort((a, b) => 
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
        break;
      case "price-low":
        filtered.sort((a, b) => {
          const priceA = a.licenses?.[0]?.price_cents || 0;
          const priceB = b.licenses?.[0]?.price_cents || 0;
          return priceA - priceB;
        });
        break;
      case "price-high":
        filtered.sort((a, b) => {
          const priceA = a.licenses?.[0]?.price_cents || 0;
          const priceB = b.licenses?.[0]?.price_cents || 0;
          return priceB - priceA;
        });
        break;
      case "name-az":
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "name-za":
        filtered.sort((a, b) => b.title.localeCompare(a.title));
        break;
    }

    setFilteredKits(filtered);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedGenre("all");
    setSortBy("newest");
    setPriceRange([0, maxPrice]);
  };

  const hasActiveFilters = 
    searchTerm !== "" || 
    selectedGenre !== "all" || 
    priceRange[0] !== 0 || 
    priceRange[1] !== maxPrice;

  const FilterPanel = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="text-sm font-semibold mb-2 block">Search</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search sound kits..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Genre Filter */}
      <div>
        <label className="text-sm font-semibold mb-2 block">Genre</label>
        <Select value={selectedGenre} onValueChange={setSelectedGenre}>
          <SelectTrigger>
            <SelectValue placeholder="All Genres" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Genres</SelectItem>
            {genres.map(genre => (
              <SelectItem key={genre} value={genre}>
                {genre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Sort By */}
      <div>
        <label className="text-sm font-semibold mb-2 block">Sort By</label>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="oldest">Oldest First</SelectItem>
            <SelectItem value="price-low">Price: Low to High</SelectItem>
            <SelectItem value="price-high">Price: High to Low</SelectItem>
            <SelectItem value="name-az">Name: A to Z</SelectItem>
            <SelectItem value="name-za">Name: Z to A</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Price Range */}
      <div>
        <label className="text-sm font-semibold mb-2 block">
          Price Range: ${priceRange[0]} - ${priceRange[1]}
        </label>
        <Slider
          min={0}
          max={maxPrice}
          step={10}
          value={priceRange}
          onValueChange={setPriceRange}
          className="mt-4"
        />
      </div>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          onClick={clearFilters}
          className="w-full"
        >
          <X className="w-4 h-4 mr-2" />
          Clear All Filters
        </Button>
      )}
    </div>
  );

  const StatsBar = () => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Package className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{filteredKits.length}</p>
              <p className="text-xs text-muted-foreground">Sound Kits</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
              <Music className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{genres.length}</p>
              <p className="text-xs text-muted-foreground">Genres</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
              <Download className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">Instant</p>
              <p className="text-xs text-muted-foreground">Download</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">Premium</p>
              <p className="text-xs text-muted-foreground">Quality</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <AudioPlayer />
      
      <section className="py-20 bg-gradient-to-b from-background to-card">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl md:text-5xl font-bold">Sound Kits</h1>
                  <Badge variant="secondary" className="text-sm">
                    {filteredKits.length}
                  </Badge>
                </div>
                <p className="text-muted-foreground text-lg">
                  Premium sample packs and production tools for your next hit
                </p>
              </div>

              {/* Mobile Filter Button */}
              <Sheet open={showFilters} onOpenChange={setShowFilters}>
                <SheetTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="border-primary/30 hover:border-primary hover:bg-primary/10 md:hidden"
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Filters
                    {hasActiveFilters && (
                      <Badge variant="default" className="ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center">
                        !
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left">
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                      <SlidersHorizontal className="w-5 h-5" />
                      Filters
                    </SheetTitle>
                    <SheetDescription>
                      Refine your search for the perfect sound kit
                    </SheetDescription>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterPanel />
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Stats Bar */}
            <StatsBar />

            {/* Active Filters Display */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="text-sm text-muted-foreground">Active filters:</span>
                {searchTerm && (
                  <Badge variant="secondary" className="gap-1">
                    Search: {searchTerm}
                    <button onClick={() => setSearchTerm("")}>
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                )}
                {selectedGenre !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    Genre: {selectedGenre}
                    <button onClick={() => setSelectedGenre("all")}>
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                )}
                {(priceRange[0] !== 0 || priceRange[1] !== maxPrice) && (
                  <Badge variant="secondary" className="gap-1">
                    ${priceRange[0]} - ${priceRange[1]}
                    <button onClick={() => setPriceRange([0, maxPrice])}>
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                )}
              </div>
            )}
          </motion.div>

          <div className="flex gap-8">
            {/* Desktop Sidebar Filters */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="hidden md:block w-64 flex-shrink-0"
            >
              <Card className="sticky top-24">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-6">
                    <SlidersHorizontal className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold text-lg">Filters</h3>
                  </div>
                  <FilterPanel />
                </CardContent>
              </Card>
            </motion.div>

            {/* Main Content */}
            <div className="flex-1">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">Loading sound kits...</p>
                </div>
              ) : filteredKits.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-20"
                >
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Package className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No sound kits found</h3>
                  <p className="text-muted-foreground mb-6">
                    {hasActiveFilters 
                      ? "Try adjusting your filters to see more results" 
                      : "No sound kits available yet. Check back soon!"}
                  </p>
                  {hasActiveFilters && (
                    <Button onClick={clearFilters} variant="outline">
                      <X className="w-4 h-4 mr-2" />
                      Clear Filters
                    </Button>
                  )}
                </motion.div>
              ) : (
                <>
                  {/* Results Count and Sort (Mobile) */}
                  <div className="flex items-center justify-between mb-6 md:hidden">
                    <p className="text-sm text-muted-foreground">
                      {filteredKits.length} {filteredKits.length === 1 ? 'kit' : 'kits'} found
                    </p>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-[180px]">
                        <TrendingUp className="w-4 h-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="newest">Newest First</SelectItem>
                        <SelectItem value="oldest">Oldest First</SelectItem>
                        <SelectItem value="price-low">Price: Low to High</SelectItem>
                        <SelectItem value="price-high">Price: High to Low</SelectItem>
                        <SelectItem value="name-az">Name: A to Z</SelectItem>
                        <SelectItem value="name-za">Name: Z to A</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Grid */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6"
                  >
                    <AnimatePresence mode="popLayout">
                      {filteredKits.map((kit, index) => (
                        <motion.div
                          key={kit.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ delay: index * 0.05 }}
                          layout
                        >
                          <BeatCard
                            id={kit.id}
                            title={kit.title}
                            genre={kit.genre || "Sound Kit"}
                            bpm={kit.bpm || 0}
                            key_signature={kit.key || "N/A"}
                            price={kit.licenses?.[0]?.price_cents ? kit.licenses[0].price_cents / 100 : 0}
                            imageUrl={kit.artwork_url || ""}
                            
                            // 2. Update the Component Render here
                            // We map 'kit.audio_preview_url' from the DB to 'audioUrl' in BeatCard
                            audioUrl={kit.audio_preview_url || ""} 
                            
                            onPlay={handlePlay} 
                            isCurrentlyPlaying={currentTrack?.id === kit.id && isPlaying} 
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default SoundKits;