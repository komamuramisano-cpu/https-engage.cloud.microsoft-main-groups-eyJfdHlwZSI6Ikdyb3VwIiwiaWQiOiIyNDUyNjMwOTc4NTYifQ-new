/*
  # Create Maintenance Q&A System Tables

  ## Overview
  This migration creates a comprehensive Q&A system for daily maintenance work questions.
  
  ## New Tables
  
  ### `categories`
  - `id` (uuid, primary key) - Unique identifier
  - `name` (text) - Category name (e.g., "งานไฟฟ้า", "งานประปา", "งานแอร์")
  - `description` (text) - Category description
  - `icon` (text) - Icon name for UI
  - `created_at` (timestamptz) - Creation timestamp
  
  ### `maintenance_qa`
  - `id` (uuid, primary key) - Unique identifier
  - `category_id` (uuid, foreign key) - Links to categories table
  - `question` (text) - The maintenance question
  - `answer` (text) - Detailed answer
  - `tags` (text[]) - Array of searchable tags
  - `source_url` (text, nullable) - Optional reference URL
  - `view_count` (integer) - Number of times viewed
  - `helpful_count` (integer) - Number of helpful votes
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ## Security
  - Enable RLS on both tables
  - Allow public read access (maintenance info should be accessible to all workers)
  - Restrict write access to authenticated users only
*/

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  icon text DEFAULT 'wrench',
  created_at timestamptz DEFAULT now()
);

-- Create maintenance Q&A table
CREATE TABLE IF NOT EXISTS maintenance_qa (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories(id) ON DELETE CASCADE,
  question text NOT NULL,
  answer text NOT NULL,
  tags text[] DEFAULT '{}',
  source_url text,
  view_count integer DEFAULT 0,
  helpful_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_qa ENABLE ROW LEVEL SECURITY;

-- Categories policies: Anyone can read, only authenticated can write
CREATE POLICY "Anyone can view categories"
  ON categories FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert categories"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update categories"
  ON categories FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete categories"
  ON categories FOR DELETE
  TO authenticated
  USING (true);

-- Maintenance Q&A policies: Anyone can read, only authenticated can write
CREATE POLICY "Anyone can view Q&A"
  ON maintenance_qa FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert Q&A"
  ON maintenance_qa FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update Q&A"
  ON maintenance_qa FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete Q&A"
  ON maintenance_qa FOR DELETE
  TO authenticated
  USING (true);

-- Insert default categories
INSERT INTO categories (name, description, icon) VALUES
  ('งานไฟฟ้า', 'ปัญหาเกี่ยวกับระบบไฟฟ้า เบรกเกอร์ สวิตช์ ปลั๊กไฟ', 'zap'),
  ('งานประปา', 'ปัญหาเกี่ยวกับระบบประปา ท่อน้ำ ก๊อกน้ำ ห้องน้ำ', 'droplet'),
  ('งานแอร์', 'ปัญหาเกี่ยวกับระบบปรับอากาศ การทำความเย็น', 'wind'),
  ('งานซ่อมทั่วไป', 'งานซ่อมแซมทั่วไป เฟอร์นิเจอร์ อุปกรณ์สำนักงาน', 'tool'),
  ('งานทาสี', 'งานซ่อมแซมทาสี ผนัง เพดาน', 'paintbrush'),
  ('งานคอมพิวเตอร์', 'ปัญหาอุปกรณ์คอมพิวเตอร์ เครือข่าย อินเทอร์เน็ต', 'monitor')
ON CONFLICT DO NOTHING;

-- Insert sample Q&A
INSERT INTO maintenance_qa (category_id, question, answer, tags) VALUES
  (
    (SELECT id FROM categories WHERE name = 'งานไฟฟ้า' LIMIT 1),
    'ไฟดับทั้งชั้น ควรทำอย่างไร?',
    'ขั้นตอนการแก้ไข:\n1. ตรวจสอบเบรกเกอร์หลักที่ตู้ไฟ อาจเกิดจาก overload\n2. ลองเปิด-ปิดเบรกเกอร์ใหม่\n3. ถ้าเบรกเกอร์กระโดดทันที อาจมีไฟฟ้าลัดวงจร แจ้งช่างไฟฟ้า\n4. ตรวจสอบว่ามีอุปกรณ์ใดใช้ไฟมากเกินไปหรือไม่\n\nคำเตือน: ห้ามซ่อมด้วยตัวเองถ้าไม่มีความรู้ เสี่ยงอันตราย',
    ARRAY['ไฟดับ', 'เบรกเกอร์', 'ไฟฟ้า', 'ตู้ไฟ']
  ),
  (
    (SELECT id FROM categories WHERE name = 'งานประปา' LIMIT 1),
    'ท่อน้ำรั่ว ควรทำอย่างไรเบื้องต้น?',
    'ขั้นตอนการแก้ไขเบื้องต้น:\n1. ปิดวาล์วน้ำหลักทันที เพื่อหยุดน้ำรั่ว\n2. เช็ดน้ำที่ขังอยู่ให้แห้ง\n3. ถ่ายรูปตำแหน่งที่รั่ว\n4. แจ้งหน่วยงานซ่อมบำรุงพร้อมแนบรูปถ่าย\n5. ใช้เทปพันท่อชั่วคราวได้ในกรณีฉุกเฉิน\n\nหมายเหตุ: วาล์วน้ำหลักมักอยู่ใกล้มาตรวัดน้ำหน้าอาคาร',
    ARRAY['ท่อน้ำ', 'รั่ว', 'ประปา', 'วาล์ว']
  );
