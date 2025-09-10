/**
 * Supabase client configuration
 * 
 * This file creates and exports the Supabase client instance that will be used
 * throughout the app for database operations and authentication.
 * 
 * Environment variables needed:
 * - VITE_SUPABASE_URL: Your Supabase project URL
 * - VITE_SUPABASE_ANON_KEY: Your Supabase anonymous/public key
 */

import { createClient } from "@supabase/supabase-js";

// Create Supabase client with environment variables
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

// Type definitions for our database entities
export interface Transaction {
  id: string;
  user_id: string;
  category_id?: string;
  amount: number;
  occurred_at: string;
  note?: string;
  created_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  type: 'expense' | 'income';
  created_at: string;
}