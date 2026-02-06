import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  created_at: string;
}

export interface MaintenanceQA {
  id: string;
  category_id: string;
  question: string;
  answer: string;
  tags: string[];
  source_url?: string;
  view_count: number;
  helpful_count: number;
  created_at: string;
  updated_at: string;
  categories?: Category;
}

export interface DailyTask {
  id: string;
  task_date: string;
  category_id: string;
  title: string;
  description: string;
  assigned_to?: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  estimated_hours: number;
  notes?: string;
  created_at: string;
  updated_at: string;
  categories?: Category;
}
