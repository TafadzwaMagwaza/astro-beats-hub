-- Create user profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  stripe_customer_id VARCHAR(255) UNIQUE,
  stripe_connect_id VARCHAR(255) UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
-- Profiles policies
CREATE POLICY "Users can view their own profile" ON public.profiles FOR
SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR
UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR
INSERT WITH CHECK (auth.uid() = id);
-- Create user roles enum and table
CREATE TYPE public.app_role AS ENUM ('admin', 'customer', 'collaborator');
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role) RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER
SET search_path = public AS $$
SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  ) $$;
-- Role policies
CREATE POLICY "Users can view their own roles" ON public.user_roles FOR
SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'admin'));
-- Create products table
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  product_type VARCHAR(50) NOT NULL CHECK (product_type IN ('beat', 'sound_kit')),
  description TEXT,
  artwork_url TEXT,
  audio_preview_url TEXT,
  genre VARCHAR(100),
  bpm INT,
  key VARCHAR(20),
  is_published BOOLEAN DEFAULT FALSE,
  uploader_id UUID REFERENCES public.profiles(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
-- Products policies
CREATE POLICY "Anyone can view published products" ON public.products FOR
SELECT USING (is_published = TRUE);
-- NEW: Allows creators to upload and manage their own products.
CREATE POLICY "Uploaders can create and manage their own products" ON public.products FOR ALL USING (auth.uid() = uploader_id) WITH CHECK (auth.uid() = uploader_id);
CREATE POLICY "Admins can manage all products" ON public.products FOR ALL USING (public.has_role(auth.uid(), 'admin'));
-- Create product files table (No changes needed here)
CREATE TABLE public.product_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  file_type VARCHAR(50) NOT NULL CHECK (
    file_type IN ('mp3', 'wav', 'trackout_zip', 'kit_zip')
  ),
  file_url TEXT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE public.product_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Product files visible to product viewers" ON public.product_files FOR
SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.products
      WHERE products.id = product_files.product_id
        AND (
          products.is_published = TRUE
          OR auth.uid() = products.uploader_id
        )
    )
  );
CREATE POLICY "Admins can manage product files" ON public.product_files FOR ALL USING (public.has_role(auth.uid(), 'admin'));
-- Create licenses table
CREATE TABLE public.licenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  name VARCHAR(100) NOT NULL,
  price_cents INT NOT NULL,
  description TEXT,
  is_exclusive BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE public.licenses ENABLE ROW LEVEL SECURITY;
-- Licenses policies
CREATE POLICY "Anyone can view licenses for published products" ON public.licenses FOR
SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.products
      WHERE products.id = licenses.product_id
        AND products.is_published = TRUE
    )
  );
-- NEW: Allows creators to manage licenses for their own products.
CREATE POLICY "Uploaders can manage licenses for their own products" ON public.licenses FOR ALL USING (
  EXISTS (
    SELECT 1
    FROM public.products
    WHERE products.id = licenses.product_id
      AND products.uploader_id = auth.uid()
  )
) WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.products
    WHERE products.id = licenses.product_id
      AND products.uploader_id = auth.uid()
  )
);
CREATE POLICY "Admins can manage licenses" ON public.licenses FOR ALL USING (public.has_role(auth.uid(), 'admin'));
-- Create collaborators table (No changes needed here)
CREATE TABLE public.collaborators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  split_percentage DECIMAL(5, 2) NOT NULL CHECK (
    split_percentage > 0
    AND split_percentage <= 100
  ),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE public.collaborators ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Collaborators can view their own splits" ON public.collaborators FOR
SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage collaborators" ON public.collaborators FOR ALL USING (public.has_role(auth.uid(), 'admin'));
-- Create orders table
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.profiles(id) NOT NULL,
  total_amount_cents INT NOT NULL,
  status VARCHAR(50) NOT NULL CHECK (status IN ('pending', 'completed', 'failed')),
  payment_gateway VARCHAR(50) NOT NULL CHECK (payment_gateway IN ('stripe', 'paypal')),
  transaction_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
-- Orders policies
CREATE POLICY "Users can view their own orders" ON public.orders FOR
SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Admins can view all orders" ON public.orders FOR
SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Authenticated users can create orders" ON public.orders FOR
INSERT WITH CHECK (auth.uid() = customer_id);
-- Create order items table
CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) NOT NULL,
  license_id UUID REFERENCES public.licenses(id),
  price_at_purchase_cents INT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
