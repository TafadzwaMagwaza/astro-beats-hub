import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Download, FileText, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
        
        // Try to find order by transaction_id (Stripe session ID)
        const { data: orderBySession, error: sessionError } = await supabase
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
          console.log("✅ Found order by session ID:", orderBySession);
          setOrderDetails(orderBySession);
          setLoading(false);
          return;
        }
        // If not found, try getting the most recent order (within last minute)
        const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
        
        const { data: recentOrder, error: recentError } = await supabase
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
          console.log("✅ Found recent order:", recentOrder);
          setOrderDetails(recentOrder);
          setLoading(false);
          return;
        }
        // Wait 1 second before next attempt
        await new Promise(resolve => setTimeout(resolve, 1000));
        attempts++;
      }
      // After all attempts, show error
      console.warn("❌ No order found after polling");
      setError("Order is being processed. Please check 'My Downloads' in a moment.");
      
    } catch (error: any) {
      console.error("Error loading order:", error);
      setError(error.message || "Failed to load order details");
    } finally {
      setLoading(false);
    }
  };
  const formatPrice = (cents: number) => {
    return (cents / 100).toFixed(2);
  };
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Confirming your order...</p>
          <p className="text-sm text-muted-foreground mt-2">This may take a few seconds</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 max-w-2xl">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <div className="flex gap-4 mt-6">
            <Button onClick={() => navigate("/my-downloads")} className="flex-1">
              Go to My Downloads
            </Button>
            <Button onClick={() => navigate("/")} variant="outline" className="flex-1">
              Go Home
            </Button>
          </div>
        </div>
      </div>
    );
  }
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
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                  <CardDescription>
                    Order ID: {orderDetails.id.slice(0, 8)}... • {formatDate(orderDetails.created_at)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {orderDetails.order_items?.length > 0 ? (
                    orderDetails.order_items.map((item: any, index: number) => (
                      <div key={`${item.id}-${index}`} className="flex gap-4 p-3 bg-secondary/50 rounded-lg">
                        <div className="w-16 h-16 rounded bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                          {item.products?.artwork_url ? (
                            <img
                              src={item.products.artwork_url}
                              alt={item.products.title}
                              className="w-full h-full object-cover rounded"
                            />
                          ) : (
                            <FileText className="w-8 h-8 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">{item.products?.title || "Unknown Product"}</h4>
                          <p className="text-sm text-muted-foreground">
                            {item.licenses?.name || "Standard License"}
                          </p>
                          <p className="text-sm font-bold text-primary mt-1">
                            ${formatPrice(item.price_at_purchase_cents)}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-center py-4">No items found in this order</p>
                  )}
                  <div class="border-t pt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total Paid:</span>
                      <span className="text-primary">
                        ${formatPrice(orderDetails.total_amount_cents)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  className="flex-1 bg-gradient-to-r from-primary to-accent"
                  size="lg"
                  onClick={() => navigate("/my-downloads")}
                >
                  <Download className="mr-2 h-5 w-5" />
                  Go to My Downloads
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => navigate("/")}
                >
                  Continue Shopping
                </Button>
              </div>
              <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground text-center">
                  📧 A confirmation email with your download links has been sent to your email address.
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