import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Loader2, 
  Briefcase, 
  Banknote, 
  FileText, 
  Plus,
  Sparkles
} from "lucide-react";

export const ServiceForm = ({ onSuccess }: { onSuccess: () => void }) => {
  const [loading, setLoading] = useState(false);
  
  // We use 'displayPrice' for the input (Rands), but save as 'cents'
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    displayPrice: "", 
  });
  
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.displayPrice || !formData.description) {
      toast({
        title: "Missing fields",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Convert Rands to Cents (e.g., 150.00 -> 15000)
      const priceInCents = Math.round(parseFloat(formData.displayPrice) * 100);

      const { error } = await supabase.from('services').insert({
        name: formData.name,
        description: formData.description,
        base_price_cents: priceInCents,
        is_active: true,
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Service created successfully",
      });

      setFormData({
        name: "",
        description: "",
        displayPrice: "",
      });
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
    <Card className="border-muted/60 shadow-sm">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <CardTitle>Add New Service</CardTitle>
            <CardDescription>Create a service offering like Mixing or Mastering.</CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Top Row: Name and Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2 text-muted-foreground">
                <Briefcase className="w-4 h-4" />
                Service Name
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="e.g. Professional Mixing"
                className="font-medium"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" className="flex items-center gap-2 text-muted-foreground">
                <Banknote className="w-4 h-4" />
                Starting Price (R)
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">R</span>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.displayPrice}
                  onChange={(e) => setFormData({ ...formData, displayPrice: e.target.value })}
                  required
                  placeholder="0.00"
                  className="pl-7 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Description Area */}
          <div className="space-y-2">
            <Label htmlFor="description" className="flex items-center gap-2 text-muted-foreground">
              <FileText className="w-4 h-4" />
              Description & Deliverables
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={4}
              className="resize-none"
              placeholder="Describe what the artist gets. E.g., 'Includes MP3 and WAV master, 2 revisions included...'"
            />
            <p className="text-xs text-muted-foreground text-right">
              {formData.description.length} characters
            </p>
          </div>

          <Button type="submit" disabled={loading} className="w-full md:w-auto md:ml-auto flex items-center gap-2">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {loading ? "Creating..." : "Create Service"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};