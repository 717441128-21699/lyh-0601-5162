import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Pause,
  Play,
  RotateCcw,
  Download,
  FileText,
  Settings,
  Share2,
  Clock,
  User,
  Calendar,
  Layers,
  FlaskConical,
  AlertTriangle,
  History,
  CheckSquare,
  Box,
  Beaker,
  Activity,
  Eye,
  BarChart3,
  LineChart,
  PieChart,
  AlertCircle,
  Check,
  ChevronRight,
} from 'lucide-react';
import { useTaskStore } from '@/stores/useTaskStore';
import { useAppStore } from '@/stores/useAppStore';
import { StatusBadge, PriorityBadge, AlertBadge, ApprovalBadge } from '@/components/common/StatusBadge';
import { ProgressBar } from '@/components/common/ProgressBar';
import { STATUS_ORDER, STATUS_LABEL, IMPELLER_LABEL, ALERT_TYPE_LABEL } from '@/types';
import type { TaskAlert, AdjustmentLog } from '@/types';
import { formatDateTime, formatNumber, formatPercent, getRelativeTime, formatDuration } from '@/utils/format';
import { cn } from '@/lib/utils';

type LeftTab = 'timeline' | 'monitor' | 'visualization';
type VisualTab = 'cloud' | 'concentration' | 'efficiency' | 'series';
type RightTab = 'params' | 'geometry' | 'alerts' | 'logs' | 'approvals';

function TaskNotFound() {
  const navigate = useNavigate();
  return (
    <div className="p-6">
      <button
        onClick={() => navigate('/tasks')}
        className="btn-secondary mb-6 flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        返回任务列表
      </button>
      <div className="glass-panel py-24 flex flex-col items-center justify-center">
        <div className="w-20 h-20 rounded-full bg-alert-red/10 flex items-center justify-center mb-6">
          <AlertCircle className="w-10 h-10 text-alert-red" />
        </div>
        <div className="text-deep-space-50 text-xl font-semibold mb-2">任务不存在</div>
        <div className="text-deep-space-200 text-sm mb-6">该任务可能已被删除或ID不正确</div>
        <button
          onClick={() => navigate('/tasks')}
          className="btn-primary flex items-center gap-2"
        >
          <FileText className="w-4 h-4" />
          返回任务列表
        </button>
      </div>
    </div>
  );
}

