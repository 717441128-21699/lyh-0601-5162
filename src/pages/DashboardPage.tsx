import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import {
  Activity,
  Target,
  TrendingUp,
  Zap,
  AlertTriangle,
  ChevronRight,
  BarChart3,
  Clock,
  Play,
  Pause,
  AlertCircle,
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { useTaskStore } from '@/stores/useTaskStore';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/StatusBadge';
import { ProgressBar } from '@/components/common/ProgressBar';
import { STATUS_ORDER, STATUS_LABEL } from '@/types';
import type { SimulationStatus, TaskAlert } from '@/types';
import { formatNumber, formatPercent, formatDateTime, getRelativeTime } from '@/utils/format';
import { cn } from '@/lib/utils';

function SparklineChart({ data, color }: { data: number[]; color: string }) {
  const option = useMemo(() => ({
    grid: { top: 2, right: 2, bottom: 2, left: 2 },
    xAxis: { type: 'category', show: false, data: data.map((_, i) => i) },
    yAxis: { type: 'value', show: false, min: 'dataMin', max: 'dataMax' },
    series: [{
      type: 'line',
      data,
      smooth: true,
      symbol: 'none',
      lineStyle: { color, width: 2 },
      areaStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: `${color}40` }, { offset: 1, color: `${color}00` }],
        },
      },
    }],
  }), [data, color]);
  return <div className="w-full h-10"><ReactECharts option={option} style={{ height: '100%', width: '100%' }} /></div>;
}

function StatCard({
  title, value, icon: Icon, color, sparkline, trend, trendLabel,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  color: string;
  sparkline: number[];
  trend: 'up' | 'down' | 'flat';
  trendLabel: string;
}) {
  const gradientMap: Record<string, string> = {
    cyan: 'from-tech-cyan-600/20 to-tech-cyan-400/5 border-tech-cyan/20',
    green: 'from-success-green/20 to-emerald-400/5 border-success-green/20',
    purple: 'from-data-purple/20 to-data-violet/5 border-data-purple/20',
    orange: 'from-alert-orange/20 to-amber-400/5 border-alert-orange/20',
  };
  const textColorMap: Record<string, string> = {
    cyan: 'text-tech-cyan-400',
    green: 'text-success-green',
    purple: 'text-data-purple',
    orange: 'text-alert-orange',
  };
  const sparkColorMap: Record<string, string> = {
    cyan: '#00D4FF',
    green: '#00E676',
    purple: '#9D4EDD',
    orange: '#FF8A00',
  };
  return (
    <div className={cn(
      'card-stat glass-panel bg-gradient-to-br', gradientMap[color]
    )}>
      <div className="flex items-start justify-between mb-3">
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center bg-deep-space-900/60', textColorMap[color])}>
          <Icon className="w-5 h-5" />
        </div>
        <div className={cn('text-xs font-medium flex items-center gap-1',
          trend === 'up' ? 'text-success-green' : trend === 'down' ? 'text-alert-red' : 'text-deep-space-200'
        )}>
          {trend !== 'flat' && <TrendingUp className={cn('w-3.5 h-3.5', trend === 'down' && 'rotate-180')} />}
          {trendLabel}
        </div>
      </div>
      <div className="text-sm text-deep-space-200 mb-1">{title}</div>
      <div className={cn('text-3xl font-bold data-value mb-3', textColorMap[color])}>{value}</div>
      <SparklineChart data={sparkline} color={sparkColorMap[color]} />
    </div>
  );
}

