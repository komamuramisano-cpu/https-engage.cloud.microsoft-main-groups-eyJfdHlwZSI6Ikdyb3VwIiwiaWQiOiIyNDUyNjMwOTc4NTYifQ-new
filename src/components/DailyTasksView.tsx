import { useEffect, useState } from 'react';
import { Calendar, Plus, ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react';
import { supabase, Category, DailyTask } from '../lib/supabase';
import { TaskCard } from './TaskCard';
import { AddTaskForm } from './AddTaskForm';

interface DailyTasksViewProps {
  categories: Category[];
  onBack?: () => void;
}

export function DailyTasksView({ categories, onBack }: DailyTasksViewProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, [selectedDate]);

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('daily_tasks')
        .select('*, categories(*)')
        .eq('task_date', selectedDate)
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: DailyTask['status']) => {
    try {
      const { error } = await supabase
        .from('daily_tasks')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', taskId);

      if (error) throw error;
      fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      alert('เกิดข้อผิดพลาดในการอัปเดตสถานะ');
    }
  };

  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });
  };

  const taskStats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === 'pending').length,
    inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
  };

  const groupedTasks = {
    pending: tasks.filter((t) => t.status === 'pending'),
    in_progress: tasks.filter((t) => t.status === 'in_progress'),
    completed: tasks.filter((t) => t.status === 'completed'),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg">
                <Calendar className="text-white" size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">งานประจำวัน</h1>
                <p className="text-gray-600 mt-1">จัดการและติดตามความคืบหน้างาน</p>
              </div>
            </div>
            {onBack && (
              <button
                onClick={onBack}
                className="p-3 hover:bg-gray-100 rounded-lg transition-colors"
                title="กลับไปยังคำถาม-คำตอบ"
              >
                <ArrowLeft size={28} className="text-blue-600" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 mb-6">
            <button
              onClick={() => changeDate(-1)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={24} />
            </button>

            <div className="flex-1 text-center">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 text-center text-lg font-semibold border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
              />
              <p className="text-gray-600 mt-2">{formatDate(selectedDate)}</p>
            </div>

            <button
              onClick={() => changeDate(1)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight size={24} />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-3 mb-6">
            <div className="bg-gray-100 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-gray-900">{taskStats.total}</p>
              <p className="text-sm text-gray-600">ทั้งหมด</p>
            </div>
            <div className="bg-yellow-100 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-yellow-700">{taskStats.pending}</p>
              <p className="text-sm text-yellow-700">ยังไม่ทำ</p>
            </div>
            <div className="bg-blue-100 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-blue-700">{taskStats.inProgress}</p>
              <p className="text-sm text-blue-700">กำลังทำ</p>
            </div>
            <div className="bg-green-100 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-green-700">{taskStats.completed}</p>
              <p className="text-sm text-green-700">เสร็จแล้ว</p>
            </div>
          </div>

          <button
            onClick={() => setShowAddForm(true)}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            <span>เพิ่มงานใหม่</span>
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">กำลังโหลดงาน...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Calendar className="mx-auto text-gray-400 mb-4" size={64} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">ไม่มีงานในวันนี้</h3>
            <p className="text-gray-600">เพิ่มงานใหม่เพื่อเริ่มจัดการ</p>
          </div>
        ) : (
          <div className="space-y-8">
            {groupedTasks.pending.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-4">ยังไม่ทำ ({groupedTasks.pending.length})</h2>
                <div className="space-y-3">
                  {groupedTasks.pending.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onClick={() => {}}
                      onStatusChange={(status) => handleStatusChange(task.id, status)}
                    />
                  ))}
                </div>
              </div>
            )}

            {groupedTasks.in_progress.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-4">กำลังทำ ({groupedTasks.in_progress.length})</h2>
                <div className="space-y-3">
                  {groupedTasks.in_progress.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onClick={() => {}}
                      onStatusChange={(status) => handleStatusChange(task.id, status)}
                    />
                  ))}
                </div>
              </div>
            )}

            {groupedTasks.completed.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-4">เสร็จแล้ว ({groupedTasks.completed.length})</h2>
                <div className="space-y-3">
                  {groupedTasks.completed.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onClick={() => {}}
                      onStatusChange={(status) => handleStatusChange(task.id, status)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {showAddForm && (
        <AddTaskForm
          categories={categories}
          taskDate={selectedDate}
          onClose={() => setShowAddForm(false)}
          onSuccess={() => {
            fetchTasks();
            setShowAddForm(false);
          }}
        />
      )}
    </div>
  );
}
