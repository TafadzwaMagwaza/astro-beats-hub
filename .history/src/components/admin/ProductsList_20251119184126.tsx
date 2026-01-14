import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { 
  Music, 
  Calendar, 
  Clock, 
  FileAudio, 
  Tag, 
  Hash,
  Play,
  Pause,
  Download
} from "lucide-react";
import { useState, useRef } from "react";

interface ProductViewModalProps {
  product: any;
  isOpen: boolean;
  onClose: () => void;
}

export const ProductViewModal = ({ product, isOpen, onClose }: ProductViewModalProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  if (!product) return null;

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  // Format currency
  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
    }).format(cents / 100);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between pr-8">
            <span>Product Details</span>
            <Badge variant={product.is_published ? "default" : "secondary"}>
              {product.is_published ? "Published" : "Draft"}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mt-2">
          {/* LEFT COLUMN: Media (Artwork & Audio) */}
          <div className="md:col-span-2 space-y-4">
            {/* Artwork Card */}
            <div className="aspect-square rounded-lg border overflow-hidden bg-muted relative group">
              {product.artwork_url ? (
                <img
                  src={product.artwork_url}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <Music className="h-12 w-12 opacity-20" />
                </div>
              )}
              
              {/* Play Overlay */}
              {product.audio_preview_url && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="rounded-full h-12 w-12"
                    onClick={togglePlay}
                  >
                    {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-1" />}
                  </Button>
                </div>
              )}
            </div>

            {/* Audio Player Control */}
            {product.audio_preview_url ? (
              <div className="bg-muted/50 rounded-md p-3 flex items-center gap-3 border">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-8 w-8 shrink-0 rounded-full"
                  onClick={togglePlay}
                >
                  {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
                </Button>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">Audio Preview</p>
                  <audio 
                    ref={audioRef}
                    src={product.audio_preview_url}
                    onEnded={() => setIsPlaying(false)}
                    className="hidden"
                  />
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" asChild>
                  <a href={product.audio_preview_url} target="_blank" rel="noreferrer" download>
                    <Download className="h-3 w-3" />
                  </a>
                </Button>
              </div>
            ) : (
              <div className="p-3 text-xs text-center text-muted-foreground bg-muted/30 rounded border border-dashed">
                No audio preview uploaded
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Details */}
          <div className="md:col-span-3 space-y-6">
            
            {/* Header Info */}
            <div>
              <h2 className="text-2xl font-bold leading-tight mb-1">{product.title}</h2>
              <p className="text-sm text-muted-foreground capitalize flex items-center gap-2">
                <Tag className="h-3 w-3" />
                {product.product_type.replace('_', ' ')}
              </p>
            </div>

            <Separator />

            {/* Grid Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Music className="h-3 w-3" /> Genre
                </span>
                <p className="font-medium text-sm">{product.genre || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" /> BPM
                </span>
                <p className="font-medium text-sm">{product.bpm || "-"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Hash className="h-3 w-3" /> Key
                </span>
                <p className="font-medium text-sm">{product.key || "-"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Created
                </span>
                <p className="font-medium text-sm">
                  {new Date(product.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* License / Price Box */}
            <div className="bg-primary/5 rounded-lg p-4 border border-primary/10">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Standard License</span>
                <span className="text-lg font-bold text-primary">
                  {product.licenses?.[0] 
                    ? formatPrice(product.licenses[0].price_cents)
                    : "Free / Not Set"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {product.licenses?.[0]?.description || "Standard usage rights."}
              </p>
            </div>

            {/* Description */}
            {product.description && (
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase text-muted-foreground">Description</span>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};