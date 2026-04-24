import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Avoid crashing the entire app when env vars are missing.
// Call sites should guard using `isSupabaseConfigured`.
export const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;

export type Database = {
  public: {
    Tables: {
      tickets: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          category: string;
          event_date: string | null;
          event_time: string | null;
          venue: string;
          total_capacity: number;
          status: string;
          cover_image_url: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['tickets']['Row'], 'id' | 'created_at' | 'updated_at'>;
      };
      pricing_slabs: {
        Row: {
          id: string;
          ticket_id: string;
          name: string;
          description: string;
          price: number;
          currency: string;
          capacity: number;
          sale_start: string | null;
          sale_end: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['pricing_slabs']['Row'], 'id' | 'created_at'>;
      };
      add_ons: {
        Row: {
          id: string;
          pricing_slab_id: string;
          ticket_id: string;
          name: string;
          description: string;
          price: number;
          max_quantity: number;
          is_required: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['add_ons']['Row'], 'id' | 'created_at'>;
      };
    };
  };
};
