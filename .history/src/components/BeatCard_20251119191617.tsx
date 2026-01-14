import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  Pause, 
  ShoppingCart, 
  Heart,
  Download,
  ExternalLink,
  MoreVertical,
  Share2,
  Headphones,
  Loader2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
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
  artist?: string;
  genre?: string;
  bpm?: number;
  key_signature?: string;
  price: number; // in dollars
  currency?: string; // Added this property
  imageUrl?: string;
  audioUrl?: string;
  previewUrl?: string;
  licenses?: License[];
  isFavorite?: boolean;
  plays?: number;
  onPlay?: (id: string, audioUrl?: string) => void;
  onFavoriteChange?: (id: string, isFavorite: boolean) => void;
  isCurrentlyPlaying?: boolean;
  className?: string;
}

const BeatCard = ({ 
  id, 
  title, 
  artist,
  genre, 
  bpm, 
  key_signature, 
  price,
  currency, // Added this parameter
  imageUrl,
  audioUrl,
  previewUrl,
  licenses = [],
  isFavorite: initialFavorite = false,
  plays = 0,
  onPlay,
  onFavoriteChange,
  isCurrentlyPlaying = false,
  className
}: BeatCardProps) => {
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isFavorite, setIsFavorite] = useState(initialFavorite);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showLicenseDialog, setShowLicenseDialog] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState<string>("");
  const navigate = useNavigate();
  const { toast } = useToast();

  const priceCents = Math.round(price * 100);
  
  const availableLicenses = licenses.length > 0 ? licenses : [
    { 
      id: "default", 
      name: "Basic License", 
      price_cents: priceCents, 
      description: "Standard usage rights" 
    }
  ];

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onPlay && (audioUrl || previewUrl)) {
      onPlay(id, audioUrl || previewUrl);
    } else {
      toast({
        title: "Audio not available",
        description: "Preview audio is not available for this beat.",
        variant: "destructive",
      });
    }
  };

  const performAddToCart = async (licenseId: string) => {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      console.error("Auth error:", userError);
      toast({
        title: "Authentication Required",
        description: "Please sign in to add items to cart.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    setIsAddingToCart(true);
    
    try {
      // Check if item already exists in cart
      const { data: existingItem, error: checkError } = await supabase
        .from("cart_items")
        .select("*")
        .eq("user_id", user.id)
        .eq("product_id", id)
        .maybeSingle();

      if (checkError) {
        console.error("Error checking cart:", checkError);
        if (checkError.code === "42P01") {
          throw new Error("Cart table not found. Please check your database schema.");
        }
        throw checkError;
      }

      if (existingItem) {
        toast({
          title: "Already in cart",
          description: "This item is already in your cart.",
        });
        setShowLicenseDialog(false);
        setIsAddingToCart(false);
        return;
      }

      // Prepare the insert data - ONLY including core fields
      const cartItemData: any = {
        user_id: user.id,
        product_id: id,
      };

      // Only add license_id if it's not the default placeholder
      if (licenseId && licenseId !== "default") {
        cartItemData.license_id = licenseId;
      }

      console.log("Attempting to insert cart item:", cartItemData);
      console.log("Cart items table schema - check your Supabase dashboard to see actual columns");

      const { data, error } = await supabase
        .from("cart_items")
        .insert(cartItemData)
        .select();

      if (error) {
        console.error("Cart insert error details:", {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
        });

        // Handle specific error codes
        if (error.code === "PGRST204") {
          throw new Error(`Database schema error: ${error.message}. Check that the cart_items table has the correct columns in Supabase.`);
        } else if (error.code === "23503") {
          throw new Error("Invalid product or license reference. The product may have been deleted.");
        } else if (error.code === "42501") {
          throw new Error("Permission denied. Please check your Row Level Security policies in Supabase.");
        } else if (error.code === "23505") {
          throw new Error("This item is already in your cart.");
        } else if (error.code === "42P01") {
          throw new Error("Cart table doesn't exist. Please check your database setup.");
        }
        
        throw error;
      }

      console.log("Cart item added successfully:", data);

      // Dispatch custom event to notify other components that cart was updated
      window.dispatchEvent(new CustomEvent('cartUpdated', { 
        detail: { 
          action: 'add',
          productId: id,
          licenseId: licenseId 
        } 
      }));

      toast({
        title: "Added to cart",
        description: `${title} has been added to your cart.`,
      });
      
      setShowLicenseDialog(false);
      setSelectedLicense("");

    } catch (error: any) {
      console.error("Full error adding to cart:", {
        error,
        errorCode: error?.code,
        errorMessage: error?.message,
        errorDetails: error?.details,
      });
      
      // Show a helpful message
      let errorMessage = error.message || "Failed to add item to cart.";
      
      if (error.code === "PGRST204") {
        errorMessage = "Database configuration issue. Please check the console for details about missing columns.";
      }
      
      toast({
        title: "Error adding to cart",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsAddingToCart(false);
    }
  };
  
  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (availableLicenses.length > 1) {
      setShowLicenseDialog(true);
    } else {
      performAddToCart(availableLicenses[0].id);
    }
  };

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      console.error("Auth error:", userError);
      toast({ 
        title: "Authentication Required", 
        description: "Please sign in to save favorites.", 
        variant: "destructive" 
      });
      navigate("/auth");
      return;
    }

    setFavoriteLoading(true);
    
    try {
      if (isFavorite) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("product_id", id);

        if (error) {
          console.error("Error removing favorite:", error);
          throw error;
        }

        setIsFavorite(false);
        if (onFavoriteChange) onFavoriteChange(id, false);
        toast({ title: "Removed from favorites" });
      } else {
        const { error } = await supabase
          .from("favorites")
          .insert({ 
            user_id: user.id, 
            product_id: id 
          });

        if (error) {
          console.error("Error adding favorite:", error);
          // Handle duplicate favorites gracefully
          if (error.code === "23505") {
            setIsFavorite(true);
            toast({ title: "Already in favorites" });
            return;
          }
          throw error;
        }

        setIsFavorite(true);
        if (onFavoriteChange) onFavoriteChange(id, true);
        toast({ title: "Added to favorites" });
      }
    } catch (error: any) {
      console.error("Error toggling favorite:", error);
      toast({ 
        title: "Error", 
        description: error.message || "Failed to update favorites.", 
        variant: "destructive" 
      });
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    const shareData = {
      title: title,
      text: `Check out this beat: ${title}${artist ? ` by ${artist}` : ''}`,
      url: `${window.location.origin}/beats/${id}`,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast({ title: "Shared successfully!" });
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error("Error sharing:", error);
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareData.url);
        toast({ title: "Link copied to clipboard!" });
      } catch (error) {
        console.error("Error copying to clipboard:", error);
        toast({ 
          title: "Error", 
          description: "Failed to copy link", 
          variant: "destructive" 
        });
      }
    }
  };

  const handleDownloadPreview = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!previewUrl) {
      toast({ 
        title: "Preview not available", 
        variant: "destructive" 
      });
      return;
    }

    try {
      const response = await fetch(previewUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.replace(/\s+/g, '_')}_preview.mp3`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast({ title: "Download started" });
    } catch (error) {
      console.error("Error downloading preview:", error);
      toast({ 
        title: "Download failed", 
        description: "Unable to download preview file",
        variant: "destructive" 
      });
    }
  };

  const handleViewDetails = () => {
    navigate(`/beats/${id}`);
  };

  const formatPrice = (cents: number) => (cents / 100).toFixed(2);

  return (
    <>
      <Card 
        className={cn(
          "group relative overflow-hidden bg-card border-border transition-all duration-300",
          "hover:shadow-xl hover:shadow-primary/20 hover:border-primary/50 cursor-pointer",
          className
        )}
        onClick={handleViewDetails}
      >
        <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20">
          {imageUrl && !imageError ? (
            <img 
              src={imageUrl} 
              alt={title} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
              onError={() => setImageError(true)} 
              loading="lazy" 
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Headphones className="h-16 w-16 text-muted/20" />
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
            <Button 
              size="icon" 
              className="h-14 w-14 rounded-full bg-primary hover:bg-primary/90 shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300" 
              onClick={handlePlayClick}
            >
              {isCurrentlyPlaying ? (
                <Pause className="h-6 w-6" />
              ) : (
                <Play className="h-6 w-6 ml-0.5" />
              )}
            </Button>
          </div>
          
          <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Button 
              size="icon" 
              variant="secondary" 
              className={cn(
                "h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background",
                isFavorite && "text-red-500 hover:text-red-600"
              )}
              onClick={handleToggleFavorite} 
              disabled={favoriteLoading}
            >
              {favoriteLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
              )}
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button 
                  size="icon" 
                  variant="secondary" 
                  className="h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleViewDetails}>
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleShare}>
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </DropdownMenuItem>
                {previewUrl && (
                  <DropdownMenuItem onClick={handleDownloadPreview}>
                    <Download className="mr-2 h-4 w-4" />
                    Download Preview
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          {isCurrentlyPlaying && (
            <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 rounded-full bg-primary/90 backdrop-blur-sm">
              <Headphones className="h-3 w-3 text-primary-foreground" />
              <span className="text-xs font-medium text-primary-foreground">Playing</span>
            </div>
          )}
        </div>
        
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base truncate group-hover:text-primary transition-colors">
                {title}
              </h3>
              {artist && (
                <p className="text-xs text-muted-foreground truncate">{artist}</p>
              )}
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-primary whitespace-nowrap">
                ${price.toFixed(2)}
              </div>
              {licenses.length > 1 && (
                <span className="text-[10px] text-muted-foreground">+ more</span>
              )}
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {genre && <Badge variant="secondary">{genre}</Badge>}
            {bpm && <Badge variant="outline">{bpm} BPM</Badge>}
            {key_signature && <Badge variant="outline">{key_signature}</Badge>}
          </div>
          
          <div className="flex gap-2">
            <Button 
              className="flex-1" 
              onClick={handleAddToCartClick} 
              disabled={isAddingToCart} 
              size="sm"
            >
              {isAddingToCart ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <ShoppingCart className="mr-2 h-4 w-4" />
              )}
              {isAddingToCart ? "Adding..." : "Add to Cart"}
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handlePlayClick}
            >
              {isCurrentlyPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
        
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary opacity-0 group-hover:opacity-100 transition-opacity" />
      </Card>

      <Dialog open={showLicenseDialog} onOpenChange={setShowLicenseDialog}>
        <DialogContent className="sm:max-w-md" onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Select License Type</DialogTitle>
            <DialogDescription>
              Choose a license for "{title}"
            </DialogDescription>
          </DialogHeader>
          
          <RadioGroup 
            value={selectedLicense} 
            onValueChange={setSelectedLicense} 
            className="my-4"
          >
            <div className="space-y-3">
              {availableLicenses.map((license) => (
                <div 
                  key={license.id} 
                  className={cn(
                    "flex items-start space-x-3 p-4 rounded-lg border-2 transition-colors cursor-pointer",
                    selectedLicense === license.id 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50"
                  )}
                  onClick={() => setSelectedLicense(license.id)}
                >
                  <RadioGroupItem 
                    value={license.id} 
                    id={license.id} 
                    className="mt-1" 
                  />
                  <Label 
                    htmlFor={license.id} 
                    className="flex-1 cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold">{license.name}</span>
                      <span className="text-lg font-bold text-primary">
                        ${formatPrice(license.price_cents)}
                      </span>
                    </div>
                    {license.description && (
                      <p className="text-sm text-muted-foreground">
                        {license.description}
                      </p>
                    )}
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
          
          <div className="flex gap-2 mt-4">
            <Button 
              variant="outline" 
              onClick={() => setShowLicenseDialog(false)} 
              className="flex-1"
            >
              Cancel
            </Button>
            <Button 
              onClick={() => performAddToCart(selectedLicense)} 
              disabled={!selectedLicense || isAddingToCart} 
              className="flex-1"
            >
              {isAddingToCart ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <ShoppingCart className="mr-2 h-4 w-4" />
              )}
              Add to Cart
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BeatCard;