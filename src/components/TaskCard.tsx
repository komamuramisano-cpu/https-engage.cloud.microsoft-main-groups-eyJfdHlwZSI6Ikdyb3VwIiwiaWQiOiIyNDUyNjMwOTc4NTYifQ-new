import { DailyTask } from '../lib/supabase';
import { Clock, User, AlertCircle, CheckCircle, Loader } from 'lucide-react';

interface TaskCardProps {
  task: DailyTask;
  onClick: () => void;
  onStatusChange: (newStatus: DailyTask['status']) => void;
}

export function TaskCard({ task, onClick, onStatusChange }: TaskCardProps) {
  const priorityColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
  };

  const statusIcons = {
    pending: <AlertCircle size={20} className="text-yellow-600" />,
    in_progress: <Loader size={20} className="text-blue-600 animate-spin" />,
    completed: <CheckCircle size={20} className="text-green-600" />,
  };

  const statusColors = {
    pending: 'bg-yellow-50 border-yellow-200',
    in_progress: 'bg-blue-50 border-blue-200',
    completed: 'bg-green-50 border-green-200',
  };

  const statusLabels = {
    pending: 'ยังไม่ทำ',
    in_progress: 'กำลังทำ',
    completed: 'เสร็จแล้ว',
  };

  return (
    <div
      className={`bg-white rounded-xl border-2 p-4 transition-all hover:shadow-lg cursor-pointer ${statusColors[task.status]}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
          <p className="text-sm text-gray-600 mt-1">{task.description}</p>
        </div>
        <div className="flex items-center gap-2">
          {statusIcons[task.status]}
          <span className="text-sm font-semibold text-gray-600">
            {statusLabels[task.status]}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap mb-3">
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${priorityColors[task.priority]}`}>
          {task.priority === 'high' && 'สำคัญ'}
          {task.priority === 'medium' && 'ปานกลาง'}
          {task.priority === 'low' && 'ต่ำ'}
        </span>

        <div className="flex items-center gap-1 text-sm text-gray-600">
          <Clock size={16} />
          <span>{task.estimated_hours} ชั่วโมง</span>
        </div>

        {task.assigned_to && (
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <User size={16} />
            <span>{task.assigned_to}</span>
          </div>
        )}

        {task.categories && (
          <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
            {task.categories.name}
          </span>
        )}
      </div>

      <div className="flex gap-2 pt-3 border-t border-gray-200">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onStatusChange('pending');
          }}
          className="flex-1 text-xs font-semibold py-2 px-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 transition-colors"
        >
          ยังไม่ทำ
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onStatusChange('in_progress');
          }}
          className="flex-1 text-xs font-semibold py-2 px-2 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors"
        >
          กำลังทำ
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onStatusChange('completed');
          }}
          className="flex-1 text-xs font-semibold py-2 px-2 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition-colors"
        >
          เสร็จแล้ว
        </button>
      </div>
    </div>
  );
}
