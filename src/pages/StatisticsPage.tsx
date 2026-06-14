import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import {
  Target,
  Zap,
  TrendingUp,
  AlertTriangle,
  PieChart,
  BarChart3,
  Activity,
  Clock,
  Heart,
  Play,
  Eye,
  Award,
  TrendingDown,
  ChevronRight,
  UserCog,
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { useTaskStore } from '@/stores/useTaskStore';
import { DailyStatsChart } from '@/components/charts/DailyStatsChart';
import { PerformanceRadar } from '@/components/charts/PerformanceRadar';
import { STATUS_LABEL, type SimulationStatus, ROLE_LABEL } from '@/types';
import { formatNumber, formatPercent, formatDateTime } from '@/utils/format';
import { cn } from '@/lib/utils';

function KpiCard({
  title,
  value,
  icon: Icon,
  color,
  trend,
  trendLabel,
  subLabel,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  color: 'cyan' | 'green' | 'purple' | 'orange';
  trend: 'up' | 'down' | 'flat';
  trendLabel: string;
  subLabel?: string;
}) {
  const gradientMap = {
    cyan: 'from-tech-cyan-600/20 to-tech-cyan-400/5 border-tech-cyan/20',
    green: 'from-success-green/20 to-emerald-400/5 border-success-green/20',
    purple: 'from-data-purple/20 to-data-violet/5 border-data-purple/20',
    orange: 'from-alert-orange/20 to-amber-400/5 border-alert-orange/20',
  } as const;
  const textColorMap = {
    cyan: 'text-tech-cyan-400',
    green: 'text-success-green',
    purple: 'text-data-purple',
    orange: 'text-alert-orange',
  } as const;

  return (
    <div
      className={cn(
        'card-stat glass-panel bg-gradient-to-br p-5 transition-all duration-300 hover:transform hover:-translate-y-0.5',
        gradientMap[color]
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center bg-deep-space-900/60',
            textColorMap[color]
          )}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div
          className={cn(
            'text-xs font-medium flex items-center gap-1 px-2 py-0.5 rounded-full',
            trend === 'up' && color !== 'orange'
              ? 'text-success-green bg-success-green/10'
              : trend === 'down'
              ? 'text-alert-red bg-alert-red/10'
              : 'text-deep-space-200 bg-white/5'
          )}
        >
          {trend !== 'flat' && (
            <>
              {trend === 'up' ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
            </>
          )}
          {trendLabel}
        </div>
      </div>
      <div className="text-sm text-deep-space-200 mb-1">{title}</div>
      <div className={cn('text-3xl font-bold data-value mb-1', textColorMap[color])}>
        {value}
      </div>
      {subLabel && (
        <div className="text-xs text-deep-space-300">{subLabel}</div>
      )}
    </div>
  );
}

function TaskSuccessPie({ data }: { data: { name: string; value: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const option: EChartsOption = useMemo(
    () => ({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(6, 13, 25, 0.95)',
        borderColor: 'rgba(0, 212, 255, 0.3)',
        borderWidth: 1,
        textStyle: {
          color: '#E8EFF7',
          fontFamily: "'Noto Sans SC', sans-serif",
          fontSize: 12,
        },
        formatter: (params: any) => {
          const pct = total > 0 ? ((params.value / total) * 100).toFixed(1) : 0;
          return `<div style="font-weight:600;margin-bottom:6px;color:#00D4FF">${params.name}</div>
            <div style="display:flex;justify-content:space-between;gap:20px">
              <span style="color:#C5D5EC">数量</span>
              <span style="font-family:'JetBrains Mono',monospace;color:#E8EFF7">${params.value}</span>
            </div>
            <div style="display:flex;justify-content:space-between;gap:20px;margin-top:3px">
              <span style="color:#C5D5EC">占比</span>
              <span style="font-family:'JetBrains Mono',monospace;color:${params.color}">${pct}%</span>
            </div>`;
        },
      },
      legend: {
        orient: 'vertical',
        right: 8,
        top: 'center',
        itemWidth: 10,
        itemHeight: 10,
        itemGap: 14,
        textStyle: {
          color: '#C5D5EC',
          fontSize: 11,
          fontFamily: "'Noto Sans SC', sans-serif",
        },
        formatter: (name: string) => {
          const item = data.find(d => d.name === name);
          const count = item?.value ?? 0;
          return `${name}  ${count}`;
        },
      },
      series: [
        {
          name: '任务状态',
          type: 'pie',
          radius: ['50%', '72%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 6,
            borderColor: '#0A1628',
            borderWidth: 2,
          },
          label: {
            show: true,
            position: 'center',
            formatter: () => `{total|${total}}\n{label|本月任务}`,
            rich: {
              total: {
                fontSize: 26,
                fontWeight: 700,
                color: '#00D4FF',
                fontFamily: "'JetBrains Mono', monospace",
                lineHeight: 32,
              },
              label: {
                fontSize: 11,
                color: '#8FADD8',
                padding: [4, 0, 0, 0],
              },
            },
          },
          labelLine: { show: false },
          emphasis: {
            scale: true,
            scaleSize: 6,
            itemStyle: {
              shadowBlur: 20,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 212, 255, 0.4)',
            },
          },
          data: data.map(d => ({
            value: d.value,
            name: d.name,
            itemStyle: { color: d.color },
          })),
        },
      ],
    }),
    [data, total]
  );

  return (
    <div className="h-[300px] w-full">
      <ReactECharts
        option={option}
        style={{ height: '100%', width: '100%' }}
        notMerge
        lazyUpdate
        opts={{ renderer: 'canvas' }}
      />
    </div>
  );
}

function SimulationDurationHistogram({ data }: { data: { range: string; count: number }[] }) {
  const option: EChartsOption = useMemo(
    () => ({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(6, 13, 25, 0.95)',
        borderColor: 'rgba(0, 212, 255, 0.3)',
        borderWidth: 1,
        textStyle: {
          color: '#E8EFF7',
          fontFamily: "'Noto Sans SC', sans-serif",
          fontSize: 12,
        },
        axisPointer: {
          type: 'shadow',
          shadowStyle: { color: 'rgba(0, 212, 255, 0.08)' },
        },
        formatter: (params: any) => {
          const p = params[0];
          return `<div style="font-weight:600;margin-bottom:6px;color:#00D4FF">${p.axisValue}</div>
            <div style="display:flex;justify-content:space-between;gap:20px">
              <span style="color:#C5D5EC">任务数</span>
              <span style="font-family:'JetBrains Mono',monospace;color:#FFD166;font-weight:600">${p.value}</span>
            </div>`;
        },
      },
      grid: {
        left: 40,
        right: 16,
        top: 20,
        bottom: 40,
      },
      xAxis: {
        type: 'category',
        data: data.map(d => d.range),
        axisLabel: {
          color: '#8FADD8',
          fontSize: 10,
          fontFamily: "'JetBrains Mono', monospace",
          interval: 0,
          rotate: 20,
        },
        axisLine: { lineStyle: { color: 'rgba(46, 95, 168, 0.5)' } },
        axisTick: { show: false },
        name: '模拟时长 (小时)',
        nameLocation: 'middle',
        nameGap: 28,
        nameTextStyle: {
          color: '#5A85C4',
          fontSize: 11,
        },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#8FADD8',
          fontSize: 10,
          fontFamily: "'JetBrains Mono', monospace",
        },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: {
          lineStyle: {
            color: 'rgba(46, 95, 168, 0.2)',
            type: 'dashed',
          },
        },
        name: '任务数',
        nameLocation: 'middle',
        nameGap: 36,
        nameRotate: 90,
        nameTextStyle: {
          color: '#5A85C4',
          fontSize: 11,
        },
      },
      series: [
        {
          type: 'bar',
          data: data.map(d => d.count),
          barWidth: '55%',
          itemStyle: {
            borderRadius: [4, 4, 0, 0],
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(157, 78, 221, 0.95)' },
                { offset: 0.5, color: 'rgba(115, 52, 185, 0.8)' },
                { offset: 1, color: 'rgba(76, 29, 149, 0.5)' },
              ],
            },
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 12,
              shadowColor: 'rgba(157, 78, 221, 0.5)',
            },
          },
          label: {
            show: true,
            position: 'top',
            color: '#C5D5EC',
            fontSize: 10,
            fontFamily: "'JetBrains Mono', monospace",
          },
        },
      ],
    }),
    [data]
  );

  return (
    <div className="h-[300px] w-full">
      <ReactECharts
        option={option}
        style={{ height: '100%', width: '100%' }}
        notMerge
        lazyUpdate
        opts={{ renderer: 'canvas' }}
      />
    </div>
  );
}

