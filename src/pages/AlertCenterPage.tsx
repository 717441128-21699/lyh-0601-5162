import { Bell, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

export default function AlertCenterPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-deep-space-50 flex items-center gap-2">
          <Bell className="w-7 h-7 text-alert-orange" />
          预警中心
        </h1>
        <p className="text-sm text-deep-space-200 mt-1">
          实时监控模拟任务运行状态，集中处理各类预警信息
        </p>
      </div>

      <div className="grid grid-cols-4 gap-5">
        {[
          { label: '待处理预警', value: 5, color: 'alert-red', icon: AlertTriangle },
          { label: '本月预警总数', value: 23, color: 'alert-orange', icon: Bell },
          { label: '已处理预警', value: 18, color: 'success-green', icon: CheckCircle },
          { label: '平均响应时间', value: '12min', color: 'tech-cyan-400', icon: Clock },
        ].map((item, i) => (
          <div key={i} className="glass-panel p-5">
            <div className="flex items-center justify-between mb-3">
              <item.icon className={`w-5 h-5 text-${item.color}`} />
              <span className={`text-2xl font-bold data-value text-${item.color}`}>{item.value}</span>
            </div>
            <div className="text-sm text-deep-space-200">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="glass-panel p-12">
        <div className="text-center py-16">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-alert-orange/10 border border-alert-orange/20 flex items-center justify-center">
            <Bell className="w-10 h-10 text-alert-orange" />
          </div>
          <h3 className="text-xl font-semibold text-deep-space-50 mb-3">预警中心页面</h3>
          <p className="text-deep-space-200 max-w-md mx-auto">
            此页面集中展示所有模拟任务的预警信息，包括萃取率低于下限、严重乳化预警、分离因子偏差等。
          </p>
          <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-alert-orange/10 border border-alert-orange/20 text-alert-orange text-sm">
            🚧 功能开发中...
          </div>
        </div>
      </div>
    </div>
  );
}
