import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import BeatCard from "@/components/BeatCard";

function BeatsPage() {
  const [beats, setBeats] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);

  useEffect(() => {
    fetchBeats();
    fetchFavorites();
  }, []);

  const fetchBeats = async () => {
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
        licenses (
          id,
          name,
          price_cents,
          description
        )
      `)
      .eq("product_type", "beat")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (data) {
      setBeats(data);
    }
  };

  const fetchFavorites = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("favorites")
      .select("product_id")
      .eq("user_id", user.id);

    if (data) {
      setFavorites(new Set(data.map(f => f.product_id)));
    }
  };

  const handlePlay = (id: string, audioUrl?: string) => {
    setCurrentlyPlaying(currentlyPlaying === id ? null : id);
    // Integrate with your audio player here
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

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Beats</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {beats.map((beat) => (
          <BeatCard
            key={beat.id}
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
        ))}
      </div>
    </div>
  );
}

export default BeatsPage;