function PerformanceRadar() {
  const radar = useAppStore(s => s.performanceRadar);
  const option = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item' },
    legend: {
      data: ['当前值', '目标值', '上月值'],
      textStyle: { color: '#8FADD8', fontSize: 11 },
      bottom: 0,
      itemWidth: 12,
      itemHeight: 8,
    },
    radar: {
      indicator: radar.indicators.map(i => ({ name: i.name, max: i.max })),
      shape: 'polygon',
      splitNumber: 4,
      axisName: { color: '#C5D5EC', fontSize: 11 },
      splitLine: { lineStyle: { color: 'rgba(143, 173, 216, 0.15)' } },
      splitArea: { areaStyle: { color: ['rgba(0, 212, 255, 0.02)', 'rgba(0, 212, 255, 0.05)'] } },
      axisLine: { lineStyle: { color: 'rgba(143, 173, 216, 0.25)' } },
    },
    series: [{
      type: 'radar',
      emphasis: { lineStyle: { width: 3 } },
      data: [
        {
          value: radar.currentValues,
          name: '当前值',
          lineStyle: { color: '#00D4FF', width: 2 },
          areaStyle: { color: 'rgba(0, 212, 255, 0.25)' },
          itemStyle: { color: '#00D4FF' },
          symbol: 'circle',
          symbolSize: 6,
        },
        {
          value: radar.targetValues,
          name: '目标值',
          lineStyle: { color: '#00E676', width: 2, type: 'dashed' },
          areaStyle: { color: 'rgba(0, 230, 118, 0.08)' },
          itemStyle: { color: '#00E676' },
          symbol: 'diamond',
          symbolSize: 5,
        },
        {
          value: radar.lastMonthValues,
          name: '上月值',
          lineStyle: { color: '#9D4EDD', width: 1.5, type: 'dotted' },
          areaStyle: { color: 'rgba(157, 78, 221, 0.1)' },
          itemStyle: { color: '#9D4EDD' },
          symbol: 'rect',
          symbolSize: 4,
        },
      ],
    }],
  }), [radar]);
  return <ReactECharts option={option} style={{ height: '320px', width: '100%' }} />;
}

function AlertLevelBadge({ level }: { level: TaskAlert['level'] }) {
  const map = {
    warning: { label: '警告', class: 'bg-alert-orange/15 text-alert-orange ring-alert-orange/30' },
    critical: { label: '严重', class: 'bg-alert-red/15 text-alert-red ring-alert-red/30' },
    emergency: { label: '紧急', class: 'bg-alert-emergency/20 text-white ring-alert-emergency/40' },
  } as const;
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ring-1 ring-inset', map[level].class)}>
      {map[level].label}
    </span>
  );
}

