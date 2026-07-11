CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.corporate_inquiries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    company_name TEXT NOT NULL,
    work_email TEXT NOT NULL,
    phone TEXT NOT NULL,
    unit_scale INTEGER NOT NULL CHECK (unit_scale >= 0 AND unit_scale <= 300),
    status TEXT DEFAULT 'Pending'::text NOT NULL
);

ALTER TABLE public.corporate_inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public insert connections"
ON public.corporate_inquiries FOR INSERT
WITH CHECK (true);
