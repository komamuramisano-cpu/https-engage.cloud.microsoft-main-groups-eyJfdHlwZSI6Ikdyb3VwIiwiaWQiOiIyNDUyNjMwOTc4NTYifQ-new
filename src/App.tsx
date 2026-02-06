import { useEffect, useState } from 'react';
import { Plus, Wrench, BookOpen, Calendar } from 'lucide-react';
import { supabase, Category, MaintenanceQA } from './lib/supabase';
import { SearchBar } from './components/SearchBar';
import { CategoryFilter } from './components/CategoryFilter';
import { QACard } from './components/QACard';
import { QADetail } from './components/QADetail';
import { AddQAForm } from './components/AddQAForm';
import { DailyTasksView } from './components/DailyTasksView';

function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [qas, setQas] = useState<MaintenanceQA[]>([]);
  const [filteredQas, setFilteredQas] = useState<MaintenanceQA[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedQA, setSelectedQA] = useState<MaintenanceQA | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<'qa' | 'tasks'>('qa');

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterQAs();
  }, [searchQuery, selectedCategory, qas]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [categoriesResult, qasResult] = await Promise.all([
        supabase.from('categories').select('*').order('name'),
        supabase
          .from('maintenance_qa')
          .select('*, categories(*)')
          .order('created_at', { ascending: false }),
      ]);

      if (categoriesResult.data) setCategories(categoriesResult.data);
      if (qasResult.data) setQas(qasResult.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterQAs = () => {
    let filtered = [...qas];

    if (selectedCategory) {
      filtered = filtered.filter((qa) => qa.category_id === selectedCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (qa) =>
          qa.question.toLowerCase().includes(query) ||
          qa.answer.toLowerCase().includes(query) ||
          qa.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    setFilteredQas(filtered);
  };

  const handleQAClick = async (qa: MaintenanceQA) => {
    await supabase
      .from('maintenance_qa')
      .update({ view_count: qa.view_count + 1 })
      .eq('id', qa.id);

    setSelectedQA({ ...qa, view_count: qa.view_count + 1 });
    fetchData();
  };

  if (activeView === 'tasks') {
    return <DailyTasksView categories={categories} onBack={() => setActiveView('qa')} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg">
                <Wrench className="text-white" size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  ระบบตอบคำถามงานซ่อมประจำวัน
                </h1>
                <p className="text-gray-600 mt-1">
                  ค้นหาคำตอบสำหรับปัญหาที่พบบ่อยในงานซ่อมบำรุง
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveView('tasks')}
              className="p-3 hover:bg-gray-100 rounded-lg transition-colors"
              title="ไปยังงานประจำวัน"
            >
              <Calendar size={28} className="text-blue-600" />
            </button>
          </div>

          <div className="space-y-6">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>

          <button
            onClick={() => setShowAddForm(true)}
            className="mt-6 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg flex items-center gap-2"
          >
            <Plus size={20} />
            <span>เพิ่มคำถาม-คำตอบใหม่</span>
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">กำลังโหลดข้อมูล...</p>
          </div>
        ) : filteredQas.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <BookOpen className="mx-auto text-gray-400 mb-4" size={64} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              ไม่พบคำถามที่ค้นหา
            </h3>
            <p className="text-gray-600">
              ลองเปลี่ยนคำค้นหาหรือเลือกหมวดหมู่อื่น
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredQas.map((qa) => (
              <QACard key={qa.id} qa={qa} onClick={() => handleQAClick(qa)} />
            ))}
          </div>
        )}
      </div>

      {selectedQA && (
        <QADetail
          qa={selectedQA}
          onClose={() => setSelectedQA(null)}
          onHelpful={() => fetchData()}
        />
      )}

      {showAddForm && (
        <AddQAForm
          categories={categories}
          onClose={() => setShowAddForm(false)}
          onSuccess={() => fetchData()}
        />
      )}
    </div>
  );
}

export default App;