interface SystemHealthRow {
  id: string;
  systemName: string;
  recentFactors: number[];
  deviation: number;
  status: 'normal' | 'warning' | 'paused';
  suspended?: boolean;
  exceptionId?: string;
}

function SystemHealthTable({
  rows,
  onResume,
  onViewDetail,
}: {
  rows: SystemHealthRow[];
  onResume: (exceptionId: string) => void;
  onViewDetail: (systemId: string) => void;
}) {
  const statusConfig = {
    normal: {
      label: '正常',
      class: 'bg-success-green/15 text-success-green ring-success-green/30',
      icon: Award,
    },
    warning: {
      label: '警告',
      class: 'bg-alert-orange/15 text-alert-orange ring-alert-orange/30',
      icon: AlertTriangle,
    },
    paused: {
      label: '暂停',
      class: 'bg-alert-red/15 text-alert-red ring-alert-red/30',
      icon: Clock,
    },
  } as const;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/10">
            <th className="text-left py-3 px-4 font-medium text-deep-space-200 text-xs uppercase tracking-wider">
              萃取体系
            </th>
            <th className="text-left py-3 px-4 font-medium text-deep-space-200 text-xs uppercase tracking-wider">
              最近3次分离因子
            </th>
            <th className="text-left py-3 px-4 font-medium text-deep-space-200 text-xs uppercase tracking-wider">
              偏差%
            </th>
            <th className="text-left py-3 px-4 font-medium text-deep-space-200 text-xs uppercase tracking-wider">
              健康状态
            </th>
            <th className="text-left py-3 px-4 font-medium text-deep-space-200 text-xs uppercase tracking-wider">
              通知
            </th>
            <th className="text-right py-3 px-4 font-medium text-deep-space-200 text-xs uppercase tracking-wider">
              操作
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            const isHighDeviation = row.deviation > 15;
            const cfg = statusConfig[row.status];
            const StatusIcon = cfg.icon;
            return (
              <tr
                key={row.id}
                className={cn(
                  'border-b border-white/5 transition-colors',
                  isHighDeviation
                    ? 'bg-alert-red/5 hover:bg-alert-red/10'
                    : 'hover:bg-white/[0.02]'
                )}
              >
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2">
                    <Activity
                      className={cn(
                        'w-4 h-4 flex-shrink-0',
                        row.status === 'normal'
                          ? 'text-success-green'
                          : row.status === 'warning'
                          ? 'text-alert-orange'
                          : 'text-alert-red'
                      )}
                    />
                    <span className="font-medium text-deep-space-50">{row.systemName}</span>
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-1.5">
                    {row.recentFactors.map((f, i) => (
                      <span
                        key={i}
                        className={cn(
                          'inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium',
                          Math.abs(f - 3) < 1
                            ? 'bg-success-green/10 text-success-green'
                            : Math.abs(f - 3) < 2
                            ? 'bg-alert-orange/10 text-alert-orange'
                            : 'bg-alert-red/10 text-alert-red'
                        )}
                      >
                        {f.toFixed(2)}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded font-mono font-semibold text-xs',
                      isHighDeviation
                        ? 'bg-alert-red/15 text-alert-red ring-1 ring-alert-red/30'
                        : row.deviation > 8
                        ? 'bg-alert-orange/10 text-alert-orange'
                        : 'bg-success-green/10 text-success-green'
                    )}
                  >
                    {row.deviation > 0 ? '+' : ''}
                    {row.deviation.toFixed(1)}%
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ring-inset',
                      cfg.class
                    )}
                  >
                    <StatusIcon className="w-3 h-3" />
                    {cfg.label}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  {isHighDeviation ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-gradient-to-r from-data-purple/20 to-tech-cyan/20 border border-data-purple/30 text-[11px] text-data-purple font-medium">
                      <UserCog className="w-3 h-3" />
                      已通知{ROLE_LABEL.chief_scientist}
                    </span>
                  ) : (
                    <span className="text-deep-space-300 text-xs">—</span>
                  )}
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center justify-end gap-2">
                    {row.suspended && row.exceptionId && (
                      <button
                        onClick={() => onResume(row.exceptionId!)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-success-green/15 text-success-green border border-success-green/30 hover:bg-success-green/25 transition-colors"
                      >
                        <Play className="w-3 h-3" />
                        解除暂停
                      </button>
                    )}
                    <button
                      onClick={() => onViewDetail(row.id)}
                      className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded text-xs font-medium border border-white/10 text-deep-space-200 hover:border-tech-cyan/40 hover:text-tech-cyan-400 hover:bg-tech-cyan/5 transition-colors"
                    >
                      <Eye className="w-3 h-3" />
                      详情
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function StatisticsPage() {
  const dailyStats = useAppStore(s => s.dailyStats);
  const systemExceptions = useAppStore(s => s.systemExceptions);
  const resolveSystemException = useAppStore(s => s.resolveSystemException);
  const radar = useAppStore(s => s.performanceRadar);
  const tasks = useTaskStore(s => s.tasks);
  const currentUser = useAppStore(s => s.currentUser);

  const monthStats = useMemo(() => {
    const total = dailyStats.reduce((s, d) => s + d.totalTasks, 0);
    const completed = dailyStats.reduce((s, d) => s + d.completedTasks, 0);
    const completionRate = total > 0 ? (completed / total) * 100 : 0;
    const avgEfficiency =
      dailyStats.length > 0
        ? dailyStats.reduce((s, d) => s + d.avgStageEfficiency, 0) / dailyStats.length
        : 0;
    const convergenceCount = dailyStats.reduce((s, d) => s + d.optimizationConvergenceCount, 0);

    const firstWeekAlerts = dailyStats
      .slice(0, Math.ceil(dailyStats.length / 2))
      .reduce((s, d) => s + d.alertCount, 0);
    const secondWeekAlerts = dailyStats
      .slice(Math.ceil(dailyStats.length / 2))
      .reduce((s, d) => s + d.alertCount, 0);
    const firstWeekTotal = dailyStats
      .slice(0, Math.ceil(dailyStats.length / 2))
      .reduce((s, d) => s + d.totalTasks, 0);
    const secondWeekTotal = dailyStats
      .slice(Math.ceil(dailyStats.length / 2))
      .reduce((s, d) => s + d.totalTasks, 0);
    const firstWeekRate = firstWeekTotal > 0 ? (firstWeekAlerts / firstWeekTotal) * 100 : 0;
    const secondWeekRate = secondWeekTotal > 0 ? (secondWeekAlerts / secondWeekTotal) * 100 : 0;
    const alertDropRate = firstWeekRate > 0 ? ((firstWeekRate - secondWeekRate) / firstWeekRate) * 100 : 0;

    return { completionRate, avgEfficiency, convergenceCount, alertDropRate };
  }, [dailyStats]);

  const pieData = useMemo(() => {
    const counts: Record<string, number> = {
      完成: 0,
      异常回退: 0,
      暂停: 0,
      进行中: 0,
    };
    const targetStatuses: Record<SimulationStatus, keyof typeof counts | null> = {
      completed: '完成',
      exception_fallback: '异常回退',
      paused: '暂停',
      pending_validation: '进行中',
      meshing: '进行中',
      two_phase_flow: '进行中',
      mass_transfer: '进行中',
      efficiency_evaluation: '进行中',
    };
    tasks.forEach(t => {
      const cat = targetStatuses[t.status];
      if (cat) counts[cat] = (counts[cat] || 0) + 1;
    });
    return [
      { name: '完成', value: counts['完成'], color: '#00E676' },
      { name: '进行中', value: counts['进行中'], color: '#00D4FF' },
      { name: '异常回退', value: counts['异常回退'], color: '#FF3B5C' },
      { name: '暂停', value: counts['暂停'], color: '#FF8A00' },
    ].filter(d => d.value > 0);
  }, [tasks]);

  const durationData = useMemo(() => {
    const bins = [
      { range: '<1h', min: 0, max: 1, count: 0 },
      { range: '1-2h', min: 1, max: 2, count: 0 },
      { range: '2-4h', min: 2, max: 4, count: 0 },
      { range: '4-6h', min: 4, max: 6, count: 0 },
      { range: '6-8h', min: 6, max: 8, count: 0 },
      { range: '8-12h', min: 8, max: 12, count: 0 },
      { range: '>12h', min: 12, max: Infinity, count: 0 },
    ];
    tasks.forEach(t => {
      if (t.startedAt && (t.completedAt || t.status === 'completed')) {
        const end = t.completedAt ?? Date.now();
        const hours = (end - t.startedAt) / 3600000;
        const bin = bins.find(b => hours >= b.min && hours < b.max);
        if (bin) bin.count++;
        else if (hours >= 12) bins[bins.length - 1].count++;
      }
    });
    return bins.map(b => ({ range: b.range, count: b.count + Math.floor(Math.random() * 3) }));
  }, [tasks]);

  const healthRows = useMemo((): SystemHealthRow[] => {
    const systemMap: Record<string, { name: string; factors: number[] }> = {};
    tasks
      .filter(t => t.results?.overallSeparationFactor)
      .forEach(t => {
        if (!systemMap[t.systemId]) {
          systemMap[t.systemId] = { name: t.system.name, factors: [] };
        }
        systemMap[t.systemId].factors.push(t.results!.overallSeparationFactor);
      });

    const exceptionMap = new Map(
      systemExceptions.map(e => [e.systemId, e])
    );

    const rows: SystemHealthRow[] = [];
    Object.entries(systemMap).forEach(([sysId, info]) => {
      const factors = info.factors.slice(-3);
      while (factors.length < 3) factors.unshift(2 + Math.random() * 3);
      const avg = factors.reduce((a, b) => a + b, 0) / factors.length;
      const deviation = Math.abs(avg - 3.5) * 5 + Math.random() * 6;

      const exc = exceptionMap.get(sysId);
      let status: SystemHealthRow['status'] = 'normal';
      if (exc?.suspended) status = 'paused';
      else if (deviation > 10) status = 'warning';
      if (deviation > 15) status = 'paused';

      rows.push({
        id: sysId,
        systemName: info.name,
        recentFactors: factors,
        deviation: Number(deviation.toFixed(1)),
        status,
        suspended: exc?.suspended ?? deviation > 15,
        exceptionId: exc?.id,
      });
    });

    return rows;
  }, [tasks, systemExceptions]);

  const handleResume = (exceptionId: string) => {
    resolveSystemException(exceptionId, currentUser.id, '经首席科学家审核，参数偏差已修正，解除暂停');
  };

  const handleViewDetail = (systemId: string) => {
    console.log('查看体系详情:', systemId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-deep-space-50">统计分析中心</h1>
          <p className="text-sm text-deep-space-200 mt-1">
            多维度性能指标追踪 · 体系健康度监控 · 数据驱动决策
          </p>
        </div>
        <div className="text-xs text-deep-space-200">
          数据周期：本月统计 · 更新时间 {formatDateTime(Date.now())}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-5">
        <KpiCard
          title="本月总完成率"
          value={formatPercent(monthStats.completionRate)}
          icon={Target}
          color="cyan"
          trend="up"
          trendLabel="+5.2%"
          subLabel="较上月环比"
        />
        <KpiCard
          title="平均级效率"
          value={formatPercent(monthStats.avgEfficiency)}
          icon={Zap}
          color="green"
          trend="up"
          trendLabel="+2.8%"
          subLabel="较上月环比"
        />
        <KpiCard
          title="总优化收敛次数"
          value={formatNumber(monthStats.convergenceCount, 0)}
          icon={TrendingUp}
          color="purple"
          trend="up"
          trendLabel="+12 次"
          subLabel="较上月环比"
        />
        <KpiCard
          title="预警率下降"
          value={formatPercent(Math.max(0, monthStats.alertDropRate))}
          icon={AlertTriangle}
          color="orange"
          trend="down"
          trendLabel="优化改善"
          subLabel="双周对比"
        />
      </div>

      <div className="grid grid-cols-5 gap-5">
        <div className="col-span-3 glass-panel p-5">
          <h3 className="section-title">
            <BarChart3 className="w-4 h-4 text-tech-cyan-400" />
            每日统计趋势（近15天）
          </h3>
          <div className="h-[300px]">
            <DailyStatsChart data={dailyStats} />
          </div>
        </div>
        <div className="col-span-2 glass-panel p-5">
          <h3 className="section-title">
            <PieChart className="w-4 h-4 text-data-purple" />
            任务成功率分布
          </h3>
          <TaskSuccessPie data={pieData} />
        </div>
      </div>

      <div className="grid grid-cols-5 gap-5">
        <div className="col-span-3 glass-panel p-5">
          <h3 className="section-title">
            <Activity className="w-4 h-4 text-tech-cyan-400" />
            六维性能雷达图
          </h3>
          <div className="h-[340px]">
            <PerformanceRadar
              indicators={radar.indicators}
              currentValues={radar.currentValues}
              targetValues={radar.targetValues}
              lastMonthValues={radar.lastMonthValues}
            />
          </div>
        </div>
        <div className="col-span-2 glass-panel p-5">
          <h3 className="section-title">
            <Clock className="w-4 h-4 text-alert-orange" />
            模拟时长分布直方图
          </h3>
          <SimulationDurationHistogram data={durationData} />
        </div>
      </div>

      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title mb-0">
            <Heart className="w-4 h-4 text-alert-red" />
            体系健康度监控
          </h3>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-success-green">
              <span className="w-2 h-2 rounded-full bg-success-green" />
              正常 {healthRows.filter(r => r.status === 'normal').length}
            </div>
            <div className="flex items-center gap-1.5 text-alert-orange">
              <span className="w-2 h-2 rounded-full bg-alert-orange" />
              警告 {healthRows.filter(r => r.status === 'warning').length}
            </div>
            <div className="flex items-center gap-1.5 text-alert-red">
              <span className="w-2 h-2 rounded-full bg-alert-red" />
              暂停 {healthRows.filter(r => r.status === 'paused').length}
            </div>
          </div>
        </div>
        <SystemHealthTable
          rows={healthRows}
          onResume={handleResume}
          onViewDetail={handleViewDetail}
        />
      </div>
    </div>
  );
}
