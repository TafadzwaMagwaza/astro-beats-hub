import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingCart, 
  Trash2, 
  Loader2, 
  ShoppingBag,
  X,
  ExternalLink,
  AlertCircle,
  Music
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  Alert,
  AlertDescription,
} from "@/components/ui/alert";
import { motion, AnimatePresence } from "framer-motion";

interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  license_id: string | null;
  created_at: string;
  products: {
    id: string;
    title: string;
    product_type: string;
    genre?: string;
    bpm?: number;
    key?: string;
    artwork_url?: string;
  } | null;
  licenses: {
    id: string;
    name: string;
    price_cents: number;
    description?: string;
  } | null;
}

const Cart = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [removingItems, setRemovingItems] = useState<Set<string>>(new Set());
  const [user, setUser] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (user) {
      loadCart();
      const unsubscribe = subscribeToCartChanges();
      return unsubscribe;
    }
  }, [user]);

  // Listen for cart updates from BeatCard component
  useEffect(() => {
    const handleCartUpdate = (event: CustomEvent) => {
      console.log('Cart updated event received:', event.detail);
      
      if (user) {
        loadCart();
        
        if (event.detail.action === 'add') {
          toast({
            title: "Item added to cart",
            description: "Your cart has been updated.",
          });
        }
      }
    };

    window.addEventListener('cartUpdated', handleCartUpdate as EventListener);

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate as EventListener);
    };
  }, [user]);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const loadCart = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // First, get all cart items
      const { data: cartData, error: cartError } = await supabase
        .from("cart_items")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (cartError) {
        console.error("Error loading cart items:", cartError);
        throw cartError;
      }

      if (!cartData || cartData.length === 0) {
        setCartItems([]);
        setLoading(false);
        return;
      }

      // Get unique product IDs and license IDs
      const productIds = [...new Set(cartData.map(item => item.product_id))];
      const licenseIds = cartData
        .map(item => item.license_id)
        .filter((id): id is string => id !== null && id !== undefined);

      // Fetch products
      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select("id, title, product_type, genre, bpm, key, artwork_url")
        .in("id", productIds);

      if (productsError) {
        console.error("Error loading products:", productsError);
        throw productsError;
      }

      // Fetch licenses (only if there are license IDs)
      let licensesData: any[] = [];
      if (licenseIds.length > 0) {
        const { data, error: licensesError } = await supabase
          .from("licenses")
          .select("id, name, price_cents, description")
          .in("id", licenseIds);

        if (licensesError) {
          console.error("Error loading licenses:", licensesError);
          // Don't throw - continue without licenses
        } else {
          licensesData = data || [];
        }
      }

      // For items without a license_id, fetch the first available license for that product
      const itemsNeedingLicenses = cartData.filter(item => !item.license_id);
      const productIdsNeedingLicenses = [...new Set(itemsNeedingLicenses.map(item => item.product_id))];
      
      let productLicensesData: any[] = [];
      if (productIdsNeedingLicenses.length > 0) {
        const { data, error: productLicensesError } = await supabase
          .from("licenses")
          .select("*")
          .in("product_id", productIdsNeedingLicenses)
          .order("price_cents", { ascending: true });

        if (productLicensesError) {
          console.error("Error loading product licenses:", productLicensesError);
        } else {
          productLicensesData = data || [];
        }
      }

      // Create maps for efficient lookup
      const productsMap = new Map(productsData?.map(p => [p.id, p]) || []);
      const licensesMap = new Map(licensesData?.map(l => [l.id, l]) || []);
      
      // Group product licenses by product_id
      const productLicensesMap = new Map<string, any>();
      productLicensesData.forEach(license => {
        if (!productLicensesMap.has(license.product_id)) {
          productLicensesMap.set(license.product_id, license);
        }
      });

      // Assemble cart items
      const items: CartItem[] = cartData
        .map(item => {
          const product = productsMap.get(item.product_id);
          
          if (!product) {
            console.warn(`Product not found for cart item ${item.id}`);
            return null;
          }

          let license = null;
          
          // If item has a license_id, get that specific license
          if (item.license_id) {
            license = licensesMap.get(item.license_id) || null;
          } 
          // Otherwise, get the cheapest license for this product
          else {
            license = productLicensesMap.get(item.product_id) || null;
          }

          if (!license) {
            console.warn(`No license found for cart item ${item.id} (product: ${product.title})`);
          }

          return {
            id: item.id,
            user_id: item.user_id,
            product_id: item.product_id,
            license_id: item.license_id,
            created_at: item.created_at,
            products: product,
            licenses: license
          };
        })
        .filter((item): item is CartItem => item !== null && item.products !== null);

      setCartItems(items);
    } catch (error) {
      console.error("Error loading cart:", error);
      toast({
        title: "Error",
        description: "Failed to load cart items.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const subscribeToCartChanges = () => {
    if (!user) return () => {};

    const subscription = supabase
      .channel("cart_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "cart_items",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          loadCart();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  const removeFromCart = async (itemId: string, productTitle: string) => {
    setRemovingItems(prev => new Set(prev).add(itemId));
    const previousItems = [...cartItems];
    setCartItems(cartItems.filter(item => item.id !== itemId));

    try {
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("id", itemId);

      if (error) throw error;

      toast({
        title: "Removed from cart",
        description: `${productTitle} has been removed.`,
      });
    } catch (error) {
      console.error("Error removing from cart:", error);
      setCartItems(previousItems);
      toast({
        title: "Error",
        description: "Failed to remove item from cart.",
        variant: "destructive",
      });
    } finally {
      setRemovingItems(prev => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }
  };

  const clearCart = async () => {
    if (!user || cartItems.length === 0) return;

    const previousItems = [...cartItems];
    setCartItems([]);
    setLoading(true);

    try {
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id);

      if (error) throw error;

      toast({
        title: "Cart cleared",
        description: "All items have been removed from your cart.",
      });
    } catch (error) {
      console.error("Error clearing cart:", error);
      setCartItems(previousItems);
      toast({
        title: "Error",
        description: "Failed to clear cart.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.licenses?.price_cents || 0;
      return total + price;
    }, 0);
  };

  const calculateTax = (subtotal: number) => {
    return Math.round(subtotal * 0.0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const tax = calculateTax(subtotal);
    return subtotal + tax;
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toFixed(2);
  };

  const handleCheckout = () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to proceed to checkout.",
        variant: "destructive",
      });
      setIsOpen(false);
      navigate("/auth");
      return;
    }

    if (cartItems.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Add items to your cart before checking out.",
      });
      return;
    }

    setIsOpen(false);
    navigate("/checkout");
  };

  const handleViewProduct = (productId: string) => {
    setIsOpen(false);
    navigate(`/beats/${productId}`);
  };

  const CartItemCard = ({ item }: { item: CartItem }) => {
    const isRemoving = removingItems.has(item.id);

    if (!item.products) {
      return null;
    }

    return (
      <motion.div
        layout
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "flex gap-3 p-3 bg-card rounded-lg border transition-all duration-300 hover:border-primary/50",
          isRemoving && "opacity-50 pointer-events-none"
        )}
      >
        {/* Thumbnail */}
        <div
          className="relative w-16 h-16 flex-shrink-0 rounded bg-gradient-to-br from-primary/20 to-accent/20 overflow-hidden cursor-pointer group"
          onClick={() => handleViewProduct(item.products!.id)}
        >
          {item.products.artwork_url ? (
            <img
              src={item.products.artwork_url}
              alt={item.products.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Music className="w-8 h-8 text-muted-foreground/40" />
            </div>
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
            <ExternalLink className="h-4 w-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <h4
            className="font-medium truncate cursor-pointer hover:text-primary transition-colors"
            onClick={() => handleViewProduct(item.products!.id)}
          >
            {item.products.title}
          </h4>
          
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            {item.licenses ? (
              <Badge variant="secondary" className="text-xs">
                {item.licenses.name}
              </Badge>
            ) : (
              <Badge variant="secondary" className="text-xs">
                Standard License
              </Badge>
            )}
            {item.products.genre && (
              <Badge variant="outline" className="text-xs">
                {item.products.genre}
              </Badge>
            )}
            {item.products.bpm && (
              <Badge variant="outline" className="text-xs">
                {item.products.bpm} BPM
              </Badge>
            )}
            {item.products.key && (
              <Badge variant="outline" className="text-xs">
                {item.products.key}
              </Badge>
            )}
          </div>

          {item.licenses?.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
              {item.licenses.description}
            </p>
          )}

          <p className="text-sm font-bold text-primary mt-2">
            {item.licenses ? (
              `$${formatPrice(item.licenses.price_cents)}`
            ) : (
              <span className="text-muted-foreground text-xs">Contact for pricing</span>
            )}
          </p>
        </div>

        {/* Remove Button */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 flex-shrink-0 hover:bg-destructive/10 hover:text-destructive"
          onClick={() => removeFromCart(item.id, item.products!.title)}
          disabled={isRemoving}
        >
          {isRemoving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
        </Button>
      </motion.div>
    );
  };

  const EmptyCart = () => (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
        <ShoppingBag className="h-10 w-10 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">Your cart is empty</h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-xs">
        Browse our collection of premium beats and sound kits to get started
      </p>
      <Button
        onClick={() => {
          setIsOpen(false);
          navigate("/");
        }}
        className="bg-gradient-to-r from-primary to-accent"
      >
        Continue Shopping
      </Button>
    </div>
  );

  const LoadingSkeleton = () => (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex gap-3 p-3 bg-card rounded-lg border animate-pulse">
          <div className="w-16 h-16 bg-muted rounded" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-muted rounded w-3/4" />
            <div className="h-3 bg-muted rounded w-1/2" />
            <div className="h-3 bg-muted rounded w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-muted-foreground hover:text-foreground transition-colors"
          aria-label={`Shopping cart with ${cartItems.length} items`}
        >
          <ShoppingCart className="h-5 w-5" />
          <AnimatePresence>
            {cartItems.length > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium"
              >
                {cartItems.length > 99 ? "99+" : cartItems.length}
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </SheetTrigger>
      
      <SheetContent className="flex flex-col w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Shopping Cart
          </SheetTitle>
          <SheetDescription>
            {loading
              ? "Loading your cart..."
              : cartItems.length === 0
              ? "Your cart is empty"
              : `${cartItems.length} item${cartItems.length !== 1 ? "s" : ""} in cart`}
          </SheetDescription>
        </SheetHeader>

        {/* Cart Items */}
        <div className="flex-1 overflow-hidden flex flex-col mt-6">
          {!user ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please{" "}
                <Button
                  variant="link"
                  className="p-0 h-auto font-semibold"
                  onClick={() => {
                    setIsOpen(false);
                    navigate("/auth");
                  }}
                >
                  sign in
                </Button>{" "}
                to view your cart.
              </AlertDescription>
            </Alert>
          ) : loading ? (
            <LoadingSkeleton />
          ) : cartItems.length === 0 ? (
            <EmptyCart />
          ) : (
            <>
              {/* Clear Cart Button */}
              <div className="flex justify-between items-center mb-3">
                <p className="text-sm text-muted-foreground">
                  {cartItems.length} item{cartItems.length !== 1 ? "s" : ""}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearCart}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8"
                >
                  <X className="h-3.5 w-3.5 mr-1" />
                  Clear All
                </Button>
              </div>

              <ScrollArea className="flex-1 -mx-6 px-6">
                <AnimatePresence mode="popLayout">
                  <div className="space-y-3 pb-4">
                    {cartItems.map((item) => (
                      <CartItemCard key={item.id} item={item} />
                    ))}
                  </div>
                </AnimatePresence>
              </ScrollArea>
            </>
          )}
        </div>

        {/* Footer with Total and Checkout */}
        {!loading && cartItems.length > 0 && user && (
          <>
            <Separator className="my-4" />
            
            <div className="space-y-3">
              {/* Price Breakdown */}
              <div className="space-y-2 text-sm bg-muted/50 rounded-lg p-4">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>${formatPrice(calculateSubtotal())}</span>
                </div>
                {calculateTax(calculateSubtotal()) > 0 && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tax</span>
                    <span>${formatPrice(calculateTax(calculateSubtotal()))}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span className="text-primary text-lg">
                    ${formatPrice(calculateTotal())}
                  </span>
                </div>
              </div>

              {/* Checkout Button */}
              <Button
                className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity shadow-lg"
                size="lg"
                onClick={handleCheckout}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Proceed to Checkout (${formatPrice(calculateTotal())})
                  </>
                )}
              </Button>

              {/* Continue Shopping */}
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setIsOpen(false)}
              >
                Continue Shopping
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default Cart;