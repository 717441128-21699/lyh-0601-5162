import { useState, useMemo } from 'react';
import {
  Download,
  Filter,
  FileText,
  FileSpreadsheet,
  Braces,
  Eye,
  Calendar,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  History,
  Clock,
  CheckCircle,
  AlertCircle,
  Beaker,
  Atom,
  Layers,
  Search,
  RefreshCw,
} from 'lucide-react';
import { useTaskStore } from '@/stores/useTaskStore';
import { EXTRACTANT_TYPES, RARE_EARTH_ELEMENTS } from '@/types';
import { formatDateTime, formatNumber } from '@/utils/format';
import { cn } from '@/lib/utils';

type ExportFormat = 'pdf' | 'csv' | 'json';

interface ExportHistoryItem {
  id: string;
  taskName: string;
  format: ExportFormat;
  createdAt: number;
  status: 'success' | 'generating' | 'failed';
  size: string;
}

const EXPORT_FORMAT_OPTIONS: { key: ExportFormat; label: string; icon: React.ElementType; desc: string }[] = [
  { key: 'pdf', label: 'PDF报告', icon: FileText, desc: '完整模拟报告+图表' },
  { key: 'csv', label: '物流数据CSV', icon: FileSpreadsheet, desc: '进出口物流平衡表' },
  { key: 'json', label: '传质系数矩阵JSON', icon: Braces, desc: '结构化传质参数' },
];

