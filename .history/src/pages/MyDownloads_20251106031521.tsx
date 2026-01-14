import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Alert,
  AlertDescription,
} from "@/components/ui/alert";
import { 
  Download, 
  Loader2,
  Music,
  FileText,
  ShoppingBag,
  Calendar,
  DollarSign,
  Package,
  Search,
  CheckCircle,
  Shield,
  AlertCircle,
  Printer,
  Eye,
  RefreshCw
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// Type Definitions
interface Product {
  id: string;
  title: string;
  genre?: string;
  bpm?: number;
  key?: string;
  artwork_url?: string;
  audio_file_url?: string;
}

interface License {
  id: string;
  name: string;
  description?: string;
  is_exclusive: boolean;
}

interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  license_id: string;
  price_at_purchase_cents: number;
  products: Product;
  licenses: License;
}

interface Order {
  id: string;
  customer_id: string;
  total_amount_cents: number;
  status: string;
  created_at: string;
  payment_gateway?: string;
  transaction_id?: string;
  order_items: OrderItem[];
}

interface Stats {
  totalOrders: number;
  totalSpent: number;
  totalBeats: number;
}

interface StatsCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  color: string;
}

const MyDownloads = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [downloading, setDownloading] = useState<Set<string>>(new Set());
  const [stats, setStats] = useState<Stats>({
    totalOrders: 0,
    totalSpent: 0,
    totalBeats: 0,
  });
  
  const navigate = useNavigate();
  const { toast } = useToast();

  // Effects
  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  useEffect(() => {
    filterOrders();
  }, [orders, searchQuery]);

  // Authentication
  const checkAuth = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to view your downloads.",
          variant: "destructive",
        });
        navigate("/auth");
        return;
      }
      
      setUser(user);
    } catch (error) {
      console.error("Authentication error:", error);
      navigate("/auth");
    }
  };

  // Load Orders - Simplified query to avoid deep type instantiation
  const loadOrders = async () => {
    try {
      setLoading(true);

      // First, get the orders
      const { data: ordersData, error: ordersError } = await supabase
        .from("orders")
        .select("*")
        .eq("customer_id", user.id)
        .eq("status", "completed")
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      if (!ordersData || ordersData.length === 0) {
        setOrders([]);
        setStats({
          totalOrders: 0,
          totalSpent: 0,
          totalBeats: 0,
        });
        return;
      }

      // Then get the order items with products and licenses
      const orderIds = ordersData.map(order => order.id);
      
      const { data: orderItemsData, error: itemsError } = await supabase
        .from("order_items")
        .select(`
          id,
          order_id,
          product_id,
          license_id,
          price_at_purchase_cents
        `)
        .in("order_id", orderIds);

      if (itemsError) throw itemsError;

      // Get unique product and license IDs
      const productIds = [...new Set(orderItemsData?.map(item => item.product_id) || [])];
      const licenseIds = [...new Set(orderItemsData?.map(item => item.license_id) || [])];

      // Fetch products
      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select("*")
        .in("id", productIds);

      if (productsError) throw productsError;

      // Fetch licenses
      const { data: licensesData, error: licensesError } = await supabase
        .from("licenses")
        .select("*")
        .in("id", licenseIds);

      if (licensesError) throw licensesError;

      // Create maps for quick lookup
      const productsMap = new Map(productsData?.map(p => [p.id, p]) || []);
      const licensesMap = new Map(licensesData?.map(l => [l.id, l]) || []);

      // Assemble the final orders with nested data
      const assembledOrders: Order[] = ordersData.map(order => {
        const orderItems = (orderItemsData || [])
          .filter(item => item.order_id === order.id)
          .map(item => ({
            ...item,
            products: productsMap.get(item.product_id) || {} as Product,
            licenses: licensesMap.get(item.license_id) || {} as License,
          }));

        return {
          ...order,
          order_items: orderItems,
        };
      });

      setOrders(assembledOrders);

      // Calculate statistics
      const totalSpent = assembledOrders.reduce((sum, order) => sum + order.total_amount_cents, 0);
      const totalBeats = assembledOrders.reduce((sum, order) => sum + (order.order_items?.length || 0), 0);

      setStats({
        totalOrders: assembledOrders.length,
        totalSpent: totalSpent / 100,
        totalBeats,
      });

    } catch (error: any) {
      console.error("Error loading orders:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load your downloads.",
        variant: "destructive",
      });
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter Orders
  const filterOrders = () => {
    if (!searchQuery) {
      setFilteredOrders(orders);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = orders.filter(order => 
      order.id.toLowerCase().includes(query) ||
      order.order_items?.some(item => 
        item.products?.title?.toLowerCase().includes(query) ||
        item.products?.genre?.toLowerCase().includes(query) ||
        item.licenses?.name?.toLowerCase().includes(query)
      )
    );

    setFilteredOrders(filtered);
  };

  // Download Handler
  const handleDownload = async (item: OrderItem) => {
    try {
      setDownloading(prev => new Set(prev).add(item.id));

      if (item.products.audio_file_url) {
        const link = document.createElement('a');
        link.href = item.products.audio_file_url;
        link.download = `${item.products.title} - ${item.licenses.name}.mp3`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast({
          title: "Download Started! 🎵",
          description: `Downloading ${item.products.title}...`,
        });
      } else {
        toast({
          title: "File Not Available",
          description: "The download file is currently being prepared. Please contact support.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Error downloading:", error);
      toast({
        title: "Download Failed",
        description: error.message || "Failed to download file.",
        variant: "destructive",
      });
    } finally {
      setDownloading(prev => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  };

  // Print License Handler
  const handlePrintLicense = (orderId: string) => {
    window.open(`/license/${orderId}`, '_blank');
  };

  // Component: Stats Card
  const StatsCard = ({ icon: Icon, label, value, color }: StatsCardProps) => (
    <Card className="overflow-hidden">
      <CardContent className="pt-6">
        <div className="flex items-center gap-4">
          <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", color)}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  // Component: Empty State
  const EmptyState = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-16"
    >
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
        <ShoppingBag className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="text-2xl font-bold mb-2">No Purchases Yet</h3>
      <p className="text-muted-foreground mb-8 max-w-md mx-auto">
        Start building your collection with our premium beats and sound kits.
      </p>
      <Button
        size="lg"
        onClick={() => navigate("/")}
        className="bg-gradient-to-r from-primary to-accent"
      >
        <Music className="mr-2 h-5 w-5" />
        Browse Beats
      </Button>
    </motion.div>
  );

  // Component: Loading Skeleton
  const LoadingSkeleton = () => (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="animate-pulse">
          <CardHeader>
            <div className="h-6 bg-muted rounded w-1/4 mb-2" />
            <div className="h-4 bg-muted rounded w-1/6" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="h-16 bg-muted rounded" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  // Main Render
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h1 className="text-4xl font-bold mb-2">My Downloads</h1>
                <p className="text-muted-foreground">
                  Access all your purchased beats and licenses
                </p>
              </div>
              <Button
                variant="outline"
                onClick={loadOrders}
                disabled={loading}
              >
                <RefreshCw className={cn("w-4 h-4 mr-2", loading && "animate-spin")} />
                Refresh
              </Button>
            </div>

            {/* Statistics */}
            {!loading && orders.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <StatsCard
                  icon={Package}
                  label="Total Orders"
                  value={stats.totalOrders}
                  color="bg-blue-500/10 text-blue-500"
                />
                <StatsCard
                  icon={Music}
                  label="Total Beats"
                  value={stats.totalBeats}
                  color="bg-purple-500/10 text-purple-500"
                />
                <StatsCard
                  icon={DollarSign}
                  label="Total Spent"
                  value={`$${stats.totalSpent.toFixed(2)}`}
                  color="bg-green-500/10 text-green-500"
                />
              </div>
            )}

            {/* Search Bar */}
            {!loading && orders.length > 0 && (
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search your purchases..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            )}
          </motion.div>

          {/* Content Section */}
          {loading ? (
            <LoadingSkeleton />
          ) : filteredOrders.length === 0 ? (
            searchQuery ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Results Found</h3>
                  <p className="text-muted-foreground mb-4">
                    Try adjusting your search query
                  </p>
                  <Button variant="outline" onClick={() => setSearchQuery("")}>
                    Clear Search
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <EmptyState />
            )
          ) : (
            <div className="space-y-6">
              {filteredOrders.map((order, orderIndex) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: orderIndex * 0.1 }}
                >
                  <Card className="overflow-hidden border-primary/20">
                    <CardHeader className="bg-secondary/50">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                          <CardTitle className="flex items-center gap-2 mb-2">
                            <ShoppingBag className="w-5 h-5 text-primary" />
                            Order #{order.id.slice(0, 8).toUpperCase()}
                            <Badge variant="default" className="bg-green-500">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Completed
                            </Badge>
                          </CardTitle>
                          <CardDescription className="flex items-center gap-4 text-sm">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {new Date(order.created_at).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </span>
                            <span className="flex items-center gap-1">
                              <Music className="w-4 h-4" />
                              {order.order_items?.length || 0} item(s)
                            </span>
                          </CardDescription>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">
                            ${(order.total_amount_cents / 100).toFixed(2)}
                          </p>
                          <p className="text-sm text-muted-foreground">Total</p>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="pt-6">
                      <Accordion type="single" collapsible className="w-full">
                        {order.order_items?.map((item) => (
                          <AccordionItem key={item.id} value={`item-${item.id}`}>
                            <AccordionTrigger className="hover:no-underline">
                              <div className="flex items-center gap-4 flex-1 text-left">
                                {/* Artwork */}
                                <div className="w-12 h-12 rounded bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                                  {item.products?.artwork_url ? (
                                    <img
                                      src={item.products.artwork_url}
                                      alt={item.products.title}
                                      className="w-full h-full object-cover rounded"
                                    />
                                  ) : (
                                    <Music className="w-6 h-6 text-muted-foreground" />
                                  )}
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold truncate">{item.products?.title}</p>
                                  <div className="flex flex-wrap gap-2 mt-1">
                                    <Badge variant="secondary" className="text-xs">
                                      {item.licenses?.name}
                                    </Badge>
                                    {item.licenses?.is_exclusive && (
                                      <Badge variant="default" className="text-xs bg-gradient-to-r from-primary to-accent">
                                        Exclusive
                                      </Badge>
                                    )}
                                    {item.products?.genre && (
                                      <Badge variant="outline" className="text-xs">
                                        {item.products.genre}
                                      </Badge>
                                    )}
                                  </div>
                                </div>

                                {/* Price */}
                                <div className="text-right flex-shrink-0">
                                  <p className="font-bold text-primary">
                                    ${(item.price_at_purchase_cents / 100).toFixed(2)}
                                  </p>
                                </div>
                              </div>
                            </AccordionTrigger>

                            <AccordionContent>
                              <div className="pt-4 space-y-4">
                                {/* Beat Details */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-secondary/30 rounded-lg">
                                  {item.products?.bpm && (
                                    <div>
                                      <p className="text-xs text-muted-foreground">BPM</p>
                                      <p className="font-semibold">{item.products.bpm}</p>
                                    </div>
                                  )}
                                  {item.products?.key && (
                                    <div>
                                      <p className="text-xs text-muted-foreground">Key</p>
                                      <p className="font-semibold">{item.products.key}</p>
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-xs text-muted-foreground">License</p>
                                    <p className="font-semibold">{item.licenses?.name}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-muted-foreground">Type</p>
                                    <p className="font-semibold">
                                      {item.licenses?.is_exclusive ? 'Exclusive' : 'Non-Exclusive'}
                                    </p>
                                  </div>
                                </div>

                                {/* License Description */}
                                {item.licenses?.description && (
                                  <Alert>
                                    <Shield className="h-4 w-4" />
                                    <AlertDescription>
                                      {item.licenses.description}
                                    </AlertDescription>
                                  </Alert>
                                )}

                                {/* Actions */}
                                <div className="flex flex-wrap gap-3">
                                  <Button
                                    onClick={() => handleDownload(item)}
                                    disabled={downloading.has(item.id)}
                                    className="bg-gradient-to-r from-primary to-accent"
                                  >
                                    {downloading.has(item.id) ? (
                                      <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Downloading...
                                      </>
                                    ) : (
                                      <>
                                        <Download className="w-4 h-4 mr-2" />
                                        Download Files
                                      </>
                                    )}
                                  </Button>

                                  <Button
                                    variant="outline"
                                    onClick={() => handlePrintLicense(order.id)}
                                  >
                                    <FileText className="w-4 h-4 mr-2" />
                                    View License
                                  </Button>

                                  <Button
                                    variant="outline"
                                    onClick={() => navigate(`/beats/${item.product_id}`)}
                                  >
                                    <Eye className="w-4 h-4 mr-2" />
                                    View Beat
                                  </Button>
                                </div>

                                {/* Important Note */}
                                <Alert>
                                  <AlertCircle className="h-4 w-4" />
                                  <AlertDescription className="text-xs">
                                    Remember to credit: <strong>"Prod. by Trxll Da Kid"</strong> on all releases.
                                    Producer retains 50% publishing rights.
                                  </AlertDescription>
                                </Alert>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>

                      {/* Order Footer */}
                      <Separator className="my-6" />
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-muted-foreground">
                          Need help?{" "}
                          <a
                            href="mailto:Astroboi61@gmail.com"
                            className="text-primary hover:underline"
                          >
                            Contact Support
                          </a>
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handlePrintLicense(order.id)}
                        >
                          <Printer className="w-4 h-4 mr-2" />
                          Print Receipt
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default MyDownloads;