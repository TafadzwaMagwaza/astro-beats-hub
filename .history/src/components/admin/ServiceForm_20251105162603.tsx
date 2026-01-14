import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export const ServiceForm = ({ onSuccess }: { onSuccess: () => void }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    base_price_cents: "",
  });
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from('services').insert({
        name: formData.name,
        description: formData.description,
        base_price_cents: parseInt(formData.base_price_cents),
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
        base_price_cents: "",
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
    <Card>
      <CardHeader>
        <CardTitle>Add New Service</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Service Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              placeholder="e.g., Mixing & Mastering"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={4}
              placeholder="Describe the service, pricing tiers, what's included..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="base_price_cents">Base Price (cents) *</Label>
            <Input
              id="base_price_cents"
              type="number"
              value={formData.base_price_cents}
              onChange={(e) => setFormData({ ...formData, base_price_cents: e.target.value })}
              required
              placeholder="e.g., 15000 for R150/hour"
            />
            <p className="text-xs text-muted-foreground">
              Enter price in cents (e.g., 15000 = R150)
            </p>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Service
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
