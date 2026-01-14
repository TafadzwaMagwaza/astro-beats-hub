import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  ShoppingCart, 
  Play, 
  Pause, 
  Heart,
  Music,
  Eye,
  Loader2,
  CheckCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface License {
  id: string;
  name: string;
  price_cents: number;
  description?: string;
}

interface BeatCardProps {
  id: string;
  title: string;
  genre?: string;
  bpm?: number;
  key_signature?: string;
  price: number;
  imageUrl?: string;
  audioUrl?: string;
  previewUrl?: string;
  licenses?: License[];
  isFavorite?: boolean;
  isCurrentlyPlaying?: boolean;
  onPlay?: (id: string, audioUrl?: string) => void;
  onFavoriteChange?: (id: string, isFavorite: boolean) => void;
}

const BeatCard = ({
  id,
  title,
  genre,
  bpm,
  key_signature,
  price,
  imageUrl,
  audioUrl,
  previewUrl,
  licenses = [],
  isFavorite = false,
  isCurrentlyPlaying = false,
  onPlay,
  onFavoriteChange,
}: BeatCardProps) => {
  const [loading, setLoading] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [showLicenseDialog, setShowLicenseDialog] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState<string | null>(null);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onPlay) {
      onPlay(id, audioUrl || previewUrl);
    }
  };

  const handleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      setFavoriteLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Sign in required",
          description: "Please sign in to save favorites.",
        });
        navigate("/auth");
        return;
      }

      if (isFavorite) {
        // Remove from favorites
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("product_id", id);

        if (error) throw error;

        if (onFavoriteChange) {
          onFavoriteChange(id, false);
        }

        toast({
          title: "Removed from favorites",
        });
      } else {
        // Add to favorites
        const { error } = await supabase
          .from("favorites")
          .insert({
            user_id: user.id,
            product_id: id,
          });

        if (error) throw error;

        if (onFavoriteChange) {
          onFavoriteChange(id, true);
        }

        toast({
          title: "Added to favorites",
        });
      }
    } catch (error: any) {
      console.error("Error updating favorites:", error);
      toast({
        title: "Error",
        description: "Failed to update favorites.",
        variant: "destructive",
      });
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleAddToCart = async (licenseId: string) => {
    try {
      setAddingToCart(true);

      // Validate license ID
      if (!licenseId || licenseId === "default" || licenseId.length !== 36) {
        toast({
          title: "Invalid License",
          description: "Please select a valid license.",
          variant: "destructive",
        });
        return;
      }

      // Check authentication
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to add items to cart.",
          variant: "destructive",
        });
        navigate("/auth");
        return;
      }

      // Check if item already exists in cart
      const { data: existingItem, error: checkError } = await supabase
        .from("cart_items")
        .select("id")
        .eq("user_id", user.id)
        .eq("product_id", id)
        .eq("license_id", licenseId)
        .maybeSingle();

      if (checkError) {
        console.error("Error checking cart:", checkError);
        throw checkError;
      }

      if (existingItem) {
        toast({
          title: "Already in Cart",
          description: "This item is already in your cart.",
        });
        setShowLicenseDialog(false);
        return;
      }

      // Add to cart
      const { data, error } = await supabase
        .from("cart_items")
        .insert({
          user_id: user.id,
          product_id: id,
          license_id: licenseId,
        })
        .select()
        .single();

      if (error) {
        console.error("Error adding to cart:", error);
        throw error;
      }

      toast({
        title: "Added to Cart! 🎉",
        description: `${title} has been added to your cart.`,
      });

      setShowLicenseDialog(false);
      setSelectedLicense(null);
    } catch (error: any) {
      console.error("Error adding to cart:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add item to cart.",
        variant: "destructive",
      });
    } finally {
      setAddingToCart(false);
    }
  };

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.stopPropagation();

    // If there are multiple licenses, show dialog
    if (licenses.length > 1) {
      setShowLicenseDialog(true);
      return;
    }

    // If there's only one license, add directly
    if (licenses.length === 1) {
      await handleAddToCart(licenses[0].id);
      return;
    }

    // No licenses available
    toast({
      title: "No Licenses Available",
      description: "This beat doesn't have any licenses configured.",
      variant: "destructive",
    });
  };

  const handleViewDetails = () => {
    navigate(`/beats/${id}`);
  };

  const displayPrice = licenses.length > 0 
    ? Math.min(...licenses.map(l => l.price_cents)) / 100 
    : price;

  return (
    <>
      <Card className="group overflow-hidden border-muted hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-primary/10 to-accent/10">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Music className="w-16 h-16 text-muted-foreground/40" />
            </div>
          )}
          
          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-all duration-300 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
            {/* Play Button */}
            {(audioUrl || previewUrl) && (
              <Button
                size="icon"
                variant="secondary"
                className="rounded-full w-12 h-12"
                onClick={handlePlay}
              >
                {isCurrentlyPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5" />
                )}
              </Button>
            )}
            
            {/* View Details */}
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full w-12 h-12"
              onClick={handleViewDetails}
            >
              <Eye className="w-5 h-5" />
            </Button>
          </div>

          {/* Favorite Button */}
          <Button
            size="icon"
            variant="secondary"
            className={cn(
              "absolute top-2 right-2 rounded-full w-9 h-9 opacity-0 group-hover:opacity-100 transition-opacity",
              isFavorite && "opacity-100"
            )}
            onClick={handleFavorite}
            disabled={favoriteLoading}
          >
            <Heart
              className={cn(
                "w-4 h-4 transition-all",
                isFavorite && "fill-red-500 text-red-500"
              )}
            />
          </Button>

          {/* Genre Badge */}
          {genre && (
            <Badge
              variant="secondary"
              className="absolute top-2 left-2 bg-background/90 backdrop-blur-sm"
            >
              {genre}
            </Badge>
          )}
        </div>

        {/* Content */}
        <CardContent className="p-4">
          <h3
            className="font-semibold text-lg mb-2 line-clamp-1 cursor-pointer hover:text-primary transition-colors"
            onClick={handleViewDetails}
          >
            {title}
          </h3>

          {/* Beat Info */}
          <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
            {bpm && <span>{bpm} BPM</span>}
            {key_signature && <span>• {key_signature}</span>}
          </div>

          {/* Price and Actions */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs text-muted-foreground">Starting at</p>
              <p className="text-2xl font-bold text-primary">
                ${displayPrice.toFixed(2)}
              </p>
            </div>

            <Button
              onClick={handleQuickAdd}
              disabled={addingToCart}
              className="bg-gradient-to-r from-primary to-accent hover:opacity-90"
            >
              {addingToCart ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Add to Cart
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* License Selection Dialog */}
      <Dialog open={showLicenseDialog} onOpenChange={setShowLicenseDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Select a License</DialogTitle>
            <DialogDescription>
              Choose the license that best fits your needs for "{title}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-4">
            {licenses.map((license) => (
              <div
                key={license.id}
                className={cn(
                  "border rounded-lg p-4 cursor-pointer transition-all",
                  selectedLicense === license.id
                    ? "border-primary bg-primary/5"
                    : "border-muted hover:border-primary/50"
                )}
                onClick={() => setSelectedLicense(license.id)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h4 className="font-semibold">{license.name}</h4>
                    {license.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {license.description}
                      </p>
                    )}
                  </div>
                  <div className="text-right ml-4">
                    <p className="font-bold text-lg text-primary">
                      ${(license.price_cents / 100).toFixed(2)}
                    </p>
                  </div>
                </div>
                
                {selectedLicense === license.id && (
                  <div className="flex items-center gap-2 text-primary text-sm mt-2">
                    <CheckCircle className="w-4 h-4" />
                    Selected
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setShowLicenseDialog(false);
                setSelectedLicense(null);
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={() => selectedLicense && handleAddToCart(selectedLicense)}
              disabled={!selectedLicense || addingToCart}
              className="flex-1 bg-gradient-to-r from-primary to-accent"
            >
              {addingToCart ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Add to Cart
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BeatCard;