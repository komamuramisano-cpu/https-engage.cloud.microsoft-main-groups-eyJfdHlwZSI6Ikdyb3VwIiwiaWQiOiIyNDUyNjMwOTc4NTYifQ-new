import { MaintenanceQA } from '../lib/supabase';
import { X, ThumbsUp, Eye, ExternalLink, Share2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface QADetailProps {
  qa: MaintenanceQA;
  onClose: () => void;
  onHelpful: () => void;
}

export function QADetail({ qa, onClose, onHelpful }: QADetailProps) {
  const handleHelpful = async () => {
    await supabase
      .from('maintenance_qa')
      .update({ helpful_count: qa.helpful_count + 1 })
      .eq('id', qa.id);
    onHelpful();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: qa.question,
        text: qa.answer,
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 pr-8">{qa.question}</h2>
          <button
            onClick={onClose}
            className="flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
            <div className="flex items-center gap-1">
              <Eye size={16} />
              <span>{qa.view_count} ครั้ง</span>
            </div>
            <div className="flex items-center gap-1">
              <ThumbsUp size={16} />
              <span>{qa.helpful_count} คน</span>
            </div>
          </div>

          <div className="prose max-w-none">
            <div className="whitespace-pre-wrap text-gray-700 text-lg leading-relaxed">
              {qa.answer}
            </div>
          </div>

          {qa.tags.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">แท็ก</h4>
              <div className="flex flex-wrap gap-2">
                {qa.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {qa.source_url && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">แหล่งอ้างอิง</h4>
              <a
                href={qa.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
              >
                <ExternalLink size={16} />
                <span className="break-all">{qa.source_url}</span>
              </a>
            </div>
          )}

          <div className="mt-8 flex gap-3">
            <button
              onClick={handleHelpful}
              className="flex-1 py-3 px-6 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <ThumbsUp size={20} />
              <span>มีประโยชน์</span>
            </button>
            <button
              onClick={handleShare}
              className="py-3 px-6 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors flex items-center gap-2"
            >
              <Share2 size={20} />
              <span>แชร์</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
