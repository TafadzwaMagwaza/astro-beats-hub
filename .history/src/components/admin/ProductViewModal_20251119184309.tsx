import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Play, Pause } from "lucide-react";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";

interface ProductViewModalProps {
  product: any;
  isOpen: boolean;
  onClose: () => void;
}

export const ProductViewModal = ({ product, isOpen, onClose }: ProductViewModalProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{product.title}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {product.artwork_url && (
            <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-muted">
              <img 
                src={product.artwork_url} 
                alt={product.title}
                className="w-full h-full object-cover"
              />
              {product.audio_preview_url && (
                <Button
                  size="lg"
                  className="absolute bottom-4 right-4 rounded-full w-14 h-14"
                  onClick={togglePlay}
                >
                  {isPlaying ? (
                    <Pause className="h-6 w-6" />
                  ) : (
                    <Play className="h-6 w-6 ml-1" />
                  )}
                </Button>
              )}
            </div>
          )}

          {product.audio_preview_url && (
            <audio 
              ref={audioRef}
              src={product.audio_preview_url}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Type</p>
              <Badge variant="secondary" className="capitalize">
                {product.product_type}
              </Badge>
            </div>
            
            {product.genre && (
              <div>
                <p className="text-sm text-muted-foreground">Genre</p>
                <p className="font-medium">{product.genre}</p>
              </div>
            )}
            
            {product.bpm && (
              <div>
                <p className="text-sm text-muted-foreground">BPM</p>
                <p className="font-medium">{product.bpm}</p>
              </div>
            )}
            
            {product.key && (
              <div>
                <p className="text-sm text-muted-foreground">Key</p>
                <p className="font-medium">{product.key}</p>
              </div>
            )}
            
            {product.licenses?.[0] && (
              <div>
                <p className="text-sm text-muted-foreground">Price</p>
                <p className="font-medium text-lg">
                  R{(product.licenses[0].price_cents / 100).toFixed(2)}
                </p>
              </div>
            )}
            
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge variant={product.is_published ? "default" : "secondary"}>
                {product.is_published ? "Published" : "Draft"}
              </Badge>
            </div>
          </div>

          {product.description && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">Description</p>
              <p className="text-sm">{product.description}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
