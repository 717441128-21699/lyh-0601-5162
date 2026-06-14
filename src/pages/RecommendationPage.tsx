import { Lightbulb, Sparkles, Target, TrendingUp } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { IMPELLER_LABEL } from '@/types';
import { formatNumber, formatPercent } from '@/utils/format';
import { cn } from '@/lib/utils';

export default function RecommendationPage() {
  const recommendations = useAppStore(s => s.recommendations);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-deep-space-50 flex items-center gap-2">
          <Lightbulb className="w-7 h-7 text-alert-orange" />
          智能推荐引擎
        </h1>
        <p className="text-sm text-deep-space-200 mt-1">
          基于历史数据与AI模型，为您推荐最优工艺参数配置
        </p>
      </div>

      <div className="grid grid-cols-4 gap-5">
        {[
          { label: '推荐方案数', value: recommendations.length, color: 'tech-cyan-400', icon: Lightbulb },
          { label: '平均置信度', value: formatPercent(85.7), color: 'success-green', icon: Target },
          { label: '历史参考样本', value: '406', color: 'data-purple', icon: Sparkles },
          { label: '预期分离提升', value: '+12.4%', color: 'alert-orange', icon: TrendingUp },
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

      <div className="space-y-4">
        {recommendations.map((rec, idx) => (
          <div
            key={rec.id}
            className="glass-panel p-5 hover:border-tech-cyan/30 transition-all duration-300"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-deep-space-50">{rec.systemBase}</h3>
                  <span
                    className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium',
                      rec.confidence >= 0.9
                        ? 'bg-success-green/15 text-success-green ring-1 ring-success-green/30'
                        : rec.confidence >= 0.8
                        ? 'bg-tech-cyan/15 text-tech-cyan-400 ring-1 ring-tech-cyan/30'
                        : 'bg-alert-orange/15 text-alert-orange ring-1 ring-alert-orange/30'
                    )}
                  >
                    置信度 {formatPercent(rec.confidence * 100)}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-deep-space-800/50 text-[11px] text-deep-space-200 border border-white/10">
                    <Sparkles className="w-3 h-3" />
                    方案 #{idx + 1}
                  </span>
                </div>
                <p className="text-sm text-deep-space-300">
                  基于 {rec.historicalCount} 条历史数据训练生成
                </p>
              </div>
              <button className="btn-primary text-sm">采用此方案</button>
            </div>

            <div className="grid grid-cols-6 gap-3">
              {[
                { label: '萃取剂配比', value: Object.entries(rec.recommendedExtractantRatio).map(([k, v]) => `${k}:${v}%`).join(' · ') },
                { label: '搅拌桨类型', value: IMPELLER_LABEL[rec.recommendedImpellerType] },
                { label: 'pH值推荐', value: rec.recommendedPhValue.toFixed(2) },
                { label: '相比 (O/A)', value: rec.recommendedPhaseRatio.toFixed(2) },
                { label: '搅拌转速', value: `${rec.recommendedImpellerSpeed} rpm` },
                {
                  label: '预期分离因子',
                  value: formatNumber(rec.predictedSeparationFactor, 2),
                  highlight: true,
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className={cn(
                    'p-3 rounded-lg border',
                    item.highlight
                      ? 'bg-tech-cyan/10 border-tech-cyan/25'
                      : 'bg-deep-space-900/40 border-white/10'
                  )}
                >
                  <div className="text-[10px] text-deep-space-300 mb-1 uppercase tracking-wider">{item.label}</div>
                  <div
                    className={cn(
                      'text-sm font-mono font-semibold truncate',
                      item.highlight ? 'text-tech-cyan-300' : 'text-deep-space-50'
                    )}
                  >
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
              <div className="text-xs text-deep-space-300">
                较历史最佳方案提升 <span className="text-success-green font-semibold">+{rec.comparisonWithBest}%</span> 分离效率
              </div>
              <div className="flex items-center gap-3">
                <button className="btn-secondary text-xs">查看详情</button>
                <button className="text-xs text-tech-cyan-400 hover:text-tech-cyan-300 transition-colors">
                  收藏此方案
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
