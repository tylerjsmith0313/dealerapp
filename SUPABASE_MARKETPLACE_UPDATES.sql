-- =========================================================================
--   SUPABASE CO-OP DIRECTORY & SOCIAL MARKETPLACE INTERACTIVE DATABASE DDL
-- =========================================================================
-- Use this script in your Supabase SQL Editor to instantly provision full table 
-- relationships, safety RLS policies, indexing, triggers, and fields.
-- This sets up the complete persistence framework for your automotive vendor
-- directory, bulletins, social feed likes/comments, and rooftop directories.

-- -------------------------------------------------------------------------
-- 1. EXTENDED VENDOR PROFILES TABLE
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vendor_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    specialty TEXT NOT NULL DEFAULT 'Automotive Videographer',
    vendor_type TEXT NOT NULL DEFAULT 'creative' CHECK (vendor_type IN ('creative', 'agency', 'saas', 'crm')),
    avatar_url TEXT,
    banner_url TEXT,
    rating NUMERIC(3,2) NOT NULL DEFAULT 5.0,
    review_count INTEGER NOT NULL DEFAULT 0,
    skills TEXT[] DEFAULT '{}',
    about TEXT,
    brand_color TEXT DEFAULT '#4f46e5',
    brand_font TEXT DEFAULT 'Inter',
    brand_slogan TEXT,
    equipment TEXT[] DEFAULT '{}',
    travel_radius INTEGER DEFAULT 75,
    is_nationwide BOOLEAN NOT NULL DEFAULT false,
    services_provided TEXT[] DEFAULT '{}', -- CRM, SMS, Email, DMS, AI & Agents, Direct Mail, Social Media, etc.
    base_location TEXT DEFAULT 'Austin, TX',
    latitude NUMERIC(9,6),
    longitude NUMERIC(9,6),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- -------------------------------------------------------------------------
-- 2. LIVE SOCIAL FEED & NEWS BULLETINS
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bulletins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID REFERENCES public.vendor_profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    likes_count INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- -------------------------------------------------------------------------
-- 3. BULLETIN LIKES (PRESTINE TRANSACTION UNIQUE ENFORCEMENT)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bulletin_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bulletin_id UUID REFERENCES public.bulletins(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE (bulletin_id, user_id)
);

-- -------------------------------------------------------------------------
-- 4. BULLETIN NESTED COMMENTS (SOCIAL POST STYLE)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bulletin_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bulletin_id UUID REFERENCES public.bulletins(id) ON DELETE CASCADE NOT NULL,
    author_name TEXT NOT NULL,
    author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- -------------------------------------------------------------------------
-- 5. DEALERSHIPS (SOLO ROOFTOP OR COMPLEX MULTI-ROOFTOP ROSTER SETUP)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.dealerships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    dealership_name TEXT NOT NULL,
    account_type TEXT NOT NULL DEFAULT 'solo' CHECK (account_type IN ('solo', 'group')),
    brand TEXT,
    contact_gm TEXT,
    gsm_contact TEXT,
    finance_director TEXT,
    service_director TEXT,
    phone TEXT,
    info_email TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    zip TEXT,
    website_url TEXT,
    logo_url TEXT,             -- Full resolution, transparent background PNG
    brand_colors TEXT[],       -- Hex codes (primary, secondary, etc.)
    staff_images TEXT[],       -- Photos of owner, General Manager, team
    latitude NUMERIC(9,6),
    longitude NUMERIC(9,6),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- -------------------------------------------------------------------------
