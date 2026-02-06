import { MaintenanceQA } from '../lib/supabase';
import { MessageCircle, Eye, ThumbsUp, ExternalLink } from 'lucide-react';

interface QACardProps {
  qa: MaintenanceQA;
  onClick: () => void;
}

export function QACard({ qa, onClick }: QACardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer border border-gray-100"
    >
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
          <MessageCircle className="text-blue-600" size={24} />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{qa.question}</h3>
          <p className="text-gray-600 line-clamp-2 mb-3">{qa.answer}</p>

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Eye size={16} />
              <span>{qa.view_count}</span>
            </div>
            <div className="flex items-center gap-1">
              <ThumbsUp size={16} />
              <span>{qa.helpful_count}</span>
            </div>
            {qa.source_url && (
              <div className="flex items-center gap-1 text-blue-600">
                <ExternalLink size={16} />
                <span>มีแหล่งอ้างอิง</span>
              </div>
            )}
          </div>

          {qa.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {qa.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