function LeftSection() {
  const [activeTab, setActiveTab] = useState<LeftTab>('timeline');
  const [visualTab, setVisualTab] = useState<VisualTab>('cloud');

  const tabs: { key: LeftTab; label: string; icon: React.ElementType }[] = [
    { key: 'timeline', label: '状态时间线', icon: History },
    { key: 'monitor', label: '实时监控面板', icon: Activity },
    { key: 'visualization', label: '可视化分析', icon: Eye },
  ];

  const visualTabs: { key: VisualTab; label: string; icon: React.ElementType }[] = [
    { key: 'cloud', label: '两相流云图', icon: Layers },
    { key: 'concentration', label: '浓度轴向分布', icon: LineChart },
    { key: 'efficiency', label: '级效率曲线', icon: BarChart3 },
    { key: 'series', label: '串级预测', icon: PieChart },
  ];

  return (
    <div className="space-y-5">
      <div className="glass-panel overflow-hidden">
        <div className="flex border-b border-white/10">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex-1 px-4 py-3 text-sm font-medium transition-all flex items-center justify-center gap-2 relative',
                activeTab === tab.key
                  ? 'text-tech-cyan-400 bg-tech-cyan/5'
                  : 'text-deep-space-200 hover:text-deep-space-50 hover:bg-white/5'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {activeTab === tab.key && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-tech-cyan-600 to-tech-cyan-400" />
              )}
            </button>
          ))}
        </div>

        <div className="p-5 min-h-[480px]">
          {activeTab === 'timeline' && (
            <div className="space-y-1">
              <div className="text-sm text-deep-space-200 mb-4 flex items-center gap-2">
                <History className="w-4 h-4 text-tech-cyan-400" />
                模拟任务状态流转时间线（预留区域）
              </div>
              <div className="space-y-0">
                {STATUS_ORDER.map((status, idx) => {
                  const isActive = idx === 2;
                  const isDone = idx < 2;
                  return (
                    <div key={status} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={cn(
                          'w-4 h-4 rounded-full ring-4 flex-shrink-0 mt-1',
                          isDone ? 'bg-success-green ring-success-green/20' :
                          isActive ? 'bg-tech-cyan-400 ring-tech-cyan/30 animate-pulse' :
                          'bg-deep-space-800 ring-white/10'
                        )} />
                        {idx < STATUS_ORDER.length - 1 && (
                          <div className={cn(
                            'w-0.5 flex-1 my-1',
                            isDone ? 'bg-success-green/30' : 'bg-white/10'
                          )} style={{ minHeight: 32 }} />
                        )}
                      </div>
                      <div className="pb-4 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={cn(
                            'text-sm font-medium',
                            isActive ? 'text-tech-cyan-400' : isDone ? 'text-deep-space-50' : 'text-deep-space-300'
                          )}>
                            {STATUS_LABEL[status]}
                          </span>
                          {isActive && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-tech-cyan/15 text-tech-cyan-400 ring-1 ring-tech-cyan/30">
                              进行中
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-deep-space-300">
                          {isDone ? `${formatDateTime(Date.now() - (idx + 1) * 3600000)} · 耗时 ${formatDuration((idx + 1) * 2400000)}` :
                           isActive ? `开始于 ${formatDateTime(Date.now() - 3600000)}` : '等待中'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'monitor' && (
            <div className="space-y-4">
              <div className="text-sm text-deep-space-200 mb-2 flex items-center gap-2">
                <Activity className="w-4 h-4 text-success-green" />
                实时监控数据面板（预留区域）
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: '界面张力', value: '14.23', unit: 'mN/m', color: 'cyan' },
                  { label: '乳化指数', value: '34.8', unit: '', color: 'orange' },
                  { label: 'Nd 萃取率', value: '87.5', unit: '%', color: 'green' },
                  { label: '停留时间分布', value: '5.82', unit: 'min', color: 'purple' },
                ].map((item, i) => (
                  <div key={i} className="p-4 rounded-xl bg-deep-space-900/50 border border-white/5">
                    <div className="text-xs text-deep-space-300 mb-1">{item.label}</div>
                    <div className="flex items-baseline gap-1">
                      <span className={cn('text-2xl font-bold data-value',
                        item.color === 'cyan' && 'text-tech-cyan-400',
                        item.color === 'orange' && 'text-alert-orange',
                        item.color === 'green' && 'text-success-green',
                        item.color === 'purple' && 'text-data-purple',
                      )}>{item.value}</span>
                      <span className="text-xs text-deep-space-300">{item.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-8 rounded-xl bg-deep-space-900/40 border border-dashed border-white/10 flex items-center justify-center">
                <div className="text-center">
                  <Activity className="w-12 h-12 text-deep-space-300 mx-auto mb-3 opacity-50" />
                  <div className="text-deep-space-200 text-sm">实时监控图表区域</div>
                  <div className="text-deep-space-300 text-xs mt-1">监控指标趋势曲线、实时刷新数据</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'visualization' && (
            <div className="space-y-4">
              <div className="flex gap-2 flex-wrap">
                {visualTabs.map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setVisualTab(tab.key)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5',
                      visualTab === tab.key
                        ? 'bg-tech-cyan/15 text-tech-cyan-400 border border-tech-cyan/30'
                        : 'text-deep-space-200 hover:text-tech-cyan-400 hover:bg-tech-cyan/5 border border-transparent'
                    )}
                  >
                    <tab.icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="p-16 rounded-xl bg-deep-space-900/40 border border-dashed border-white/10 flex items-center justify-center min-h-[360px]">
                <div className="text-center">
                  <Eye className="w-14 h-14 text-deep-space-300 mx-auto mb-4 opacity-50" />
                  <div className="text-deep-space-100 text-base font-medium mb-1">
                    {visualTabs.find(t => t.key === visualTab)?.label}可视化分析
                  </div>
                  <div className="text-deep-space-300 text-sm">图表渲染区域 · 待接入可视化组件</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RightSection({ taskId }: { taskId: string }) {
  const task = useTaskStore(s => s.getTaskById(taskId))!;
  const users = useAppStore(s => s.users);
  const [activeTab, setActiveTab] = useState<RightTab>('params');

  const tabs: { key: RightTab; label: string; icon: React.ElementType }[] = [
    { key: 'params', label: '体系参数', icon: Beaker },
    { key: 'geometry', label: '几何构造', icon: Box },
    { key: 'alerts', label: '预警列表', icon: AlertTriangle },
    { key: 'logs', label: '调整日志', icon: History },
    { key: 'approvals', label: '审批面板', icon: CheckSquare },
  ];

  const getUserName = (id: string) => users.find(u => u.id === id)?.name || id;

  return (
    <div className="glass-panel overflow-hidden h-full flex flex-col">
      <div className="flex border-b border-white/10 flex-wrap">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'px-3 py-2.5 text-xs font-medium transition-all flex items-center gap-1.5 relative',
              activeTab === tab.key
                ? 'text-tech-cyan-400 bg-tech-cyan/5'
                : 'text-deep-space-200 hover:text-deep-space-50 hover:bg-white/5'
            )}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
            {tab.key === 'alerts' && task.alerts.filter(a => a.status === 'pending').length > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-alert-orange" />
            )}
            {activeTab === tab.key && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-tech-cyan-600 to-tech-cyan-400" />
            )}
          </button>
        ))}
      </div>

      <div className="p-4 flex-1 overflow-y-auto min-h-0">
        {activeTab === 'params' && (
          <div className="space-y-4">
            <div className="text-sm text-deep-space-200 flex items-center gap-2 mb-3">
              <Beaker className="w-4 h-4 text-data-purple" />
              萃取体系参数信息
            </div>
            <div className="space-y-2.5">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-xs text-deep-space-300">体系名称</span>
                <span className="text-xs text-deep-space-50 font-medium">{task.system.name}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-xs text-deep-space-300">目标元素</span>
                <span className="text-xs text-tech-cyan-400 font-mono">{task.system.elementTypes.join(' / ')}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-xs text-deep-space-300">pH 值</span>
                <span className="text-xs text-deep-space-50 font-mono">{formatNumber(task.system.phValue, 2)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-xs text-deep-space-300">相比 (O/A)</span>
                <span className="text-xs text-deep-space-50 font-mono">{formatNumber(task.system.phaseRatio, 2)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-xs text-deep-space-300">目标萃取率</span>
                <span className="text-xs text-success-green font-mono">{formatPercent(task.system.targetExtractionRate)}</span>
              </div>
            </div>

            <div className="pt-3">
              <div className="text-xs text-deep-space-300 mb-2">料液浓度 (g/L)</div>
              <div className="space-y-1.5">
                {Object.entries(task.system.feedConcentration).map(([el, val]) => (
                  <div key={el} className="flex justify-between items-center text-xs">
                    <span className="text-deep-space-200 font-mono w-10">{el}</span>
                    <div className="flex-1 mx-2 h-1.5 rounded-full bg-deep-space-900/80 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-tech-cyan-600 to-tech-cyan-400 rounded-full"
                        style={{ width: `${Math.min(100, (val / 200) * 100)}%` }}
                      />
                    </div>
                    <span className="text-deep-space-50 font-mono w-14 text-right">{formatNumber(val, 1)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3">
              <div className="text-xs text-deep-space-300 mb-2">萃取剂配比</div>
              <div className="space-y-1.5">
                {Object.entries(task.system.extractantRatio).map(([name, val]) => (
                  <div key={name} className="flex justify-between items-center text-xs">
                    <span className="text-deep-space-200 truncate flex-1">{name}</span>
                    <span className="text-data-purple font-mono ml-2">{formatNumber(val, 1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'geometry' && (
          <div className="space-y-4">
            <div className="text-sm text-deep-space-200 flex items-center gap-2 mb-3">
              <Box className="w-4 h-4 text-tech-cyan-400" />
              混合澄清槽几何构造
            </div>
            <div className="space-y-2.5">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-xs text-deep-space-300">级数</span>
                <span className="text-xs text-deep-space-50 font-mono">{task.geometry.stageCount} 级</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-xs text-deep-space-300">搅拌桨类型</span>
                <span className="text-xs text-deep-space-50">{IMPELLER_LABEL[task.geometry.impellerType]}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-xs text-deep-space-300">搅拌桨直径</span>
                <span className="text-xs text-deep-space-50 font-mono">{task.geometry.impellerDiameter} mm</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-xs text-deep-space-300">搅拌转速</span>
                <span className="text-xs text-deep-space-50 font-mono">{task.geometry.impellerSpeed} rpm</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-lg bg-deep-space-900/50 border border-white/5">
                <div className="text-[10px] text-deep-space-300 mb-2 uppercase tracking-wider">混合室 (mm)</div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between"><span className="text-deep-space-300">长</span><span className="text-deep-space-50 font-mono">{task.geometry.mixerLength}</span></div>
                  <div className="flex justify-between"><span className="text-deep-space-300">宽</span><span className="text-deep-space-50 font-mono">{task.geometry.mixerWidth}</span></div>
                  <div className="flex justify-between"><span className="text-deep-space-300">高</span><span className="text-deep-space-50 font-mono">{task.geometry.mixerHeight}</span></div>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-deep-space-900/50 border border-white/5">
                <div className="text-[10px] text-deep-space-300 mb-2 uppercase tracking-wider">澄清室 (mm)</div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between"><span className="text-deep-space-300">长</span><span className="text-deep-space-50 font-mono">{task.geometry.settlerLength}</span></div>
                  <div className="flex justify-between"><span className="text-deep-space-300">宽</span><span className="text-deep-space-50 font-mono">{task.geometry.settlerWidth}</span></div>
                  <div className="flex justify-between"><span className="text-deep-space-300">高</span><span className="text-deep-space-50 font-mono">{task.geometry.settlerHeight}</span></div>
                </div>
              </div>
            </div>

            <div className="pt-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-deep-space-900/40 border border-dashed border-white/10">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-deep-space-300" />
                  <span className="text-xs text-deep-space-200">
                    {task.geometry.cadFileName || '未上传 CAD 文件'}
                  </span>
                </div>
                <button className="text-xs text-tech-cyan-400 hover:text-tech-cyan-300">
                  {task.geometry.cadFileUrl ? '下载' : '上传'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'alerts' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm text-deep-space-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-alert-orange" />
                任务预警记录
              </div>
              <span className="text-xs text-deep-space-300">{task.alerts.length} 条</span>
            </div>
            {task.alerts.length === 0 ? (
              <div className="py-12 text-center">
                <Check className="w-10 h-10 text-success-green mx-auto mb-3 opacity-60" />
                <div className="text-sm text-deep-space-200">暂无预警记录</div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {task.alerts.map((alert: TaskAlert) => (
                  <div key={alert.id} className="p-3 rounded-lg bg-deep-space-900/50 border border-white/5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <AlertBadge level={alert.level} />
                      <span className="text-[10px] text-deep-space-300 whitespace-nowrap">
                        {getRelativeTime(alert.detectedAt)}
                      </span>
                    </div>
                    <div className="text-xs text-deep-space-300 mb-1">
                      {ALERT_TYPE_LABEL[alert.type]} · 第 {alert.stage} 级
                    </div>
                    <p className="text-xs text-deep-space-50 leading-relaxed mb-2">{alert.message}</p>
                    {alert.suggestion && (
                      <div className="p-2 rounded-md bg-tech-cyan/5 border border-tech-cyan/10 text-[11px] text-tech-cyan-300 leading-relaxed">
                        💡 {alert.suggestion}
                      </div>
                    )}
                    <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between">
                      <span className={cn(
                        'text-[10px] px-2 py-0.5 rounded',
                        alert.status === 'pending' ? 'bg-alert-orange/10 text-alert-orange' :
                        alert.status === 'handled' ? 'bg-success-green/10 text-success-green' :
                        'bg-gray-500/10 text-gray-300'
                      )}>
                        {alert.status === 'pending' ? '待处理' : alert.status === 'handled' ? '已处理' : '已忽略'}
                      </span>
                      {alert.handledBy && (
                        <span className="text-[10px] text-deep-space-300">
                          {getUserName(alert.handledBy)} · {formatDateTime(alert.handledAt!)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm text-deep-space-200 flex items-center gap-2">
                <History className="w-4 h-4 text-tech-cyan-400" />
                参数调整日志
              </div>
              <span className="text-xs text-deep-space-300">{task.adjustmentLogs.length} 条</span>
            </div>
            {task.adjustmentLogs.length === 0 ? (
              <div className="py-12 text-center">
                <Settings className="w-10 h-10 text-deep-space-300 mx-auto mb-3 opacity-50" />
                <div className="text-sm text-deep-space-200">暂无参数调整记录</div>
              </div>
            ) : (
              <div className="space-y-3">
                {task.adjustmentLogs.map((log: AdjustmentLog) => (
                  <div key={log.id} className="p-3 rounded-lg bg-deep-space-900/50 border border-white/5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-deep-space-50 font-medium flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-tech-cyan-400" />
                        {getUserName(log.adjustedBy)}
                      </span>
                      <span className="text-[10px] text-deep-space-300">{formatDateTime(log.adjustedAt)}</span>
                    </div>
                    <p className="text-xs text-deep-space-100 mb-2.5">📝 {log.reason}</p>
                    <div className="space-y-1.5 text-[11px]">
                      {Object.entries(log.newParams).map(([key, newVal]) => {
                        const oldVal = (log.previousParams as Record<string, unknown>)[key];
                        return (
                          <div key={key} className="flex items-center gap-2 p-1.5 rounded bg-deep-space-900/40">
                            <span className="text-deep-space-300 min-w-[80px]">{key}</span>
                            <span className="text-alert-red font-mono line-through">{String(oldVal)}</span>
                            <ChevronRight className="w-3 h-3 text-deep-space-300" />
                            <span className="text-success-green font-mono">{String(newVal)}</span>
                          </div>
                        );
                      })}
                    </div>
                    {log.resimulate && (
                      <div className="mt-2 pt-2 border-t border-white/5">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-tech-cyan/10 text-tech-cyan-400">
                          已触发重新模拟
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'approvals' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm text-deep-space-200 flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-data-purple" />
                审批流程面板
              </div>
              <span className="text-xs text-deep-space-300">{task.approvals.length}/{2} 级</span>
            </div>

            <div className="space-y-2.5 mb-4">
              {[1, 2].map(level => {
                const approval = task.approvals.find(a => a.level === level as 1 | 2);
                const isApproved = approval?.status === 'approved';
                const isRejected = approval?.status === 'rejected';
                const isPending = approval?.status === 'pending';
                return (
                  <div key={level} className={cn(
                    'p-3 rounded-lg border transition-all',
                    isApproved ? 'bg-success-green/5 border-success-green/20' :
                    isRejected ? 'bg-alert-red/5 border-alert-red/20' :
                    isPending ? 'bg-alert-orange/5 border-alert-orange/20' :
                    'bg-deep-space-900/50 border-white/5'
                  )}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                          isApproved ? 'bg-success-green/20 text-success-green' :
                          isRejected ? 'bg-alert-red/20 text-alert-red' :
                          isPending ? 'bg-alert-orange/20 text-alert-orange' :
                          'bg-deep-space-800 text-deep-space-300'
                        )}>
                          {level}
                        </div>
                        <span className="text-xs font-medium text-deep-space-50">
                          {level === 1 ? '一级审批（工艺工程师）' : '二级审批（总工程师）'}
                        </span>
                      </div>
                      {approval ? (
                        <ApprovalBadge status={approval.status} />
                      ) : (
                        <span className="text-[10px] text-deep-space-300">待提交</span>
                      )}
                    </div>
                    {approval && (
                      <div className="space-y-1.5 text-[11px] pl-9">
                        <div className="flex justify-between">
                          <span className="text-deep-space-300">审批人</span>
                          <span className="text-deep-space-50">{approval.approverName} · {approval.approverRole}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-deep-space-300">提交时间</span>
                          <span className="text-deep-space-50">{formatDateTime(approval.submittedAt)}</span>
                        </div>
                        {approval.approvedAt && (
                          <div className="flex justify-between">
                            <span className="text-deep-space-300">审批时间</span>
                            <span className="text-deep-space-50">{formatDateTime(approval.approvedAt)}</span>
                          </div>
                        )}
                        {approval.comments && (
                          <div className="pt-1.5 mt-1.5 border-t border-white/5">
                            <span className="text-deep-space-300">审批意见：</span>
                            <span className="text-deep-space-100">{approval.comments}</span>
                          </div>
                        )}
                        {(approval.massConservationValid !== undefined || approval.technicalFeasible !== undefined) && (
                          <div className="flex gap-3 pt-1.5 mt-1.5 border-t border-white/5">
                            {approval.massConservationValid !== undefined && (
                              <span className={cn(
                                'flex items-center gap-1',
                                approval.massConservationValid ? 'text-success-green' : 'text-alert-red'
                              )}>
                                <Check className="w-3 h-3" />
                                物质守恒
                              </span>
                            )}
                            {approval.technicalFeasible !== undefined && (
                              <span className={cn(
                                'flex items-center gap-1',
                                approval.technicalFeasible ? 'text-success-green' : 'text-alert-red'
                              )}>
                                <Check className="w-3 h-3" />
                                工艺可行
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <button className="w-full btn-primary text-xs py-2 flex items-center justify-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5" />
                提交一级审批
              </button>
              <button className="w-full btn-secondary text-xs py-2 flex items-center justify-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5" />
                模拟完成后自动提交
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const getTaskById = useTaskStore(s => s.getTaskById);
  const task = id ? getTaskById(id) : undefined;

  if (!task) return <TaskNotFound />;

  const isRunning = ['meshing', 'two_phase_flow', 'mass_transfer', 'efficiency_evaluation'].includes(task.status);
  const runDuration = task.startedAt
    ? (task.completedAt || Date.now()) - task.startedAt
    : 0;

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/tasks')}
          className="btn-secondary p-2"
          title="返回任务列表"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-bold text-deep-space-50 truncate">{task.name}</h1>
            <StatusBadge status={task.status} size="lg" />
            <PriorityBadge priority={task.priority} />
          </div>
          <div className="flex items-center gap-5 text-xs text-deep-space-200">
            <span className="flex items-center gap-1">
              <Box className="w-3.5 h-3.5" />
              {task.system.name}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              创建于 {formatDateTime(task.createdAt)}
            </span>
            {task.startedAt && (
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                已运行 {formatDuration(runDuration)}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              {task.geometry.stageCount} 级
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {task.status === 'paused' ? (
            <button className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5 text-success-green hover:text-success-green">
              <Play className="w-4 h-4" />
              继续模拟
            </button>
          ) : isRunning ? (
            <button className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5 text-alert-orange hover:text-alert-orange">
              <Pause className="w-4 h-4" />
              暂停
            </button>
          ) : task.status === 'pending_validation' ? (
            <button className="btn-primary text-xs py-2 px-3 flex items-center gap-1.5">
              <Play className="w-4 h-4" />
              启动模拟
            </button>
          ) : null}
          {(task.status === 'exception_fallback' || task.status === 'paused') && (
            <button className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4" />
              重新模拟
            </button>
          )}
          <button className="btn-secondary p-2" title="参数配置">
            <Settings className="w-4 h-4" />
          </button>
          <button className="btn-secondary p-2" title="导出报告">
            <Download className="w-4 h-4" />
          </button>
          <button className="btn-secondary p-2" title="分享">
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="glass-panel p-4">
        <div className="flex items-center gap-6">
          <div className="flex-1">
            <ProgressBar
              value={task.progress}
              showLabel={true}
              height="h-3"
              color={
                task.status === 'completed' ? 'green' :
                task.status === 'exception_fallback' ? 'red' :
                task.status === 'paused' ? 'orange' : 'cyan'
              }
            />
          </div>
          <div className="grid grid-cols-4 gap-6 text-sm">
            <div className="text-center">
              <div className="text-xs text-deep-space-300 mb-0.5">当前阶段</div>
              <div className="text-tech-cyan-400 font-medium">{STATUS_LABEL[task.currentStage]}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-deep-space-300 mb-0.5">已完成</div>
              <div className="text-data-purple font-medium data-value">
                {STATUS_ORDER.indexOf(task.currentStage) >= 0 ? STATUS_ORDER.indexOf(task.currentStage) : 0}
                <span className="text-deep-space-300 text-xs font-normal"> / {STATUS_ORDER.length - 1}</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-deep-space-300 mb-0.5">预警</div>
              <div className={cn(
                'font-medium data-value',
                task.alerts.filter(a => a.status === 'pending').length > 0 ? 'text-alert-orange' : 'text-success-green'
              )}>
                {task.alerts.filter(a => a.status === 'pending').length}
                <span className="text-deep-space-300 text-xs font-normal"> 待处理</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-deep-space-300 mb-0.5">审批</div>
              <div className="text-deep-space-50 font-medium data-value">
                {task.approvals.filter(a => a.status === 'approved').length}
                <span className="text-deep-space-300 text-xs font-normal"> / 2 级</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-10 gap-5">
        <div className="col-span-7">
          <LeftSection />
        </div>
        <div className="col-span-3">
          <RightSection taskId={task.id} />
        </div>
      </div>
    </div>
  );
}
