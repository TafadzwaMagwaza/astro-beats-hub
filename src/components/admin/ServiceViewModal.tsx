import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { FileText, Banknote, Calendar, CheckCircle2, XCircle } from "lucide-react";

interface ServiceViewModalProps {
  service: any;
  isOpen: boolean;
  onClose: () => void;
}

export const ServiceViewModal = ({ service, isOpen, onClose }: ServiceViewModalProps) => {
  if (!service) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center justify-between pr-4">
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              {service.name}
            </DialogTitle>
            <Badge 
              variant={service.is_active ? "default" : "secondary"}
              className={service.is_active ? "bg-green-500 hover:bg-green-600" : ""}
            >
              {service.is_active ? (
                <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Active</span>
              ) : (
                <span className="flex items-center gap-1"><XCircle className="w-3 h-3" /> Inactive</span>
              )}
            </Badge>
          </div>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Price Section */}
          <div className="flex items-center p-4 border rounded-lg bg-muted/20">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary mr-4">
              <Banknote className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Base Price</p>
              <p className="text-2xl font-bold text-foreground">
                R{(service.base_price_cents / 100).toFixed(2)}
              </p>
            </div>
          </div>

          {/* Description Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <FileText className="h-4 w-4 text-muted-foreground" />
              Full Description
            </div>
            <div className="rounded-md border bg-muted/30 p-4 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap h-[200px] overflow-y-auto">
              {service.description}
            </div>
          </div>

          {/* Metadata Footer */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
             <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Created: {new Date(service.created_at).toLocaleDateString()}
             </div>
             <div className="flex items-center gap-1">
                <span className="font-mono text-[10px]">ID: {service.id.slice(0, 8)}...</span>
             </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};