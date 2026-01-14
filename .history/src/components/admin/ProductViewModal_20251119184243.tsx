import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  Play, 
  Pause, 
  Music, 
  Activity, 
  Hash, 
  Clock, 
  Calendar,
  Image as ImageIcon
} from "lucide-react";
import { useState, useRef } from "react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"; // Ensures accessibility for Title

interface ProductViewModalProps {
  product: any;
  isOpen: boolean;
  onClose: () => void;
}

export const ProductViewModal = ({ product, isOpen, onClose }: ProductViewModalProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  if (!product) return null;

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  // Format price safely
  const price = product.licenses?.[0]?.price_cents 
    ? (product.licenses[0].price_cents / 100).toFixed(2) 
    : "0.00";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="p-0 overflow-hidden sm:max-w-[750px] border-none shadow-2xl bg-card">
        {/* Hidden Title for Accessibility */}
        <VisuallyHidden>
            <DialogTitle>{product.title} Details</DialogTitle>
        </VisuallyHidden>

        <div className="grid grid-cols-1 sm:grid-cols-[280px_1fr]">
          
          {/* LEFT COLUMN: Media Area */}
          <div className="bg-muted/30 p-6 flex flex-col items-center justify-center border-r border-border/50 relative group">
            <div className="relative w-full aspect-square rounded-lg shadow-sm overflow-hidden bg-background border">
              {product.artwork_url ? (
                <img 
                  src={product.artwork_url} 
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground/20">
                  <ImageIcon className="w-16 h-16" />
                </div>
              )}

              {/* Overlay Play Button */}
              {product.audio_preview_url && (
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px]">
                  <Button
                    size="icon"
                    variant="secondary"
                    className="h-14 w-14 rounded-full shadow-lg scale-90 hover:scale-100 transition-transform"
                    onClick={togglePlay}
                  >
                    {isPlaying ? (
                      <Pause className="h-6 w-6 fill-current" />
                    ) : (
                      <Play className="h-6 w-6 ml-1 fill-current" />
                    )}
                  </Button>
                </div>
              )}
            </div>

            {/* Audio Element (Hidden) */}
            {product.audio_preview_url && (
              <audio 
                ref={audioRef}
                src={product.audio_preview_url}
                onEnded={() => setIsPlaying(false)}
                className="hidden"
              />
            )}

            <div className="mt-4 flex items-center gap-2">
               <Badge variant={product.is_published ? "default" : "secondary"} className="h-6">
                  {product.is_published ? "Published" : "Draft"}
               </Badge>
            </div>
          </div>

          {/* RIGHT COLUMN: Details Area */}
          <div className="p-6 flex flex-col h-full">
            
            {/* Header */}
            <div className="mb-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                    {product.product_type}
                  </p>
                  <h2 className="text-2xl font-bold tracking-tight text-foreground line-clamp-2">
                    {product.title}
                  </h2>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-primary">
                    R{price}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Standard License</div>
                </div>
              </div>
            </div>

            <Separator className="mb-5" />

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-y-4 gap-x-2 mb-6">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <Music className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">Genre</p>
                  <p className="text-sm font-medium">{product.genre || "—"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">BPM</p>
                  <p className="text-sm font-medium">{product.bpm || "—"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500">
                  <Hash className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">Key</p>
                  <p className="text-sm font-medium">{product.key || "—"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-slate-500/10 flex items-center justify-center text-slate-500">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">Created</p>
                  <p className="text-sm font-medium">
                    {new Date(product.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="flex-1 bg-muted/20 rounded-lg p-3 border border-border/50">
              <p className="text-xs font-semibold text-muted-foreground mb-1">Description</p>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap line-clamp-5">
                {product.description || "No description provided."}
              </p>
            </div>

            <div className="mt-4 flex justify-end">
              <Button variant="outline" size="sm" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
};