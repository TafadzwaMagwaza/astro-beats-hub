import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Play,
  Pause,
  Heart,
  ShoppingCart,
  Music,
  Loader2,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "@/contexts/CartContext";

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
  licenses: License[];
  isFavorite?: boolean;
  isInCart?: boolean;  // Added this prop
  onPlay?: (id: string, audioUrl?: string) => void;
  onFavoriteChange?: (id: string, isFavorite: boolean) => void;
  isCurrentlyPlaying?: boolean;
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
  licenses,
  isFavorite = false,
  isInCart = false,  // Added default value
  onPlay,
  onFavoriteChange,
  isCurrentlyPlaying = false,
}: BeatCardProps) => {
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlay?.(id, audioUrl || previewUrl);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFavoriteChange?.(id, !isFavorite);
  };

  const handleAddToCart = async (e: React.MouseEvent, licenseId: string) => {
    e.stopPropagation();
    setAddingToCart(licenseId);
    await addToCart(id, licenseId);
    setAddingToCart(null);
  };

  const handleCardClick = () => {
    navigate(`/beats/${id}`);
  };

  const minPrice = licenses.length > 0
    ? Math.min(...licenses.map(l => l.price_cents)) / 100
    : price;

  return (
    <Card
      className="group overflow-hidden border-primary/20 hover:border-primary/40 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-primary/10 to-accent/10">
        {/* Image */}
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="flex items-center justify-center w-full h-full">
            <Music className="w-16 h-16 text-muted-foreground/30" />
          </div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="flex gap-2">
            {/* Play Button */}
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full w-12 h-12"
              onClick={handlePlay}
            >
              {isCurrentlyPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5 ml-0.5" />
              )}
            </Button>

            {/* Favorite Button */}
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full w-12 h-12"
              onClick={handleFavorite}
            >
              <Heart
                className={cn(
                  "h-5 w-5 transition-colors",
                  isFavorite && "fill-red-500 text-red-500"
                )}
              />
            </Button>
          </div>
        </div>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
          {genre && (
            <Badge variant="secondary" className="text-xs">
              {genre}
            </Badge>
          )}
          {isInCart && (
            <Badge className="text-xs bg-green-500">
              <Check className="w-3 h-3 mr-1" />
              In Cart
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="p-4">
        {/* Title */}
        <h3 className="font-semibold text-lg mb-2 line-clamp-1 group-hover:text-primary transition-colors">
          {title}
        </h3>

        {/* Info */}
        <div className="flex items-center gap-3 text-sm text-muted-foreground mb-3">
          {bpm && <span>{bpm} BPM</span>}
          {key_signature && <span>•</span>}
          {key_signature && <span>{key_signature}</span>}
        </div>

        {/* Price and Actions */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Starting at</p>
            <p className="text-xl font-bold text-primary">
              ${minPrice.toFixed(2)}
            </p>
          </div>

          {/* Add to Cart Dropdown */}
          {licenses.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-primary to-accent hover:opacity-90"
                >
                  <ShoppingCart className="w-4 h-4 mr-1" />
                  {licenses.length > 1 ? "Licenses" : "Add"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                {licenses.map((license) => (
                  <DropdownMenuItem
                    key={license.id}
                    className="flex items-center justify-between cursor-pointer"
                    onClick={(e) => handleAddToCart(e, license.id)}
                    disabled={addingToCart === license.id}
                  >
                    <div className="flex-1">
                      <p className="font-medium">{license.name}</p>
                      {license.description && (
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {license.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      <span className="font-bold text-primary">
                        ${(license.price_cents / 100).toFixed(2)}
                      </span>
                      {addingToCart === license.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ShoppingCart className="w-4 h-4" />
                      )}
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default BeatCard;