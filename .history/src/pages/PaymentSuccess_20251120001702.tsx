import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { CheckCircle2, Download, FileText, Loader2, AlertCircle, ArrowRight, Home } from "lucide-react";
import { motion } from "framer-motion";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [error, setError] = useState<string>("");
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (!sessionId) {
      navigate("/");
      return;
    }
    loadOrderDetails();
  }, [sessionId]);

  const loadOrderDetails = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate("/auth");
        return;
      }

      // Poll for the order (webhook might take a few seconds to process)
      let attempts = 0;
      const maxAttempts = 10;
      
      while (attempts < maxAttempts) {
        console.log(`Attempt ${attempts + 1}: Looking for order with session_id: ${sessionId}`);
        
        const { data: orderBySession } = await supabase
          .from("orders")
          .select(`
            *,
            order_items (
              *,
              products (
                title,
                artwork_url
              ),
              licenses (
                name
              )
            )
          `)
          .eq("customer_id", user.id)
          .eq("transaction_id", sessionId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (orderBySession) {
          setOrderDetails(orderBySession);
          setLoading(false);
          return;
        }

        // Fallback: Check for recent order
        const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
        const { data: recentOrder } = await supabase
          .from("orders")
          .select(`
            *,
            order_items (
              *,
              products (
                title,
                artwork_url
              ),
              licenses (
                name
              )
            )
          `)
          .eq("customer_id", user.id)
          .gte("created_at", oneMinuteAgo)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (recentOrder) {
          setOrderDetails(recentOrder);
          setLoading(false);
          return;
        }

        await new Promise(resolve => setTimeout(resolve, 1000));
        attempts++;
      }

      console.warn("❌ No order found after polling");
      setError("Your payment was successful, but the order is still processing.");
      
    } catch (error: any) {
      console.error("Error loading order:", error);
      setError(error.message || "Failed to load order details");
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (cents: number) => (cents / 100).toFixed(2);
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // 1. LOADING STATE
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 flex flex-col items-center justify-center h-[60vh]">
          <Loader2 className="w-16 h-16 animate-spin text-primary mb-6" />
          <h2 className="text-2xl font-semibold mb-2">Finalizing Order</h2>
          <p className="text-muted-foreground">Please wait while we secure your downloads...</p>
        </div>
      </div>
    );
  }

  // 2. ERROR / PROCESSING STATE (Redesigned)
  if (error) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md"
          >
            <Card className="border-orange-200 dark:border-orange-900/50 shadow-lg">
              <CardHeader className="text-center pb-2">
                <div className="mx-auto w-16 h-16 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle className="w-8 h-8 text-orange-500" />
                </div>
                <CardTitle className="text-xl">Almost There!</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-2">
                <p className="text-muted-foreground">
                  {error}
                </p>
                <p className="text-sm text-muted-foreground bg-secondary/50 p-3 rounded-md mt-4">
                  Please check your <strong>My Downloads</strong> page in a few moments. Your files will appear there automatically.
                </p>
              </CardContent>
              <CardFooter className="flex flex-col gap-3 pt-2">
                <Button 
                  onClick={() => navigate("/my-downloads")} 
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Go to My Downloads
                </Button>
                <Button 
                  onClick={() => navigate("/")} 
                  variant="ghost" 
                  className="w-full"
                >
                  Return Home
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  // 3. SUCCESS STATE
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mb-8"
          >
            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-12 h-12 text-green-500" />
            </div>
            <h1 className="text-4xl font-bold mb-2">Payment Successful! 🎉</h1>
            <p className="text-muted-foreground text-lg">
              Thank you for your purchase. Your order has been confirmed.
            </p>
          </motion.div>

          {orderDetails && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="mb-8 border-primary/20 shadow-md">
                <CardHeader className="bg-secondary/30 border-b">
                  <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
                    <CardTitle>Order Summary</CardTitle>
                    <span className="text-sm text-muted-foreground bg-background px-3 py-1 rounded-full border">
                      ID: <span className="font-mono">{orderDetails.id.slice(0, 8)}</span>
                    </span>
                  </div>
                  <CardDescription>
                    {formatDate(orderDetails.created_at)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  {orderDetails.order_items?.length > 0 ? (
                    orderDetails.order_items.map((item: any, index: number) => (
                      <div key={`${item.id}-${index}`} className="flex gap-4 p-3 hover:bg-secondary/40 transition-colors rounded-lg border border-transparent hover:border-border/50">
                        <div className="w-16 h-16 rounded-md bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center flex-shrink-0 overflow-hidden border">
                          {item.products?.artwork_url ? (
                            <img
                              src={item.products.artwork_url}
                              alt={item.products.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FileText className="w-8 h-8 text-muted-foreground/50" />
                          )}
                        </div>
                        <div className="flex-1 flex flex-col justify-center">
                          <h4 className="font-semibold line-clamp-1">{item.products?.title || "Unknown Product"}</h4>
                          <div className="flex justify-between items-center mt-1">
                            <span className="text-xs px-2 py-0.5 rounded bg-secondary text-secondary-foreground">
                              {item.licenses?.name || "License"}
                            </span>
                            <span className="text-sm font-bold">
                              ${formatPrice(item.price_at_purchase_cents)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-center py-4">No items found in this order</p>
                  )}
                  
                  {/* --- FIX WAS APPLIED HERE --- */}
                  <div className="border-t pt-4 mt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total Paid</span>
                      <span className="text-primary">
                        ${formatPrice(orderDetails.total_amount_cents)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  className="flex-1 h-12 text-base bg-primary hover:bg-primary/90"
                  onClick={() => navigate("/my-downloads")}
                >
                  <Download className="mr-2 h-5 w-5" />
                  Go to My Downloads
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 h-12 text-base"
                  onClick={() => navigate("/")}
                >
                  <Home className="mr-2 h-5 w-5" />
                  Continue Shopping
                </Button>
              </div>
              
              <div className="mt-8 text-center">
                 <p className="text-sm text-muted-foreground">
                  📧 A receipt and download links have been sent to your email.
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
};

export default PaymentSuccess;