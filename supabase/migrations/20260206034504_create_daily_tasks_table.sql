/*
  # Create Daily Tasks Table

  ## Overview
  This migration creates a table to manage daily maintenance work tasks.
  
  ## New Table: daily_tasks
  - `id` (uuid, primary key) - Unique identifier
  - `task_date` (date) - The date of the task
  - `category_id` (uuid, foreign key) - Links to categories
  - `title` (text) - Task title
  - `description` (text) - Detailed task description
  - `assigned_to` (text) - Person assigned to task (optional)
  - `status` (text) - Task status: 'pending', 'in_progress', 'completed'
  - `priority` (text) - Priority: 'low', 'medium', 'high'
  - `estimated_hours` (numeric) - Estimated hours to complete
  - `notes` (text) - Additional notes
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ## Security
  - Enable RLS on daily_tasks
  - Allow public read access (tasks should be visible to all)
  - Restrict write/update/delete to authenticated users only
*/

CREATE TABLE IF NOT EXISTS daily_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_date date NOT NULL,
  category_id uuid REFERENCES categories(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  assigned_to text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  estimated_hours numeric DEFAULT 1.0,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE daily_tasks ENABLE ROW LEVEL SECURITY;

-- Policies: Anyone can view, authenticated users can manage
CREATE POLICY "Anyone can view daily tasks"
  ON daily_tasks FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create tasks"
  ON daily_tasks FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update tasks"
  ON daily_tasks FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete tasks"
  ON daily_tasks FOR DELETE
  TO authenticated
  USING (true);

-- Create index for efficient date queries
CREATE INDEX idx_daily_tasks_date ON daily_tasks(task_date DESC);
CREATE INDEX idx_daily_tasks_category ON daily_tasks(category_id);
CREATE INDEX idx_daily_tasks_status ON daily_tasks(status);

-- Insert sample tasks for 2026-02-02
INSERT INTO daily_tasks (task_date, category_id, title, description, status, priority, estimated_hours, assigned_to) VALUES
  (
    '2026-02-02',
    (SELECT id FROM categories WHERE name = 'งานไฟฟ้า' LIMIT 1),
    'ตรวจสอบระบบไฟฟ้าชั้น 5',
    'ตรวจสอบเบรกเกอร์ สวิตช์ โวลต์เมตร และความปลอดภัยทั่วไป',
    'pending',
    'high',
    2.5,
    'คุณสมชาย'
  ),
  (
    '2026-02-02',
    (SELECT id FROM categories WHERE name = 'งานประปา' LIMIT 1),
    'ซ่อมท่อน้ำรั่วห้องน้ำ ชั้น 3',
    'ก๊อกน้ำหลวม แหล่งรั่วกำลังไหลออก ต้องเปลี่ยนตู้ก๊อก',
    'in_progress',
    'high',
    1.5,
    'คุณประสิทธิ์'
  ),
  (
    '2026-02-02',
    (SELECT id FROM categories WHERE name = 'งานแอร์' LIMIT 1),
    'ทำความสะอาดตัวกรอง ACU ชั้น 1',
    'นำออกตัวกรอง ล้างน้ำ ตรวจสอบ และติดกลับ',
    'pending',
    'medium',
    1.0,
    NULL
  ),
  (
    '2026-02-02',
    (SELECT id FROM categories WHERE name = 'งานซ่อมทั่วไป' LIMIT 1),
    'เปลี่ยนชั้นวางหนังสือที่เสียหาย',
    'ชั้นวางโลหะบิดเบี้ยว ต้องเปลี่ยนใหม่',
    'completed',
    'low',
    1.0,
    'คุณสมชาย'
  ),
  (
    '2026-02-02',
    (SELECT id FROM categories WHERE name = 'งานคอมพิวเตอร์' LIMIT 1),
    'ตรวจสอบการเชื่อมต่อ WiFi พื้นที่ประชุม',
    'สัญญาณ WiFi อ่อนแอ ต้องตรวจสอบเร้าเตอร์',
    'pending',
    'medium',
    1.5,
    'คุณวิทยา'
  );
