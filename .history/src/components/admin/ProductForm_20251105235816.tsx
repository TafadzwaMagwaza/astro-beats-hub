import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Loader2, X } from "lucide-react";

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
  const [audioPreview, setAudioPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const handleImageChange = (file: File | null) => {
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

  const handleAudioChange = (file: File | null) => {
    setAudioFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setAudioPreview(url);
    } else {
      if (audioPreview) URL.revokeObjectURL(audioPreview);
      setAudioPreview(null);
    }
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

      setFormData({
        title: "",
        description: "",
        product_type: "beat",
        genre: "",
        bpm: "",
        key: "",
        price_cents: "",
      });
      setImageFile(null);
      setAudioFile(null);
      setImagePreview(null);
      if (audioPreview) URL.revokeObjectURL(audioPreview);
      setAudioPreview(null);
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
    <Card>
      <CardHeader>
        <CardTitle>Add New Product</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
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
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bpm">BPM</Label>
              <Input
                id="bpm"
                type="number"
                value={formData.bpm}
                onChange={(e) => setFormData({ ...formData, bpm: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="key">Key</Label>
              <Input
                id="key"
                value={formData.key}
                onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                placeholder="e.g., C Minor"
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
                placeholder="e.g., 1500 for R15"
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
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="image">Artwork Image</Label>
              <div className="space-y-2">
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageChange(e.target.files?.[0] || null)}
                  className="cursor-pointer"
                />
                {imagePreview && (
                  <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-muted">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() => handleImageChange(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="audio">Audio Preview</Label>
              <div className="space-y-2">
                <Input
                  id="audio"
                  type="file"
                  accept="audio/*"
                  onChange={(e) => handleAudioChange(e.target.files?.[0] || null)}
                  className="cursor-pointer"
                />
                {audioPreview && (
                  <div className="space-y-2">
                    <audio 
                      controls 
                      src={audioPreview} 
                      className="w-full"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleAudioChange(null)}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Remove Audio
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Product
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
