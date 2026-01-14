import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, Power, Briefcase, Loader2, Eye } from "lucide-react"; // Import Eye
import { useToast } from "@/hooks/use-toast";
import { ServiceViewModal } from "./ServiceViewModal"; // Import the new modal

export const ServicesList = ({ refresh }: { refresh: number }) => {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<any>(null); // Add state for modal
  const { toast } = useToast();

  useEffect(() => {
    loadServices();
  }, [refresh]);

  const loadServices = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setServices(data || []);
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

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('services')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: !currentStatus ? "Service Activated" : "Service Deactivated",
        description: `Service is now ${!currentStatus ? 'visible' : 'hidden'} to customers.`,
      });
      loadServices();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service? This action cannot be undone.')) return;

    try {
      const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Service Deleted",
        description: "The service has been removed successfully.",
      });
      loadServices();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin mb-2" />
        <p>Loading services...</p>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <Card className="border-dashed border-muted-foreground/20 shadow-none">
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <div className="p-3 rounded-full bg-muted/50 mb-4">
            <Briefcase className="h-8 w-8 opacity-50" />
          </div>
          <h3 className="text-lg font-medium text-foreground">No services yet</h3>
          <p className="text-sm max-w-xs text-center">
            Create your first service offering above to start accepting bookings.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card className="overflow-hidden border-muted/60 shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="w-[200px]">Service Name</TableHead>
                <TableHead className="min-w-[300px]">Description</TableHead>
                <TableHead className="w-[120px]">Base Price</TableHead>
                <TableHead className="w-[120px]">Status</TableHead>
                <TableHead className="text-right w-[140px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((service) => (
                <TableRow key={service.id} className="group hover:bg-muted/30 transition-colors">
                  <TableCell>
                    <span className="font-semibold text-base">{service.name}</span>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-muted-foreground line-clamp-1 max-w-md" title={service.description}>
                      {service.description}
                    </p>
                  </TableCell>
                  <TableCell className="font-mono font-medium">
                    R{(service.base_price_cents / 100).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      service.is_active 
                        ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-900 dark:text-green-400' 
                        : 'bg-gray-50 border-gray-200 text-gray-600 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${service.is_active ? 'bg-green-600 animate-pulse' : 'bg-gray-400'}`} />
                      {service.is_active ? 'Active' : 'Inactive'}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      {/* View Details Button */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => setSelectedService(service)}
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        className={`h-8 w-8 hover:bg-transparent ${service.is_active ? 'text-green-600 hover:text-green-700' : 'text-muted-foreground hover:text-foreground'}`}
                        onClick={() => handleToggleActive(service.id, service.is_active)}
                        title={service.is_active ? 'Deactivate Service' : 'Activate Service'}
                      >
                        <Power className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(service.id)}
                        title="Delete Service"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Render the Modal */}
      {selectedService && (
        <ServiceViewModal 
          service={selectedService}
          isOpen={!!selectedService}
          onClose={() => setSelectedService(null)}
        />
      )}
    </>
  );
};