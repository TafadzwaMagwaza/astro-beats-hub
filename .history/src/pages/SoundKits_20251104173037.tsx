import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AudioPlayer from "@/components/AudioPlayer";
import BeatCard from "@/components/BeatCard";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";

const SoundKits = () => {
  const [kits, setKits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadKits();
  }, []);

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
      setKits(data || []);
    } catch (error) {
      console.error("Error loading kits:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <AudioPlayer />
      
      <section className="py-20 bg-gradient-to-b from-background to-card">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h1 className="text-4xl font-bold mb-2">Sound Kits</h1>
              <p className="text-muted-foreground">Premium sample packs and production tools</p>
            </div>
            <Button variant="outline" className="border-primary/30 hover:border-primary hover:bg-primary/10">
              <Filter className="mr-2 h-4 w-4" />
              Filter
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading sound kits...</p>
            </div>
          ) : kits.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No sound kits available yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {kits.map((kit) => (
                <BeatCard
                  key={kit.id}
                  id={kit.id}
                  title={kit.title}
                  genre={kit.genre || "Sound Kit"}
                  bpm={kit.bpm || 0}
                  key_signature={kit.key || "N/A"}
                  price={kit.licenses?.[0]?.price_cents ? kit.licenses[0].price_cents / 100 : 0}
                  imageUrl={kit.artwork_url || ""}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default SoundKits;