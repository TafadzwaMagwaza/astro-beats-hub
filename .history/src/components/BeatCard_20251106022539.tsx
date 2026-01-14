import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, ShoppingCart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BeatCardProps {
  id: string;
  title: string;
  genre: string;
  bpm: number;
  key_signature: string;
  price: number;
  imageUrl: string;
}

const BeatCard = ({ id, title, genre, bpm, key_signature, price }: BeatCardProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleAddToCart = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to add items to cart.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    setLoading(true);
    try {
      const { data: license, error: licenseError } = await supabase
        .from("licenses")
        .select("id")
        .eq("product_id", id)
        .limit(1)
        .single();

      if (licenseError) throw licenseError;

      const { error } = await supabase.from("cart_items").insert({
        user_id: user.id,
        product_id: id,
        license_id: license.id,
      });

      if (error) {
        if (error.code === "23505") {
          toast({
            title: "Already in cart",
            description: "This item is already in your cart.",
          });
        } else {
          throw error;
        }
      } else {
        toast({
          title: "Added to cart",
          description: `${title} has been added to your cart.`,
        });
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast({
        title: "Error",
        description: "Failed to add item to cart.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="group overflow-hidden bg-card border-border hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(59,130,246,0.3)]">
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-6xl font-bold text-muted/20">{title[0]}</div>
        </div>
        
        <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Button
            size="icon"
            className="h-16 w-16 rounded-full bg-primary hover:bg-primary/90 shadow-lg animate-pulse-glow"
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8 ml-1" />}
          </Button>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg truncate group-hover:text-primary transition-colors">
              {title}
            </h3>
            <p className="text-sm text-muted-foreground">{genre}</p>
          </div>
          <div className="text-right ml-2">
            <div className="text-lg font-bold text-primary">${price}</div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
          <span className="px-2 py-1 rounded bg-muted">{bpm} BPM</span>
          <span className="px-2 py-1 rounded bg-muted">{key_signature}</span>
        </div>

        <Button 
          className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90"
          onClick={handleAddToCart}
          disabled={loading}
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          {loading ? "Adding..." : "Add to Cart"}
        </Button>
      </div>
    </Card>
  );
};

export default BeatCard;