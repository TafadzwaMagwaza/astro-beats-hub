-- Create storage buckets for product files
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('product-images', 'product-images', true),
  ('product-audio', 'product-audio', true);

-- RLS policies for product images
CREATE POLICY "Anyone can view product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

CREATE POLICY "Admins can upload product images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-images' AND
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can update product images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'product-images' AND
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can delete product images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'product-images' AND
  has_role(auth.uid(), 'admin'::app_role)
);

-- RLS policies for product audio
CREATE POLICY "Anyone can view product audio"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-audio');

CREATE POLICY "Admins can upload product audio"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-audio' AND
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can update product audio"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'product-audio' AND
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can delete product audio"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'product-audio' AND
  has_role(auth.uid(), 'admin'::app_role)
);