-- 6. PORTFOLIO SHOWCASE ASSETS
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vendor_portfolios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID REFERENCES public.vendor_profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    image_url TEXT,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- -------------------------------------------------------------------------
-- 7. SERVICES OFFERS CATALOG
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vendor_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID REFERENCES public.vendor_profiles(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    price NUMERIC(10,2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- -------------------------------------------------------------------------
-- 8. REVIEWS & RATINGS LOG
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vendor_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID REFERENCES public.vendor_profiles(id) ON DELETE CASCADE NOT NULL,
    dealership_name TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
--   ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

ALTER TABLE public.vendor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bulletins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bulletin_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bulletin_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dealerships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_reviews ENABLE ROW LEVEL SECURITY;

-- Profiles: Viewable by anyone, managed by the owner
CREATE POLICY "Profiles can be viewed by anyone" ON public.vendor_profiles
    FOR SELECT USING (true);
CREATE POLICY "Users can modify their own vendor profile" ON public.vendor_profiles
    FOR ALL USING (auth.uid() = id);

-- Bulletins: Viewable by anyone, managed by the vendor
CREATE POLICY "Bulletins can be viewed by anyone" ON public.bulletins
    FOR SELECT USING (true);
CREATE POLICY "Vendors can post/edit their bulletins" ON public.bulletins
    FOR ALL USING (auth.uid() = vendor_id);

-- Likes: Toggled by authenticated users
CREATE POLICY "Likes readable by anyone" ON public.bulletin_likes
    FOR SELECT USING (true);
CREATE POLICY "Authenticated users can like posts" ON public.bulletin_likes
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can unlike their posts" ON public.bulletin_likes
    FOR DELETE USING (auth.uid() = user_id);

-- Comments: Readable by anyone, inserted by authenticated users
CREATE POLICY "Comments visible to everyone" ON public.bulletin_comments
    FOR SELECT USING (true);
CREATE POLICY "Authenticated users can comment" ON public.bulletin_comments
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Dealerships: Viewable by everyone, managed by owner
CREATE POLICY "Dealerships visible to anyone" ON public.dealerships
    FOR SELECT USING (true);
CREATE POLICY "Dealership owners manage their entries" ON public.dealerships
    FOR ALL USING (auth.uid() = owner_id);

-- Portfolios/Services: Viewable by anyone, managed by vendor
CREATE POLICY "Portfolios visible to all" ON public.vendor_portfolios
    FOR SELECT USING (true);
CREATE POLICY "Vendors manage portfolios" ON public.vendor_portfolios
    FOR ALL USING (auth.uid() = vendor_id);

CREATE POLICY "Services visible to all" ON public.vendor_services
    FOR SELECT USING (true);
CREATE POLICY "Vendors manage services" ON public.vendor_services
    FOR ALL USING (auth.uid() = vendor_id);

-- Reviews: Insertable by dealerships
CREATE POLICY "Reviews visible to all" ON public.vendor_reviews
    FOR SELECT USING (true);
CREATE POLICY "Dealers can post reviews" ON public.vendor_reviews
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- =========================================================================
--   AUTOMATIC TRANSACTIONAL DATABASE TRIGGERS
-- =========================================================================

-- Trigger to automatically update likes count on bulletins when liked/unliked
CREATE OR REPLACE FUNCTION public.handle_bulletin_likes_change()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'INSERT') THEN
        UPDATE public.bulletins
        SET likes_count = likes_count + 1
        WHERE id = NEW.bulletin_id;
        RETURN NEW;
    ELSIF (TG_OP = 'DELETE') THEN
        UPDATE public.bulletins
        SET likes_count = GREATEST(0, likes_count - 1)
        WHERE id = OLD.bulletin_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_bulletin_liked
    AFTER INSERT OR DELETE ON public.bulletin_likes
    FOR EACH ROW EXECUTE FUNCTION public.handle_bulletin_likes_change();

-- Trigger to recalculate vendor scores automatically when a review is received
CREATE OR REPLACE FUNCTION public.recalculate_vendor_rating()
RETURNS TRIGGER AS $$
DECLARE
    new_avg_rating NUMERIC(3,2);
    new_review_cnt INT;
BEGIN
    SELECT COALESCE(AVG(rating), 5.0), COUNT(id)
    INTO new_avg_rating, new_review_cnt
    FROM public.vendor_reviews
    WHERE vendor_id = COALESCE(NEW.vendor_id, OLD.vendor_id);

    UPDATE public.vendor_profiles
    SET rating = new_avg_rating,
        review_count = new_review_cnt
    WHERE id = COALESCE(NEW.vendor_id, OLD.vendor_id);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_vendor_review_posted
    AFTER INSERT OR UPDATE OR DELETE ON public.vendor_reviews
    FOR EACH ROW EXECUTE FUNCTION public.recalculate_vendor_rating();