export default function ExportCenterPage() {
  const tasks = useTaskStore(s => s.tasks);
  const completedTasks = useMemo(
    () => tasks.filter(t => t.status === 'completed').sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0)).slice(0, 10),
    [tasks]
  );

  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>(
    completedTasks.slice(0, 3).map(t => t.id)
  );
  const [extractantFilter, setExtractantFilter] = useState<string>('');
  const [phRange, setPhRange] = useState<[number, number]>([2, 5]);
  const [phaseRatioRange, setPhaseRatioRange] = useState<[number, number]>([0.8, 2.0]);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('pdf');
  const [showTaskDropdown, setShowTaskDropdown] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);

  const [exportHistory, setExportHistory] = useState<ExportHistoryItem[]>([
    {
      id: 'exp1',
      taskName: 'LaCe分离-优化实验-03',
      format: 'pdf',
      createdAt: Date.now() - 86400000 * 2,
      status: 'success',
      size: '3.8 MB',
    },
    {
      id: 'exp2',
      taskName: 'Nd/Pr分离-批次2026-0612',
      format: 'csv',
      createdAt: Date.now() - 86400000 * 5,
      status: 'success',
      size: '1.2 MB',
    },
    {
      id: 'exp3',
      taskName: 'DyTb富集-Cyanex配比测试',
      format: 'json',
      createdAt: Date.now() - 86400000 * 7,
      status: 'success',
      size: '856 KB',
    },
  ]);

  const toggleTask = (taskId: string) => {
    setSelectedTaskIds(prev =>
      prev.includes(taskId)
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  const selectAllTasks = () => {
    if (selectedTaskIds.length === completedTasks.length) {
      setSelectedTaskIds([]);
    } else {
      setSelectedTaskIds(completedTasks.map(t => t.id));
    }
  };

  const filteredTasks = useMemo(() => {
    return completedTasks.filter(task => {
      if (extractantFilter) {
        const hasExtractant = Object.keys(task.system.extractantRatio).some(
          key => key.toLowerCase().includes(extractantFilter.toLowerCase())
        );
        if (!hasExtractant) return false;
      }
      if (task.system.phValue < phRange[0] || task.system.phValue > phRange[1]) return false;
      if (task.system.phaseRatio < phaseRatioRange[0] || task.system.phaseRatio > phaseRatioRange[1]) return false;
      return selectedTaskIds.includes(task.id);
    });
  }, [completedTasks, selectedTaskIds, extractantFilter, phRange, phaseRatioRange]);

  const summary = useMemo(() => {
    const taskCount = filteredTasks.length;
    const elementSet = new Set<string>();
    let totalStages = 0;
    filteredTasks.forEach(t => {
      t.system.elementTypes.forEach(e => elementSet.add(e));
      totalStages += t.geometry.stageCount;
    });
    return { taskCount, elementCount: elementSet.size, totalStages };
  }, [filteredTasks]);

  const handleGenerate = () => {
    if (filteredTasks.length === 0) return;
    setIsGenerating(true);
    setTimeout(() => {
      const newItem: ExportHistoryItem = {
        id: `exp_${Date.now()}`,
        taskName: filteredTasks.length > 1
          ? `批量导出 (${filteredTasks.length}个任务)`
          : filteredTasks[0].name,
        format: exportFormat,
        createdAt: Date.now(),
        status: 'success',
        size: `${(Math.random() * 4 + 0.5).toFixed(1)} MB`,
      };
      setExportHistory(prev => [newItem, ...prev]);
      setIsGenerating(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-deep-space-50">数据导出中心</h1>
          <p className="text-sm text-deep-space-200 mt-1">
            多维度筛选 · 多格式导出 · 批量报告生成
          </p>
        </div>
        <div className="text-xs text-deep-space-200">
          可导出任务：<span className="text-tech-cyan-400 font-semibold data-value">{completedTasks.length}</span> 个
        </div>
      </div>

      <div className="glass-panel p-5">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-tech-cyan-400" />
          <h3 className="section-title mb-0">筛选条件</h3>
        </div>

        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-deep-space-100 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-tech-cyan-400" />
                选择任务
                <span className="text-deep-space-300 font-normal text-xs">
                  ({selectedTaskIds.length}/{completedTasks.length})
                </span>
              </label>
              <button
                onClick={() => setShowTaskDropdown(!showTaskDropdown)}
                className="text-xs text-tech-cyan-400 hover:text-tech-cyan-300 transition-colors"
              >
                {showTaskDropdown ? (
                  <>收起 <ChevronUp className="w-3 h-3 inline" /></>
                ) : (
                  <>展开 <ChevronDown className="w-3 h-3 inline" /></>
                )}
              </button>
            </div>
            {showTaskDropdown && (
              <div className="rounded-lg border border-white/10 bg-deep-space-900/40 overflow-hidden">
                <div className="flex items-center gap-2 px-3 py-2 border-b border-white/5 hover:bg-white/[0.02] cursor-pointer"
                  onClick={selectAllTasks}
                >
                  {selectedTaskIds.length === completedTasks.length ? (
                    <CheckSquare className="w-4 h-4 text-tech-cyan-400" />
                  ) : (
                    <Square className="w-4 h-4 text-deep-space-300" />
                  )}
                  <span className="text-sm font-medium text-deep-space-100">全选 / 取消全选</span>
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {completedTasks.map(task => (
                    <div
                      key={task.id}
                      onClick={() => toggleTask(task.id)}
                      className="flex items-start gap-2 px-3 py-2 border-b border-white/5 hover:bg-white/[0.02] cursor-pointer last:border-b-0 transition-colors"
                    >
                      {selectedTaskIds.includes(task.id) ? (
                        <CheckSquare className="w-4 h-4 text-tech-cyan-400 mt-0.5 flex-shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-deep-space-300 mt-0.5 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-deep-space-50 truncate">{task.name}</div>
                        <div className="text-[11px] text-deep-space-300 mt-0.5 flex items-center gap-2">
                          <span>{task.system.name}</span>
                          <span>·</span>
                          <span className="flex items-center gap-0.5">
                            <Layers className="w-3 h-3" />
                            {task.geometry.stageCount}级
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-0.5">
                            <Calendar className="w-3 h-3" />
                            {formatDateTime(task.completedAt ?? task.createdAt, true)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="col-span-2">
            <label className="text-sm font-medium text-deep-space-100 flex items-center gap-1.5 mb-2">
              <Beaker className="w-3.5 h-3.5 text-alert-orange" />
              萃取剂类型
            </label>
            <div className="relative">
              <select
                value={extractantFilter}
                onChange={e => setExtractantFilter(e.target.value)}
                className="input-field appearance-none pr-8 cursor-pointer"
              >
                <option value="">全部萃取剂</option>
                {EXTRACTANT_TYPES.map(ext => (
                  <option key={ext} value={ext.split(' ')[0]}>{ext}</option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-deep-space-300 pointer-events-none" />
            </div>
          </div>

          <div className="col-span-3">
            <label className="text-sm font-medium text-deep-space-100 flex items-center gap-1.5 mb-2">
              <Atom className="w-3.5 h-3.5 text-success-green" />
              pH值范围
              <span className="ml-auto text-xs font-mono text-tech-cyan-400">
                {phRange[0].toFixed(1)} ~ {phRange[1].toFixed(1)}
              </span>
            </label>
            <div className="space-y-2 px-1">
              <div className="relative pt-1">
                <div className="flex gap-2">
                  <input
                    type="range"
                    min={2}
                    max={5}
                    step={0.1}
                    value={phRange[0]}
                    onChange={e => {
                      const val = Math.min(Number(e.target.value), phRange[1] - 0.1);
                      setPhRange([val, phRange[1]]);
                    }}
                    className="flex-1 accent-tech-cyan-500"
                  />
                  <input
                    type="range"
                    min={2}
                    max={5}
                    step={0.1}
                    value={phRange[1]}
                    onChange={e => {
                      const val = Math.max(Number(e.target.value), phRange[0] + 0.1);
                      setPhRange([phRange[0], val]);
                    }}
                    className="flex-1 accent-tech-cyan-500"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-deep-space-300 mt-1">
                  <span>2.0</span><span>2.75</span><span>3.5</span><span>4.25</span><span>5.0</span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-3">
            <label className="text-sm font-medium text-deep-space-100 flex items-center gap-1.5 mb-2">
              <Search className="w-3.5 h-3.5 text-data-purple" />
              相比范围 (O/A)
              <span className="ml-auto text-xs font-mono text-tech-cyan-400">
                {phaseRatioRange[0].toFixed(1)} ~ {phaseRatioRange[1].toFixed(1)}
              </span>
            </label>
            <div className="space-y-2 px-1">
              <div className="relative pt-1">
                <div className="flex gap-2">
                  <input
                    type="range"
                    min={0.8}
                    max={2.0}
                    step={0.1}
                    value={phaseRatioRange[0]}
                    onChange={e => {
                      const val = Math.min(Number(e.target.value), phaseRatioRange[1] - 0.1);
                      setPhaseRatioRange([val, phaseRatioRange[1]]);
                    }}
                    className="flex-1 accent-data-purple"
                  />
                  <input
                    type="range"
                    min={0.8}
                    max={2.0}
                    step={0.1}
                    value={phaseRatioRange[1]}
                    onChange={e => {
                      const val = Math.max(Number(e.target.value), phaseRatioRange[0] + 0.1);
                      setPhaseRatioRange([phaseRatioRange[0], val]);
                    }}
                    className="flex-1 accent-data-purple"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-deep-space-300 mt-1">
                  <span>0.8</span><span>1.1</span><span>1.4</span><span>1.7</span><span>2.0</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/5">
          <label className="text-sm font-medium text-deep-space-100 flex items-center gap-1.5 mb-3">
            <Download className="w-3.5 h-3.5 text-tech-cyan-400" />
            导出格式
          </label>
          <div className="grid grid-cols-3 gap-3">
            {EXPORT_FORMAT_OPTIONS.map(opt => {
              const Icon = opt.icon;
              const selected = exportFormat === opt.key;
              return (
                <button
                  key={opt.key}
                  onClick={() => setExportFormat(opt.key)}
                  className={cn(
                    'flex items-start gap-3 p-4 rounded-xl border transition-all duration-200 text-left',
                    selected
                      ? 'border-tech-cyan/40 bg-tech-cyan/10 shadow-[0_0_0_1px_rgba(0,212,255,0.2)]'
                      : 'border-white/10 bg-deep-space-900/30 hover:border-white/20 hover:bg-white/[0.02]'
                  )}
                >
                  <div
                    className={cn(
                      'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                      selected
                        ? 'bg-tech-cyan/20 text-tech-cyan-300'
                        : 'bg-deep-space-800/50 text-deep-space-200'
                    )}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={cn(
                      'text-sm font-semibold',
                      selected ? 'text-tech-cyan-300' : 'text-deep-space-50'
                    )}>
                      {opt.label}
                    </div>
                    <div className="text-xs text-deep-space-300 mt-0.5">{opt.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-tech-cyan-400" />
            <h3 className="section-title mb-0">导出预览</h3>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-deep-space-900/50 border border-white/10">
              <CheckSquare className="w-3.5 h-3.5 text-tech-cyan-400" />
              <span className="text-deep-space-200">符合条件任务</span>
              <span className="text-tech-cyan-400 font-semibold data-value">{summary.taskCount}</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-deep-space-900/50 border border-white/10">
              <Atom className="w-3.5 h-3.5 text-success-green" />
              <span className="text-deep-space-200">元素种类</span>
              <span className="text-success-green font-semibold data-value">{summary.elementCount}</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-deep-space-900/50 border border-white/10">
              <Layers className="w-3.5 h-3.5 text-alert-orange" />
              <span className="text-deep-space-200">总级数</span>
              <span className="text-alert-orange font-semibold data-value">{summary.totalStages}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-5">
          <div className="col-span-3">
            <div className="rounded-xl border border-white/10 bg-gradient-to-br from-deep-space-900/80 to-deep-space-950/80 overflow-hidden h-[380px] flex flex-col">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-deep-space-900/60">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-alert-red/70"></span>
                    <span className="w-3 h-3 rounded-full bg-alert-orange/70"></span>
                    <span className="w-3 h-3 rounded-full bg-success-green/70"></span>
                  </div>
                  <span className="text-xs text-deep-space-200 ml-2">
                    模拟报告预览 - {EXPORT_FORMAT_OPTIONS.find(f => f.key === exportFormat)?.label}
                  </span>
                </div>
                <span className="text-[10px] text-deep-space-300 font-mono">Page 1 / N</span>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="text-center py-4 border-b border-white/5">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-tech-cyan/10 border border-tech-cyan/20 text-tech-cyan-300 text-xs font-medium mb-3">
                    <Atom className="w-3.5 h-3.5" />
                    稀土萃取模拟优化平台
                  </div>
                  <h4 className="text-xl font-bold text-deep-space-50 mb-1">
                    {filteredTasks.length > 0
                      ? filteredTasks[0].name
                      : '萃取分离工艺模拟报告'}
                  </h4>
                  <p className="text-xs text-deep-space-300">
                    生成时间: {formatDateTime(Date.now())} · 保密等级: 内部
                  </p>
                </div>

                <div>
                  <h5 className="text-sm font-semibold text-tech-cyan-400 mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" /> 目录
                  </h5>
                  <div className="space-y-1.5 text-xs text-deep-space-200 pl-3">
                    <div className="flex justify-between">
                      <span>1. 模拟参数配置</span>
                      <span className="text-deep-space-400 font-mono">3</span>
                    </div>
                    <div className="flex justify-between">
                      <span>2. 两相流场模拟结果</span>
                      <span className="text-deep-space-400 font-mono">8</span>
                    </div>
                    <div className="flex justify-between">
                      <span>3. 浓度轴向分布</span>
                      <span className="text-deep-space-400 font-mono">12</span>
                    </div>
                    <div className="flex justify-between">
                      <span>4. 级效率曲线评估</span>
                      <span className="text-deep-space-400 font-mono">16</span>
                    </div>
                    <div className="flex justify-between">
                      <span>5. 串级预测与分离因子</span>
                      <span className="text-deep-space-400 font-mono">20</span>
                    </div>
                    <div className="flex justify-between">
                      <span>6. 物质守恒分析</span>
                      <span className="text-deep-space-400 font-mono">25</span>
                    </div>
                    <div className="flex justify-between">
                      <span>7. 结论与建议</span>
                      <span className="text-deep-space-400 font-mono">30</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <h5 className="text-sm font-semibold text-tech-cyan-400 mb-2 flex items-center gap-1.5">
                    <BarChart3Icon /> 关键数据摘要
                  </h5>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 rounded-lg bg-deep-space-900/60 border border-white/5">
                      <div className="text-[10px] text-deep-space-300 mb-1">总分离因子</div>
                      <div className="text-lg font-mono font-bold text-tech-cyan-400">
                        {formatNumber(filteredTasks[0]?.results?.overallSeparationFactor ?? 3.52, 2)}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-deep-space-900/60 border border-white/5">
                      <div className="text-[10px] text-deep-space-300 mb-1">平均级效率</div>
                      <div className="text-lg font-mono font-bold text-success-green">
                        {formatNumber(filteredTasks[0]?.results?.avgStageEfficiency ?? 89.5, 1)}%
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-deep-space-900/60 border border-white/5">
                      <div className="text-[10px] text-deep-space-300 mb-1">萃取级数</div>
                      <div className="text-lg font-mono font-bold text-alert-orange">
                        {filteredTasks[0]?.geometry.stageCount ?? 8} 级
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-deep-space-900/60 border border-white/5">
                      <div className="text-[10px] text-deep-space-300 mb-1">目标元素</div>
                      <div className="text-lg font-mono font-bold text-data-purple">
                        {(filteredTasks[0]?.system.elementTypes ?? RARE_EARTH_ELEMENTS.slice(0, 4)).join('/')}
                      </div>
                    </div>
                  </div>
                </div>

                {exportFormat === 'csv' && (
                  <div className="pt-2">
                    <h5 className="text-sm font-semibold text-success-green mb-2 flex items-center gap-1.5">
                      <FileSpreadsheet className="w-3.5 h-3.5" /> 物流数据预览
                    </h5>
                    <div className="text-xs font-mono bg-deep-space-950/80 rounded p-3 border border-white/5 overflow-x-auto">
                      <div className="text-deep-space-300 border-b border-white/5 pb-1 mb-1">
                        Stage,Element,Feed(mol/L),Raffinate(mol/L),Extract(mol/L),Deviation(%)
                      </div>
                      {['Nd', 'Pr', 'La', 'Ce'].slice(0, 3).map((el, i) => (
                        <div key={el} className="text-deep-space-100">
                          S{i + 1},{el},{(80 + i * 20).toFixed(1)},{(10 + i * 5).toFixed(1)},{(70 + i * 15).toFixed(1)},{(Math.random() * 1.5 - 0.5).toFixed(2)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {exportFormat === 'json' && (
                  <div className="pt-2">
                    <h5 className="text-sm font-semibold text-data-purple mb-2 flex items-center gap-1.5">
                      <Braces className="w-3.5 h-3.5" /> 传质系数矩阵预览
                    </h5>
                    <pre className="text-xs font-mono bg-deep-space-950/80 rounded p-3 border border-white/5 overflow-x-auto text-tech-cyan-300">
{`{
  "matrixSize": [${filteredTasks[0]?.geometry.stageCount ?? 8}, ${(filteredTasks[0]?.system.elementTypes ?? []).length || 4}],
  "massTransferCoeff": [
    [3.24e-4, 2.87e-4, 1.95e-4, 1.56e-4],
    [3.56e-4, 3.12e-4, 2.18e-4, 1.72e-4],
    ...
  ],
  "units": "m/s",
  "temperature": 298.15
}`}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-span-2 space-y-4">
            <div className="glass-panel p-4 bg-gradient-to-br from-tech-cyan/5 to-transparent border-tech-cyan/10">
              <h5 className="text-sm font-semibold text-deep-space-50 mb-3 flex items-center gap-1.5">
                <Search className="w-4 h-4 text-tech-cyan-400" />
                筛选结果汇总
              </h5>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-xs text-deep-space-200">符合条件任务数</span>
                  <span className="text-lg font-mono font-bold text-tech-cyan-400">{summary.taskCount}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-xs text-deep-space-200">涉及元素种类</span>
                  <span className="text-lg font-mono font-bold text-success-green">{summary.elementCount}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-xs text-deep-space-200">总萃取级数</span>
                  <span className="text-lg font-mono font-bold text-alert-orange">{summary.totalStages}</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-xs text-deep-space-200">预估文件大小</span>
                  <span className="text-lg font-mono font-bold text-data-purple">
                    {(summary.taskCount * 1.2).toFixed(1)} MB
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => setIsPreviewing(true)}
                disabled={filteredTasks.length === 0}
                className="w-full btn-secondary flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                预览完整报告
              </button>
              <button
                onClick={handleGenerate}
                disabled={filteredTasks.length === 0 || isGenerating}
                className="w-full btn-primary flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    正在生成中...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    生成并下载
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-tech-cyan-400" />
            <h3 className="section-title mb-0">最近导出历史</h3>
          </div>
          <button className="text-xs text-deep-space-300 hover:text-tech-cyan-400 transition-colors">
            查看全部记录
          </button>
        </div>

        <div className="space-y-2">
          {exportHistory.map(item => {
            const fmtOpt = EXPORT_FORMAT_OPTIONS.find(f => f.key === item.format);
            const FmtIcon = fmtOpt?.icon ?? FileText;
            return (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-lg border border-white/10 bg-deep-space-900/30 hover:border-tech-cyan/20 hover:bg-tech-cyan/5 transition-all duration-200"
              >
                <div className={cn(
                  'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                  item.format === 'pdf' && 'bg-alert-red/10 text-alert-red',
                  item.format === 'csv' && 'bg-success-green/10 text-success-green',
                  item.format === 'json' && 'bg-data-purple/10 text-data-purple',
                )}>
                  <FmtIcon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-deep-space-50 truncate">{item.taskName}</div>
                  <div className="text-[11px] text-deep-space-300 mt-0.5 flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDateTime(item.createdAt, true)}
                    </span>
                    <span>{fmtOpt?.label}</span>
                    <span className="font-mono">{item.size}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {item.status === 'success' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-green/10 text-success-green text-xs font-medium">
                      <CheckCircle className="w-3 h-3" /> 成功
                    </span>
                  )}
                  {item.status === 'generating' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-tech-cyan/10 text-tech-cyan-400 text-xs font-medium">
                      <RefreshCw className="w-3 h-3 animate-spin" /> 生成中
                    </span>
                  )}
                  {item.status === 'failed' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-alert-red/10 text-alert-red text-xs font-medium">
                      <AlertCircle className="w-3 h-3" /> 失败
                    </span>
                  )}
                  {item.status === 'success' && (
                    <button className="p-1.5 rounded-md border border-white/10 text-deep-space-200 hover:text-tech-cyan-400 hover:border-tech-cyan/30 hover:bg-tech-cyan/5 transition-colors">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function BarChart3Icon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <path d="M3 3v18h18" />
      <path d="M7 16V9" />
      <path d="M12 16V5" />
      <path d="M17 16v-6" />
    </svg>
  );
}
