import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Alert,
  AlertDescription,
} from "@/components/ui/alert";
import { 
  Loader2, 
  FileText, 
  Download, 
  CheckCircle, 
  Music,
  ShieldCheck,
  AlertCircle,
  Printer,
  Eye,
  Lock,
  Unlock
} from "lucide-react";

interface Product {
  id: string;
  title: string;
  genre?: string;
  bpm?: number;
  key?: string;
  artwork_url?: string;
}

interface License {
  id: string;
  name: string;
  price_cents: number;
  description?: string;
  is_exclusive: boolean;
  product_id: string;
  created_at: string;
}

interface CartItem {
  id: string;
  product_id: string;
  license_id: string;
  created_at: string;
  user_id: string;
  products: Product;
  licenses: License;
}

const Checkout = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState<CartItem | null>(null);
  const [showLicenseDialog, setShowLicenseDialog] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      loadCart();
    }
  }, [user]);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to continue with checkout.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }
    setUser(user);
  };

  const loadCart = async () => {
    try {
      const { data: cartData, error: cartError } = await supabase
        .from("cart_items")
        .select("*")
        .eq("user_id", user.id);

      if (cartError) throw cartError;
      
      if (!cartData || cartData.length === 0) {
        toast({
          title: "Cart is Empty",
          description: "Add items to your cart before checking out.",
        });
        navigate("/");
        return;
      }

      // Fetch products and licenses separately
      const productIds = cartData.map(item => item.product_id);
      const licenseIds = cartData.map(item => item.license_id);

      const [productsResult, licensesResult] = await Promise.all([
        supabase.from("products").select("*").in("id", productIds),
        supabase.from("licenses").select("*").in("id", licenseIds)
      ]);

      if (productsResult.error) throw productsResult.error;
      if (licensesResult.error) throw licensesResult.error;

      // Map the data together
      const items: CartItem[] = cartData.map(item => {
        const product = productsResult.data?.find(p => p.id === item.product_id);
        const license = licensesResult.data?.find(l => l.id === item.license_id);

        if (!product || !license) {
          throw new Error("Missing product or license data");
        }

        return {
          id: item.id,
          product_id: item.product_id,
          license_id: item.license_id,
          created_at: item.created_at,
          user_id: item.user_id,
          products: {
            id: product.id,
            title: product.title,
            genre: product.genre,
            bpm: product.bpm,
            key: product.key,
            artwork_url: product.artwork_url,
          },
          licenses: {
            id: license.id,
            name: license.name,
            price_cents: license.price_cents,
            description: license.description,
            is_exclusive: license.is_exclusive,
            product_id: license.product_id,
            created_at: license.created_at,
          }
        };
      });

      setCartItems(items);
    } catch (error: any) {
      console.error("Error loading cart:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load cart items.",
        variant: "destructive",
      });
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      return total + (item.licenses.price_cents || 0);
    }, 0);
  };

  const calculateTax = () => {
    return 0;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toFixed(2);
  };

  const getLicenseDetails = (licenseName: string, isExclusive: boolean) => {
    if (isExclusive) {
      return {
        type: "Exclusive Rights",
        features: [
          "Exclusive ownership of the beat",
          "Beat removed from store permanently",
          "MP3, WAV, and Tracked-Out Stems",
          "UNLIMITED usage rights",
          "Full commercial rights",
          "Formal contract signed"
        ],
        restrictions: [
          "Producer retains 50% publishing rights",
          "Must credit: 'Prod. by Trxll Da Kid'",
          "No resale or transfer permitted"
        ]
      };
    }

    const name = licenseName.toLowerCase();
    
    if (name.includes("mp3") || name.includes("basic") || name.includes("starter")) {
      return {
        type: "MP3 Lease (The Starter)",
        features: [
          "1 High-Quality MP3 file (320kbps)",
          "One 'astro' producer tag at beginning",
          "Up to 2,500 sales/downloads",
          "Up to 100,000 audio streams",
          "1 non-monetized music video",
          "Non-profit live performances",
          "Non-Exclusive Rights"
        ],
        restrictions: [
          "Must credit: 'Prod. by Trxll Da Kid'",
          "50% publishing rights retained by producer",
          "No Content ID registration allowed",
          "No resale or transfer permitted"
        ]
      };
    } else if (name.includes("wav") || name.includes("standard") || name.includes("professional")) {
      return {
        type: "WAV Lease (The Professional Standard)",
        features: [
          "High-Quality MP3 + WAV file (24-bit)",
          "Tag-free beat",
          "Up to 10,000 sales/downloads",
          "Up to 750,000 audio streams",
          "1 monetized music video",
          "Online radio + 2 terrestrial stations",
          "Paid live performances",
          "Non-Exclusive Rights"
        ],
        restrictions: [
          "Must credit: 'Prod. by Trxll Da Kid'",
          "50% publishing rights retained by producer",
          "No Content ID registration allowed",
          "No resale or transfer permitted"
        ]
      };
    } else if (name.includes("stem") || name.includes("unlimited") || name.includes("premium") || name.includes("pro")) {
      return {
        type: "Unlimited Stems Lease (The Industry Pro)",
        features: [
          "MP3, WAV, and Tracked-Out Stems",
          "Tag-free beat",
          "UNLIMITED sales/downloads",
          "UNLIMITED audio streams",
          "UNLIMITED monetized music videos",
          "UNLIMITED broadcasting rights",
          "UNLIMITED paid performances",
          "Non-Exclusive Rights"
        ],
        restrictions: [
          "Must credit: 'Prod. by Trxll Da Kid'",
          "50% publishing rights retained by producer",
          "No Content ID registration allowed",
          "No resale or transfer permitted"
        ]
      };
    }
    
    return {
      type: "Standard License",
      features: ["Digital files included", "Standard usage rights"],
      restrictions: ["Subject to license terms"]
    };
  };

  const handlePrintLicense = () => {
    window.open("/Non-Exclusive MP3 Lease (Contract Preview Only) License Agreement.pdf", "_blank");
  };

  const handleDownloadLicense = () => {
    const link = document.createElement("a");
    link.href = "/Non-Exclusive MP3 Lease (Contract Preview Only) License Agreement.pdf";
    link.download = "License_Agreement.pdf";
    link.click();
  };

  const handlePayment = async () => {
    if (!agreedToTerms) {
      toast({
        title: "Agreement Required",
        description: "Please agree to the terms and conditions to continue.",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);
    try {
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .insert({
          customer_id: user.id,
          total_amount_cents: calculateTotal(),
          status: "completed",
          payment_gateway: "stripe",
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = cartItems.map(item => ({
        order_id: orderData.id,
        product_id: item.product_id,
        license_id: item.license_id,
        price_at_purchase_cents: item.licenses.price_cents,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) throw itemsError;

      const { error: clearError } = await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id);

      if (clearError) throw clearError;

      toast({
        title: "Order Placed Successfully! 🎉",
        description: "Your beats are now available for download.",
      });
      
      navigate("/my-downloads");
    } catch (error: any) {
      console.error("Error processing payment:", error);
      toast({
        title: "Payment Failed",
        description: error.message || "Failed to process payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const LicenseReviewDialog = ({ item }: { item: CartItem }) => {
    const licenseDetails = getLicenseDetails(item.licenses.name, item.licenses.is_exclusive);
    
    return (
      <Dialog open={showLicenseDialog && selectedLicense?.id === item.id} onOpenChange={setShowLicenseDialog}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedLicense(item);
              setShowLicenseDialog(true);
            }}
          >
            <Eye className="w-4 h-4 mr-2" />
            Review License
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              License Agreement - {item.products.title}
            </DialogTitle>
            <DialogDescription>
              {licenseDetails.type}
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-[60vh] pr-4">
            <div className="space-y-6">
              {/* Beat Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Beat Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Beat Title:</span>
                    <span className="font-semibold">{item.products.title}</span>
                  </div>
                  {item.products.genre && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Genre:</span>
                      <span>{item.products.genre}</span>
                    </div>
                  )}
                  {item.products.bpm && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">BPM:</span>
                      <span>{item.products.bpm}</span>
                    </div>
                  )}
                  {item.products.key && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Key:</span>
                      <span>{item.products.key}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">License Type:</span>
                    <div className="flex gap-2">
                      <Badge variant="secondary">{item.licenses.name}</Badge>
                      {item.licenses.is_exclusive && (
                        <Badge variant="default" className="bg-gradient-to-r from-primary to-accent">
                          Exclusive
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Price:</span>
                    <span className="font-bold text-primary">
                      ${formatPrice(item.licenses.price_cents)}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* License Features */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Unlock className="w-5 h-5 text-green-500" />
                    What You Get
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {licenseDetails.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Restrictions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Lock className="w-5 h-5 text-orange-500" />
                    Terms & Restrictions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {licenseDetails.restrictions.map((restriction, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{restriction}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Legal Information */}
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="text-lg">Important Legal Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div>
                    <h4 className="font-semibold mb-2">Producer (Licensor):</h4>
                    <p className="text-muted-foreground">
                      Tatenda "Trxll Da Kid" Makumbira
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Publishing Rights:</h4>
                    <p className="text-muted-foreground">
                      The producer retains 50% of the songwriting/publishing rights. 
                      You must register the producer's share with your Performing Rights Organization (PRO).
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Mandatory Credit:</h4>
                    <p className="text-muted-foreground">
                      You must credit the producer as: <strong>"Prod. by Trxll Da Kid"</strong> on all releases.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Governing Law:</h4>
                    <p className="text-muted-foreground">
                      This agreement is governed by the laws of the Republic of South Africa.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Contact:</h4>
                    <p className="text-muted-foreground">
                      Astroboi61@gmail.com
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  By purchasing this license, you acknowledge that you have read, understood, 
                  and agree to be bound by all terms and conditions outlined above.
                </AlertDescription>
              </Alert>
            </div>
          </ScrollArea>

          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={handleDownloadLicense}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </Button>
            <Button
              variant="outline"
              onClick={handlePrintLicense}
              className="flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print License
            </Button>
            <Button onClick={() => setShowLicenseDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Loading checkout...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold mb-2">Checkout</h1>
            <p className="text-muted-foreground">Review your order and complete your purchase</p>
          </motion.div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Order Summary */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Music className="w-5 h-5" />
                    Order Summary
                  </CardTitle>
                  <CardDescription>
                    {cartItems.length} item{cartItems.length !== 1 ? "s" : ""} in your order
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {cartItems.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex gap-4 p-4 bg-secondary/50 rounded-lg"
                    >
                      <div className="w-20 h-20 rounded bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                        {item.products.artwork_url ? (
                          <img
                            src={item.products.artwork_url}
                            alt={item.products.title}
                            className="w-full h-full object-cover rounded"
                          />
                        ) : (
                          <Music className="w-8 h-8 text-muted-foreground" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-lg mb-1">{item.products.title}</h4>
                        <div className="flex flex-wrap gap-2 mb-2">
                          <Badge variant="secondary">{item.licenses.name}</Badge>
                          {item.licenses.is_exclusive && (
                            <Badge variant="default" className="bg-gradient-to-r from-primary to-accent">
                              Exclusive
                            </Badge>
                          )}
                          {item.products.genre && (
                            <Badge variant="outline">{item.products.genre}</Badge>
                          )}
                          {item.products.bpm && (
                            <Badge variant="outline">{item.products.bpm} BPM</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {item.licenses.description}
                        </p>
                        <div className="mt-3">
                          <LicenseReviewDialog item={item} />
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <p className="text-2xl font-bold text-primary">
                          ${formatPrice(item.licenses.price_cents)}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>

              {/* License Information */}
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    License Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert>
                    <FileText className="h-4 w-4" />
                    <AlertDescription>
                      Each purchase includes a comprehensive license agreement. 
                      You can review, download, and print your license agreement at any time.
                    </AlertDescription>
                  </Alert>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button
                      variant="outline"
                      onClick={handleDownloadLicense}
                      className="flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download License Template
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handlePrintLicense}
                      className="flex items-center justify-center gap-2"
                    >
                      <Printer className="w-4 h-4" />
                      Print License Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Payment Summary */}
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <Card>
                  <CardHeader>
                    <CardTitle>Payment Summary</CardTitle>
                    <CardDescription>Complete your purchase</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Subtotal:</span>
                        <span>${formatPrice(calculateSubtotal())}</span>
                      </div>
                      {calculateTax() > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Tax:</span>
                          <span>${formatPrice(calculateTax())}</span>
                        </div>
                      )}
                      <Separator />
                      <div className="flex justify-between">
                        <span className="font-bold text-lg">Total:</span>
                        <span className="text-2xl font-bold text-primary">
                          ${formatPrice(calculateTotal())}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-start gap-3 p-4 bg-secondary/50 rounded-lg">
                        <Checkbox
                          id="terms"
                          checked={agreedToTerms}
                          onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                          className="mt-1"
                        />
                        <label
                          htmlFor="terms"
                          className="text-sm leading-relaxed cursor-pointer"
                        >
                          I have reviewed and agree to the license terms and conditions, 
                          including the mandatory credit requirements and publishing split.
                        </label>
                      </div>

                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription className="text-xs">
                          By completing this purchase, you agree to credit the producer 
                          as "Prod. by Trxll Da Kid" and acknowledge the 50% publishing split.
                        </AlertDescription>
                      </Alert>
                    </div>

                    <Button 
                      className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity" 
                      size="lg"
                      onClick={handlePayment}
                      disabled={processing || !agreedToTerms}
                    >
                      {processing ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Processing Payment...
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="mr-2 h-5 w-5" />
                          Complete Purchase ${formatPrice(calculateTotal())}
                        </>
                      )}
                    </Button>

                    <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                      <Lock className="w-3 h-3" />
                      <span>Secure checkout powered by Stripe</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Checkout;