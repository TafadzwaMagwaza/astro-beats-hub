import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Upload, 
  Loader2, 
  X, 
  Image as ImageIcon, 
  Music, 
  CheckCircle2 
} from "lucide-react";

export const ProductForm = ({ onSuccess }: { onSuccess: () => void }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    product_type: "beat",
    genre: "",
    bpm: "",
    key: "",
    price_cents: "",
  });
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  // We don't strictly need audioPreview URL for the UI anymore, just the file presence
  const { toast } = useToast();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setAudioFile(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const removeAudio = () => {
    setAudioFile(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      let artworkUrl = null;
      let audioPreviewUrl = null;

      // Upload image
      if (imageFile) {
        const imageExt = imageFile.name.split('.').pop();
        const imagePath = `${crypto.randomUUID()}.${imageExt}`;
        const { error: imageError } = await supabase.storage
          .from('product-images')
          .upload(imagePath, imageFile);
        
        if (imageError) throw imageError;
        
        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(imagePath);
        artworkUrl = publicUrl;
      }

      // Upload audio
      if (audioFile) {
        const audioExt = audioFile.name.split('.').pop();
        const audioPath = `${crypto.randomUUID()}.${audioExt}`;
        const { error: audioError } = await supabase.storage
          .from('product-audio')
          .upload(audioPath, audioFile);
        
        if (audioError) throw audioError;
        
        const { data: { publicUrl } } = supabase.storage
          .from('product-audio')
          .getPublicUrl(audioPath);
        audioPreviewUrl = publicUrl;
      }

      // Create product
      const { error: productError } = await supabase
        .from('products')
        .insert({
          title: formData.title,
          description: formData.description,
          product_type: formData.product_type,
          genre: formData.genre || null,
          bpm: formData.bpm ? parseInt(formData.bpm) : null,
          key: formData.key || null,
          artwork_url: artworkUrl,
          audio_preview_url: audioPreviewUrl,
          uploader_id: user.id,
          is_published: true,
        });

      if (productError) throw productError;

      // Create default license
      const { data: product } = await supabase
        .from('products')
        .select('id')
        .eq('title', formData.title)
        .single();

      if (product) {
        await supabase.from('licenses').insert({
          product_id: product.id,
          name: 'Basic License',
          price_cents: parseInt(formData.price_cents),
          description: 'Standard usage license',
        });
      }

      toast({
        title: "Success",
        description: "Product created successfully",
      });

      // Reset Form
      setFormData({
        title: "",
        description: "",
        product_type: "beat",
        genre: "",
        bpm: "",
        key: "",
        price_cents: "",
      });
      removeImage();
      removeAudio();
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-sm border-muted">
      <CardHeader>
        <CardTitle>Add New Product</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Top Grid: Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                placeholder="Product Name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="product_type">Type *</Label>
              <Select
                value={formData.product_type}
                onValueChange={(value) => setFormData({ ...formData, product_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beat">Beat</SelectItem>
                  <SelectItem value="sample">Sample</SelectItem>
                  <SelectItem value="sound_kit">Sound Kit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="genre">Genre</Label>
              <Input
                id="genre"
                value={formData.genre}
                onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                placeholder="Hip Hop, Trap, etc."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bpm">BPM</Label>
              <Input
                id="bpm"
                type="number"
                value={formData.bpm}
                onChange={(e) => setFormData({ ...formData, bpm: e.target.value })}
                placeholder="140"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="key">Key</Label>
              <Input
                id="key"
                value={formData.key}
                onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                placeholder="C Minor"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price_cents">Price (cents) *</Label>
              <Input
                id="price_cents"
                type="number"
                value={formData.price_cents}
                onChange={(e) => setFormData({ ...formData, price_cents: e.target.value })}
                required
                placeholder="2999 ($29.99)"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="resize-none"
              placeholder="Describe your track..."
            />
          </div>

          {/* File Upload Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Artwork Image Uploader */}
            <div className="space-y-2">
              <Label>Artwork Image</Label>
              <div className={`
                relative flex items-center gap-4 p-3 border rounded-lg transition-all
                ${imagePreview ? 'bg-background border-solid' : 'bg-muted/20 border-dashed hover:bg-muted/40'}
              `}>
                {/* Thumbnail Preview */}
                <div className="shrink-0">
                  {imagePreview ? (
                    <div className="h-16 w-16 rounded-md overflow-hidden border shadow-sm relative">
                      <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
                    </div>
                  ) : (
                    <div className="h-16 w-16 rounded-md bg-muted flex items-center justify-center border">
                      <ImageIcon className="w-6 h-6 text-muted-foreground/50" />
                    </div>
                  )}
                </div>

                {/* Input / Info Area */}
                <div className="flex-1 min-w-0">
                  {imagePreview ? (
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium truncate pr-2">
                        {imageFile?.name}
                      </div>
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={removeImage}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="relative">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="absolute inset-0 opacity-0 cursor-pointer z-10 h-full"
                      />
                      <div className="text-sm font-medium">Select Image</div>
                      <div className="text-xs text-muted-foreground">Square (1:1) recommended</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Audio File Uploader */}
            <div className="space-y-2">
              <Label>Audio Preview</Label>
              <div className={`
                relative flex items-center gap-3 p-3 border rounded-lg h-[90px] transition-all
                ${audioFile ? 'bg-blue-50/50 border-blue-100 dark:bg-blue-950/10 dark:border-blue-900' : 'bg-muted/20 border-dashed hover:bg-muted/40'}
              `}>
                {/* Icon */}
                <div className={`
                  h-12 w-12 rounded-full flex items-center justify-center shrink-0
                  ${audioFile ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400' : 'bg-muted text-muted-foreground'}
                `}>
                  <Music className="w-6 h-6" />
                </div>

                {/* Input / Info Area */}
                <div className="flex-1 min-w-0">
                  {audioFile ? (
                    <div className="flex items-center justify-between">
                      <div className="space-y-1 truncate">
                        <p className="text-sm font-medium truncate text-foreground">
                          {audioFile.name}
                        </p>
                        <p className="text-xs text-green-600 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Ready
                        </p>
                      </div>
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={removeAudio}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="relative h-full flex flex-col justify-center">
                      <Input
                        type="file"
                        accept="audio/*"
                        onChange={handleAudioChange}
                        className="absolute inset-0 opacity-0 cursor-pointer z-10 h-full"
                      />
                      <div className="text-sm font-medium">Select Audio</div>
                      <div className="text-xs text-muted-foreground">MP3 or WAV preferred</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Create Product
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};