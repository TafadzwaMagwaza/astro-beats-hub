import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2023-10-16",
});

serve(async (req) => {
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

  if (!signature || !webhookSecret) {
    return new Response("Missing signature or webhook secret", { status: 400 });
  }

  try {
    const body = await req.text();
    
    // Use constructEventAsync instead of constructEvent
    const event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      webhookSecret
    );

    console.log(`Received webhook event: ${event.type}`);

    // Handle successful checkout
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      
      console.log(`Processing checkout session: ${session.id}`);
      
      // Create Supabase client with service role for database writes
      const supabaseAdmin = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
      );

      // Extract metadata
      const userId = session.metadata?.user_id;
      const cartItemsJson = session.metadata?.cart_items;
      
      if (!userId || !cartItemsJson) {
        console.error("Missing user_id or cart_items in session metadata");
        return new Response("Missing required metadata", { status: 400 });
      }

      const cartItems = JSON.parse(cartItemsJson);
      const totalAmountCents = session.amount_total || 0;

      console.log(`Creating order for user ${userId} with ${cartItems.length} items`);

      // Create the order
      const { data: order, error: orderError } = await supabaseAdmin
        .from("orders")
        .insert({
          customer_id: userId,
          total_amount_cents: totalAmountCents,
          status: "completed",
          payment_gateway: "stripe",
          transaction_id: session.id, // Use session.id instead of payment_intent
        })
        .select()
        .single();

      if (orderError) {
        console.error("Error creating order:", orderError);
        return new Response(`Error creating order: ${orderError.message}`, { 
          status: 500 
        });
      }

      console.log(`✅ Order ${order.id} created successfully`);

      // Create order items
      const orderItems = cartItems.map((item: any) => {
        const orderItem: any = {
          order_id: order.id,
          product_id: item.product_id,
          price_at_purchase_cents: item.price_cents,
        };

        // Only add license_id if it exists and is not "none"
        if (item.license_id && item.license_id !== "none") {
          orderItem.license_id = item.license_id;
        }

        return orderItem;
      });

      const { error: itemsError } = await supabaseAdmin
        .from("order_items")
        .insert(orderItems);

      if (itemsError) {
        console.error("Error creating order items:", itemsError);
        // Rollback order creation
        await supabaseAdmin.from("orders").delete().eq("id", order.id);
        return new Response(`Error creating order items: ${itemsError.message}`, { 
          status: 500 
        });
      }

      console.log(`✅ Order items created successfully`);

      // Clear the user's cart
      const { error: clearError } = await supabaseAdmin
        .from("cart_items")
        .delete()
        .eq("user_id", userId);

      if (clearError) {
        console.warn("⚠️ Error clearing cart (non-critical):", clearError);
      } else {
        console.log(`✅ Cart cleared for user ${userId}`);
      }

      console.log(`🎉 Order ${order.id} completed successfully for user ${userId}`);
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Webhook error:", errorMessage);
    return new Response(`Webhook error: ${errorMessage}`, { status: 400 });
  }
});