-- Order items policies
CREATE POLICY "Users can view their order items" ON public.order_items FOR
SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.orders
      WHERE orders.id = order_items.order_id
        AND auth.uid() = orders.customer_id
    )
  );
-- NEW: Allows users to create items for an order they are creating.
CREATE POLICY "Users can create items for their own orders" ON public.order_items FOR
INSERT WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.orders
      WHERE orders.id = order_items.order_id
        AND orders.customer_id = auth.uid()
    )
  );
CREATE POLICY "Admins can view all order items" ON public.order_items FOR
SELECT USING (public.has_role(auth.uid(), 'admin'));
-- Create services and related tables (No changes needed here)
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  base_price_cents INT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view active services" ON public.services FOR
SELECT USING (is_active = TRUE);
CREATE POLICY "Admins can manage services" ON public.services FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE TABLE public.service_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.profiles(id) NOT NULL,
  provider_id UUID REFERENCES public.profiles(id) NOT NULL,
  service_id UUID REFERENCES public.services(id) NOT NULL,
  status VARCHAR(50) NOT NULL CHECK (
    status IN (
      'requested',
      'awaiting_payment',
      'in_progress',
      'awaiting_approval',
      'completed',
      'canceled',
      'disputed'
    )
  ),
  requirements_text TEXT,
  agreed_price_cents INT NOT NULL,
  stripe_payment_intent_id VARCHAR(255) UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP WITH TIME ZONE
);
ALTER TABLE public.service_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own projects" ON public.service_projects FOR
SELECT USING (
    auth.uid() = customer_id
    OR auth.uid() = provider_id
  );
CREATE POLICY "Customers can create projects" ON public.service_projects FOR
INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Providers and customers can update their projects" ON public.service_projects FOR
UPDATE USING (
    auth.uid() = customer_id
    OR auth.uid() = provider_id
  );
CREATE TABLE public.project_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.service_projects(id) ON DELETE CASCADE NOT NULL,
  uploader_id UUID REFERENCES public.profiles(id) NOT NULL,
  file_url TEXT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_type VARCHAR(50) NOT NULL CHECK (
    file_type IN (
      'reference',
      'work_in_progress',
      'final_delivery'
    )
  ),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE public.project_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Project participants can view files" ON public.project_files FOR
SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.service_projects
      WHERE service_projects.id = project_files.project_id
        AND (
          auth.uid() = service_projects.customer_id
          OR auth.uid() = service_projects.provider_id
        )
    )
  );
CREATE POLICY "Project participants can upload files" ON public.project_files FOR
INSERT WITH CHECK (
    auth.uid() = uploader_id
    AND EXISTS (
      SELECT 1
      FROM public.service_projects
      WHERE service_projects.id = project_files.project_id
        AND (
          auth.uid() = service_projects.customer_id
          OR auth.uid() = service_projects.provider_id
        )
    )
  );
CREATE TABLE public.project_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.service_projects(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES public.profiles(id) NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE public.project_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Project participants can view messages" ON public.project_messages FOR
SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.service_projects
      WHERE service_projects.id = project_messages.project_id
        AND (
          auth.uid() = service_projects.customer_id
          OR auth.uid() = service_projects.provider_id
        )
    )
  );
CREATE POLICY "Project participants can send messages" ON public.project_messages FOR
INSERT WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1
      FROM public.service_projects
      WHERE service_projects.id = project_messages.project_id
        AND (
          auth.uid() = service_projects.customer_id
          OR auth.uid() = service_projects.provider_id
        )
    )
  );
-- Create cart items table
CREATE TABLE public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  license_id UUID REFERENCES public.licenses(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, product_id, license_id)
);
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
-- CORRECT: This policy correctly allows users to fully manage their own cart.
CREATE POLICY "Users can manage their own cart" ON public.cart_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public AS $$ BEGIN
INSERT INTO public.profiles (id, email, full_name)
VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name'
  );
-- Give customer role by default
INSERT INTO public.user_roles (user_id, role)
VALUES (NEW.id, 'customer');
RETURN NEW;
END;
$$;
-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
AFTER
INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();