function TopAlertsList() {
  const navigate = useNavigate();
  const tasks = useTaskStore(s => s.tasks);
  const activeAlerts = useMemo(() => {
    const all: TaskAlert[] = [];
    tasks.forEach(t => all.push(...t.alerts.filter(a => a.status === 'pending')));
    return all.sort((a, b) => b.detectedAt - a.detectedAt);
  }, [tasks]);
  const topAlerts = activeAlerts.slice(0, 5);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="section-title mb-0">
          <AlertTriangle className="w-4 h-4 text-alert-orange" />
          最新预警 Top5
        </h3>
        <span className="text-xs text-deep-space-200">{activeAlerts.length} 条待处理</span>
      </div>
      {topAlerts.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-deep-space-300 text-sm py-8">
          暂无待处理预警
        </div>
      ) : (
        <div className="space-y-2 flex-1 overflow-y-auto">
          {topAlerts.map(alert => (
            <div
              key={alert.id}
              onClick={() => navigate(`/tasks/${alert.taskId}`)}
              className="glass-panel-hover p-3 cursor-pointer text-sm"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <AlertLevelBadge level={alert.level} />
                <span className="text-[10px] text-deep-space-300 whitespace-nowrap">
                  {getRelativeTime(alert.detectedAt)}
                </span>
              </div>
              <p className="text-deep-space-50 text-xs leading-relaxed line-clamp-2 mb-1.5">
                {alert.message}
              </p>
              <div className="flex items-center justify-between text-[11px] text-deep-space-200">
                <span>第 {alert.stage} 级</span>
                <span className="flex items-center gap-0.5 text-tech-cyan-400 hover:text-tech-cyan-300">
                  查看详情 <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusDistribution() {
  const tasks = useTaskStore(s => s.tasks);
  const counts = useMemo(() => {
    const map: Record<SimulationStatus, number> = {
      pending_validation: 0, meshing: 0, two_phase_flow: 0,
      mass_transfer: 0, efficiency_evaluation: 0, completed: 0,
      exception_fallback: 0, paused: 0,
    };
    tasks.forEach(t => { map[t.status] = (map[t.status] || 0) + 1; });
    return map;
  }, [tasks]);

  const total = tasks.length;
  const inProgress = ['meshing', 'two_phase_flow', 'mass_transfer', 'efficiency_evaluation']
    .reduce((s, k) => s + (counts[k as SimulationStatus] || 0), 0);

  return (
    <div className="glass-panel p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="section-title mb-0">
          <BarChart3 className="w-4 h-4 text-tech-cyan-400" />
          任务状态流转分布
        </h3>
        <div className="flex items-center gap-4 text-xs">
          <span className="text-deep-space-200">总计 <span className="text-tech-cyan-400 font-semibold data-value">{total}</span></span>
          <span className="text-deep-space-200">进行中 <span className="text-success-green font-semibold data-value">{inProgress}</span></span>
          <span className="text-deep-space-200">已完成 <span className="text-data-purple font-semibold data-value">{counts.completed}</span></span>
        </div>
      </div>
      <div className="grid grid-cols-6 gap-3">
        {STATUS_ORDER.map(status => {
          const count = counts[status] || 0;
          const pct = total > 0 ? (count / total) * 100 : 0;
          return (
            <div
              key={status}
              className="relative p-3 rounded-lg bg-deep-space-900/50 border border-white/5 hover:border-tech-cyan/20 transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <StatusBadge status={status} size="sm" showIcon={false} />
                <span className="text-lg font-bold data-value text-deep-space-50">{count}</span>
              </div>
              <div className="h-1.5 rounded-full bg-deep-space-900/80 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-tech-cyan-600 to-tech-cyan-400 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="mt-1.5 text-[10px] text-deep-space-300 text-right">{formatPercent(pct)}</div>
              <div className="mt-1 text-[10px] text-deep-space-300 truncate">{STATUS_LABEL[status]}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DailyStatsChart() {
  const dailyStats = useAppStore(s => s.dailyStats);
  const option = useMemo(() => {
    const dates = dailyStats.map(d => d.date.slice(5));
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(6, 13, 25, 0.95)',
        borderColor: 'rgba(0, 212, 255, 0.3)',
        textStyle: { color: '#E8EFF7', fontSize: 12 },
      },
      legend: {
        data: ['完成率(%)', '平均级效率(%)', '收敛次数'],
        textStyle: { color: '#8FADD8', fontSize: 11 },
        top: 0,
        itemWidth: 12,
        itemHeight: 8,
      },
      grid: { top: 40, right: 40, bottom: 24, left: 40 },
      xAxis: {
        type: 'category',
        data: dates,
        axisLine: { lineStyle: { color: 'rgba(143, 173, 216, 0.25)' } },
        axisLabel: { color: '#8FADD8', fontSize: 10 },
        axisTick: { show: false },
      },
      yAxis: [
        {
          type: 'value',
          name: '%',
          min: 0, max: 100,
          axisLine: { show: false },
          splitLine: { lineStyle: { color: 'rgba(143, 173, 216, 0.1)' } },
          axisLabel: { color: '#8FADD8', fontSize: 10 },
        },
        {
          type: 'value',
          name: '次数',
          min: 0,
          axisLine: { show: false },
          splitLine: { show: false },
          axisLabel: { color: '#8FADD8', fontSize: 10 },
        },
      ],
      series: [
        {
          name: '完成率(%)',
          type: 'line',
          smooth: true,
          data: dailyStats.map(d => d.completionRate),
          lineStyle: { color: '#00D4FF', width: 2.5 },
          itemStyle: { color: '#00D4FF' },
          symbol: 'circle',
          symbolSize: 5,
          areaStyle: {
            color: {
              type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [{ offset: 0, color: 'rgba(0, 212, 255, 0.3)' }, { offset: 1, color: 'rgba(0, 212, 255, 0)' }],
            },
          },
        },
        {
          name: '平均级效率(%)',
          type: 'line',
          smooth: true,
          data: dailyStats.map(d => d.avgStageEfficiency),
          lineStyle: { color: '#00E676', width: 2 },
          itemStyle: { color: '#00E676' },
          symbol: 'circle',
          symbolSize: 4,
        },
        {
          name: '收敛次数',
          type: 'bar',
          yAxisIndex: 1,
          data: dailyStats.map(d => d.optimizationConvergenceCount),
          barWidth: '35%',
          itemStyle: {
            color: {
              type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [{ offset: 0, color: 'rgba(157, 78, 221, 0.8)' }, { offset: 1, color: 'rgba(123, 44, 191, 0.3)' }],
            },
            borderRadius: [4, 4, 0, 0],
          },
        },
      ],
    };
  }, [dailyStats]);
  return <ReactECharts option={option} style={{ height: '300px', width: '100%' }} />;
}

function RunningTaskCard({ taskId }: { taskId: string }) {
  const navigate = useNavigate();
  const task = useTaskStore(s => s.getTaskById(taskId));
  if (!task) return null;

  const isRunning = ['meshing', 'two_phase_flow', 'mass_transfer', 'efficiency_evaluation'].includes(task.status);
  const pendingAlerts = task.alerts.filter(a => a.status === 'pending').length;

  return (
    <div
      onClick={() => navigate(`/tasks/${task.id}`)}
      className="glass-panel-hover p-4 cursor-pointer"
    >
      <div className="flex items-start justify-between mb-2.5">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-deep-space-50 truncate pr-2">{task.name}</h4>
          <p className="text-[11px] text-deep-space-300 mt-0.5">{task.system.name}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <StatusBadge status={task.status} size="sm" />
          <PriorityBadge priority={task.priority} />
        </div>
      </div>
      <ProgressBar value={task.progress} showLabel={true} height="h-2" color="cyan" />
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
        <div className="flex items-center gap-3 text-[11px] text-deep-space-200">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDateTime(task.createdAt)}
          </span>
          {pendingAlerts > 0 && (
            <span className="flex items-center gap-1 text-alert-orange">
              <AlertCircle className="w-3 h-3" />
              {pendingAlerts} 条预警
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {isRunning ? (
            <Play className="w-3.5 h-3.5 text-success-green animate-pulse" />
          ) : task.status === 'paused' ? (
            <Pause className="w-3.5 h-3.5 text-deep-space-200" />
          ) : null}
          <span className="text-[11px] text-tech-cyan-400 flex items-center gap-0.5">
            详情 <ChevronRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </div>
  );
}

function RunningTasksPreview() {
  const navigate = useNavigate();
  const tasks = useTaskStore(s => s.tasks);
  const runningTasks = tasks.filter(t =>
    ['meshing', 'two_phase_flow', 'mass_transfer', 'efficiency_evaluation', 'pending_validation'].includes(t.status)
  ).slice(0, 4);

  return (
    <div className="glass-panel p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="section-title mb-0">
          <Activity className="w-4 h-4 text-success-green" />
          模拟中任务实时预览
          {runningTasks.length > 0 && (
            <span className="ml-2 flex items-center gap-1 text-[11px] text-success-green font-normal">
              <span className="w-1.5 h-1.5 rounded-full bg-success-green animate-pulse" />
              运行中
            </span>
          )}
        </h3>
        <button
          onClick={() => navigate('/tasks')}
          className="text-xs text-tech-cyan-400 hover:text-tech-cyan-300 flex items-center gap-0.5 transition-colors"
        >
          查看全部 <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
      {runningTasks.length === 0 ? (
        <div className="text-center py-10 text-deep-space-300 text-sm">暂无进行中的任务</div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {runningTasks.map(task => (
            <RunningTaskCard key={task.id} taskId={task.id} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const dailyStats = useAppStore(s => s.dailyStats);
  const todayStat = dailyStats[dailyStats.length - 1];
  const yesterdayStat = dailyStats[dailyStats.length - 2];
  const tasks = useTaskStore(s => s.tasks);
  const activeTasks = tasks.filter(t =>
    ['meshing', 'two_phase_flow', 'mass_transfer', 'efficiency_evaluation'].includes(t.status)
  ).length;

  const completionRateData = dailyStats.slice(-7).map(d => d.completionRate);
  const efficiencyData = dailyStats.slice(-7).map(d => d.avgStageEfficiency);
  const convergenceData = dailyStats.slice(-7).map(d => d.optimizationConvergenceCount);
  const activeData = dailyStats.slice(-7).map((_, i) => {
    const base = 4;
    return base + (i % 3);
  });

  const completionTrend = todayStat && yesterdayStat
    ? (todayStat.completionRate - yesterdayStat.completionRate)
    : 0;
  const efficiencyTrend = todayStat && yesterdayStat
    ? (todayStat.avgStageEfficiency - yesterdayStat.avgStageEfficiency)
    : 0;
  const convergenceTrend = todayStat && yesterdayStat
    ? (todayStat.optimizationConvergenceCount - yesterdayStat.optimizationConvergenceCount)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-deep-space-50">控制中心仪表盘</h1>
          <p className="text-sm text-deep-space-200 mt-1">稀土萃取模拟优化平台 · 实时数据总览</p>
        </div>
        <div className="text-xs text-deep-space-200">
          数据更新时间: {formatDateTime(Date.now())}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-5">
        <StatCard
          title="今日模拟完成率"
          value={formatPercent(todayStat?.completionRate ?? 0)}
          icon={Target}
          color="cyan"
          sparkline={completionRateData}
          trend={completionTrend > 0 ? 'up' : completionTrend < 0 ? 'down' : 'flat'}
          trendLabel={`${completionTrend >= 0 ? '+' : ''}${formatNumber(completionTrend, 1)}%`}
        />
        <StatCard
          title="平均级效率"
          value={formatPercent(todayStat?.avgStageEfficiency ?? 0)}
          icon={Zap}
          color="green"
          sparkline={efficiencyData}
          trend={efficiencyTrend > 0 ? 'up' : efficiencyTrend < 0 ? 'down' : 'flat'}
          trendLabel={`${efficiencyTrend >= 0 ? '+' : ''}${formatNumber(efficiencyTrend, 1)}%`}
        />
        <StatCard
          title="优化收敛次数"
          value={String(todayStat?.optimizationConvergenceCount ?? 0)}
          icon={TrendingUp}
          color="purple"
          sparkline={convergenceData}
          trend={convergenceTrend > 0 ? 'up' : convergenceTrend < 0 ? 'down' : 'flat'}
          trendLabel={`${convergenceTrend >= 0 ? '+' : ''}${convergenceTrend} 次`}
        />
        <StatCard
          title="活跃任务数"
          value={String(activeTasks)}
          icon={Activity}
          color="orange"
          sparkline={activeData}
          trend="flat"
          trendLabel="实时统计"
        />
      </div>

      <div className="grid grid-cols-5 gap-5">
        <div className="col-span-3 glass-panel p-5">
          <h3 className="section-title">
            <Activity className="w-4 h-4 text-tech-cyan-400" />
            性能综合雷达图
          </h3>
          <PerformanceRadar />
        </div>
        <div className="col-span-2 glass-panel p-5">
          <TopAlertsList />
        </div>
      </div>

      <StatusDistribution />

      <div className="glass-panel p-5">
        <h3 className="section-title">
          <BarChart3 className="w-4 h-4 text-tech-cyan-400" />
          每日统计趋势（近15天）
        </h3>
        <DailyStatsChart />
      </div>

      <RunningTasksPreview />
    </div>
  );
}
