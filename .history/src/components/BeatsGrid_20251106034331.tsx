// src/components/BeatsGrid.tsx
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
import { useCart } from "@/contexts/CartContext";

// Type definitions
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

// Component with explicit return type
const BeatsGrid: React.FC = () => {
  // ... rest of your BeatsGrid code stays the same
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
    keys: [],
  });
  const [user, setUser] = useState<any>(null);
  const { toast } = useToast();
  const { addToCart, cartItems } = useCart();

  // ... all your existing functions and useEffects ...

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

  const applyFiltersAndSort = () => {
    let result = [...beats];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(beat =>
        beat.title.toLowerCase().includes(query) ||
        beat.genre?.toLowerCase().includes(query)
      );
    }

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
      keys: [],
    });
    setSearchQuery("");
  };

  const isInCart = (beatId: string) => {
    return cartItems.some(item => item.product_id === beatId);
  };

  const activeFilterCount = 
    filters.genres.length + 
    filters.keys.length + 
    (filters.bpmRange ? 1 : 0);

  // ... rest of your component (LoadingSkeleton, EmptyState, render, etc.)
  
  return (
    <section id="beats" className="py-16 lg:py-24 bg-gradient-to-b from-background to-card/50">
      {/* Your existing JSX */}
    </section>
  );
};

export default BeatsGrid;