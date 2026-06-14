import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="text-center max-w-xl mx-auto">
        <div className="relative mb-8">
          <h1 className="text-[140px] font-black leading-none tracking-tighter bg-gradient-to-br from-tech-cyan-300 via-tech-cyan to-data-purple bg-clip-text text-transparent select-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 rounded-full bg-tech-cyan/10 animate-pulse" />
          </div>
          <Compass className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 text-tech-cyan-300" />
        </div>

        <h2 className="text-2xl font-bold text-deep-space-50 mb-3">页面迷失在深空</h2>
        <p className="text-deep-space-200 mb-8 leading-relaxed">
          您访问的页面不存在或已被移除。<br />
          请检查URL是否正确，或返回控制台继续操作。
        </p>

        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="btn-secondary inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            返回上一页
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Home className="w-4 h-4" />
            返回主页
          </button>
        </div>

        <div className="mt-16 pt-8 border-t border-white/10">
          <p className="text-xs text-deep-space-300 mb-4 uppercase tracking-widest">快速导航</p>
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            {[
              { name: '总览', path: '/dashboard' },
              { name: '任务', path: '/tasks' },
              { name: '统计', path: '/statistics' },
            ].map(item => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="px-4 py-3 rounded-xl bg-deep-space-900/50 border border-white/5 text-sm text-deep-space-100 hover:text-tech-cyan-300 hover:border-tech-cyan/20 hover:bg-tech-cyan/5 transition-all"
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
