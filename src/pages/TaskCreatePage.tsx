import { PlusCircle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TaskCreatePage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/tasks')}
          className="p-2 rounded-lg border border-white/10 text-deep-space-200 hover:text-tech-cyan-400 hover:border-tech-cyan/30 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-deep-space-50 flex items-center gap-2">
            <PlusCircle className="w-7 h-7 text-tech-cyan-400" />
            新建模拟任务
          </h1>
          <p className="text-sm text-deep-space-200 mt-1">
            配置萃取体系参数与几何结构，启动新的模拟任务
          </p>
        </div>
      </div>

      <div className="glass-panel p-12">
        <div className="text-center py-16">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-tech-cyan/10 border border-tech-cyan/20 flex items-center justify-center">
            <PlusCircle className="w-10 h-10 text-tech-cyan-400" />
          </div>
          <h3 className="text-xl font-semibold text-deep-space-50 mb-3">新建任务页面</h3>
          <p className="text-deep-space-200 max-w-md mx-auto">
            此页面用于创建新的稀土萃取模拟任务，包括萃取体系配置、几何结构参数设置、搅拌条件等。
          </p>
          <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-tech-cyan/10 border border-tech-cyan/20 text-tech-cyan-300 text-sm">
            功能开发中...
          </div>
        </div>
      </div>
    </div>
  );
}
