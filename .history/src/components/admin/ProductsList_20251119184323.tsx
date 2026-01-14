import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, Eye, MoreHorizontal, Music, ImageIcon, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ProductViewModal } from "./ProductViewModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const ProductsList = ({ refresh }: { refresh: number }) => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadProducts();
  }, [refresh]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*, licenses(*)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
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

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Product deleted successfully",
      });
      loadProducts();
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
        <p>Loading your library...</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <Music className="h-12 w-12 mb-4 text-muted-foreground/50" />
          <h3 className="text-lg font-medium text-foreground">No products yet</h3>
          <p className="text-sm">Upload your first beat or kit above to get started.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-[80px]">Artwork</TableHead>
                <TableHead className="min-w-[200px]">Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Info</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id} className="group">
                  {/* Artwork Column */}
                  <TableCell>
                    <div className="h-12 w-12 rounded-md overflow-hidden bg-muted border flex items-center justify-center">
                      {product.artwork_url ? (
                        <img 
                          src={product.artwork_url} 
                          alt={product.title} 
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="h-5 w-5 text-muted-foreground/50" />
                      )}
                    </div>
                  </TableCell>

                  {/* Title Column */}
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold text-base">{product.title}</span>
                      <span className="text-xs text-muted-foreground line-clamp-1">
                        {product.description || "No description"}
                      </span>
                    </div>
                  </TableCell>

                  {/* Type Column */}
                  <TableCell>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                      {product.product_type.replace('_', ' ')}
                    </span>
                  </TableCell>

                  {/* Info (BPM/Key) Column */}
                  <TableCell>
                    <div className="flex flex-col text-sm">
                      <span className="text-muted-foreground">
                        {product.bpm ? `${product.bpm} BPM` : '-'}
                      </span>
                      <span className="font-medium text-foreground">
                        {product.key || '-'}
                      </span>
                    </div>
                  </TableCell>

                  {/* Price Column */}
                  <TableCell className="font-mono font-medium">
                    {product.licenses?.[0]
                      ? `R${(product.licenses[0].price_cents / 100).toFixed(2)}`
                      : <span className="text-muted-foreground text-xs italic">No license</span>}
                  </TableCell>

                  {/* Status Column */}
                  <TableCell>
                    <div className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border ${
                      product.is_published 
                        ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-900 dark:text-green-400' 
                        : 'bg-gray-50 border-gray-200 text-gray-600 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400'
                    }`}>
                      {product.is_published ? (
                        <>
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse" />
                          Published
                        </>
                      ) : (
                        <>
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mr-1.5" />
                          Draft
                        </>
                      )}
                    </div>
                  </TableCell>

                  {/* Actions Column */}
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => setSelectedProduct(product)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDelete(product.id)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
      
      {selectedProduct && (
        <ProductViewModal 
          product={selectedProduct}
          isOpen={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
};