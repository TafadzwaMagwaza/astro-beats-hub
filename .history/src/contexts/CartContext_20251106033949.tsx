import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useToast } from '@/hooks/use-toast';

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

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  loading: boolean;
  addToCart: (productId: string, licenseId: string) => Promise<boolean>;
  removeFromCart: (itemId: string) => Promise<boolean>;
  loadCart: () => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const { toast } = useToast();

  // Check authentication
  useEffect(() => {
    checkUser();
    
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (session?.user) {
        loadCart();
      } else {
        setCartItems([]);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    if (user) {
      loadCart();
    }
  };

  // Load cart items
  const loadCart = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setCartItems([]);
        return;
      }

      setLoading(true);

      // Fetch cart items
      const { data: cartData, error: cartError } = await supabase
        .from("cart_items")
        .select("*")
        .eq("user_id", user.id);

      if (cartError) throw cartError;

      if (!cartData || cartData.length === 0) {
        setCartItems([]);
        return;
      }

      // Fetch products and licenses
      const productIds = cartData.map(item => item.product_id);
      const licenseIds = cartData.map(item => item.license_id);

      const [productsResult, licensesResult] = await Promise.all([
        supabase.from("products").select("*").in("id", productIds),
        supabase.from("licenses").select("*").in("id", licenseIds)
      ]);

      if (productsResult.error) throw productsResult.error;
      if (licensesResult.error) throw licensesResult.error;

      // Create maps for lookup
      const productsMap = new Map(productsResult.data?.map(p => [p.id, p]) || []);
      const licensesMap = new Map(licensesResult.data?.map(l => [l.id, l]) || []);

      // Assemble cart items
      const items: CartItem[] = cartData.map(item => {
        const product = productsMap.get(item.product_id);
        const license = licensesMap.get(item.license_id);

        return {
          id: item.id,
          product_id: item.product_id,
          license_id: item.license_id,
          created_at: item.created_at,
          user_id: item.user_id,
          products: product as Product,
          licenses: license as License,
        };
      }).filter(item => item.products && item.licenses);

      setCartItems(items);
    } catch (error: any) {
      console.error("Error loading cart:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Add to cart
  const addToCart = async (productId: string, licenseId: string): Promise<boolean> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to add items to your cart.",
          variant: "destructive",
        });
        return false;
      }

      // Check if item already exists in cart
      const existingItem = cartItems.find(
        item => item.product_id === productId && item.license_id === licenseId
      );

      if (existingItem) {
        toast({
          title: "Already in Cart",
          description: "This item is already in your cart.",
          variant: "destructive",
        });
        return false;
      }

      // Optimistically add to UI first
      const tempId = `temp-${Date.now()}`;
      
      // Fetch product and license details for optimistic update
      const [productResult, licenseResult] = await Promise.all([
        supabase.from("products").select("*").eq("id", productId).single(),
        supabase.from("licenses").select("*").eq("id", licenseId).single()
      ]);

      if (productResult.error || licenseResult.error) {
        throw new Error("Failed to fetch item details");
      }

      const optimisticItem: CartItem = {
        id: tempId,
        product_id: productId,
        license_id: licenseId,
        created_at: new Date().toISOString(),
        user_id: user.id,
        products: productResult.data,
        licenses: licenseResult.data,
      };

      // Add to UI immediately
      setCartItems(prev => [...prev, optimisticItem]);

      // Show success toast immediately
      toast({
        title: "Added to Cart! 🛒",
        description: `${productResult.data.title} - ${licenseResult.data.name}`,
      });

      // Then add to database
      const { data: newItem, error } = await supabase
        .from("cart_items")
        .insert({
          user_id: user.id,
          product_id: productId,
          license_id: licenseId,
        })
        .select()
        .single();

      if (error) {
        // Rollback optimistic update
        setCartItems(prev => prev.filter(item => item.id !== tempId));
        throw error;
      }

      // Replace temp item with real item
      setCartItems(prev => 
        prev.map(item => 
          item.id === tempId 
            ? { ...optimisticItem, id: newItem.id } 
            : item
        )
      );

      return true;
    } catch (error: any) {
      console.error("Error adding to cart:", error);
      toast({
        title: "Failed to Add to Cart",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Remove from cart
  const removeFromCart = async (itemId: string): Promise<boolean> => {
    try {
      // Optimistically remove from UI
      const removedItem = cartItems.find(item => item.id === itemId);
      setCartItems(prev => prev.filter(item => item.id !== itemId));

      // Remove from database
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("id", itemId);

      if (error) {
        // Rollback if failed
        if (removedItem) {
          setCartItems(prev => [...prev, removedItem]);
        }
        throw error;
      }

      toast({
        title: "Removed from Cart",
        description: "Item removed successfully.",
      });

      return true;
    } catch (error: any) {
      console.error("Error removing from cart:", error);
      toast({
        title: "Failed to Remove Item",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Clear cart
  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.length;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        loading,
        addToCart,
        removeFromCart,
        loadCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};