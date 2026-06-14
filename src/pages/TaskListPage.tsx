import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {

  Plus,
  Search,
  Filter,
  ChevronDown,
  AlertCircle,
  Eye,
  Pause,
  Play,
  XCircle,
  FileText,
  Calendar,
  ArrowUpDown,
  ListFilter,
} from 'lucide-react';
import { useTaskStore } from '@/stores/useTaskStore';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { ProgressBar } from '@/components/common/ProgressBar';
import { STATUS_LABEL } from '@/types';
import type { SimulationStatus, TaskPriority, SimulationTask } from '@/types';
import { formatDateTime, getRelativeTime } from '@/utils/format';
import { cn } from '@/lib/utils';

type SortField = 'createdAt' | 'progress' | 'priority';
type SortOrder = 'asc' | 'desc';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = { high: 3, medium: 2, low: 1 };

const STATUS_OPTIONS: { value: SimulationStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'pending_validation', label: STATUS_LABEL.pending_validation },
  { value: 'meshing', label: STATUS_LABEL.meshing },
  { value: 'two_phase_flow', label: STATUS_LABEL.two_phase_flow },
  { value: 'mass_transfer', label: STATUS_LABEL.mass_transfer },
  { value: 'efficiency_evaluation', label: STATUS_LABEL.efficiency_evaluation },
  { value: 'completed', label: STATUS_LABEL.completed },
  { value: 'exception_fallback', label: STATUS_LABEL.exception_fallback },
  { value: 'paused', label: STATUS_LABEL.paused },
];

const PRIORITY_OPTIONS: { value: TaskPriority | 'all'; label: string }[] = [
  { value: 'all', label: '全部优先级' },
  { value: 'high', label: '高优先级' },
  { value: 'medium', label: '中优先级' },
  { value: 'low', label: '低优先级' },
];

const TIME_OPTIONS = [
  { value: 'all', label: '全部时间' },
  { value: 'today', label: '今天' },
  { value: 'week', label: '近7天' },
  { value: 'month', label: '近30天' },
];

function SelectField<T extends string>({
  value, onChange, options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="input-field appearance-none pr-8 cursor-pointer hover:border-tech-cyan/30 transition-colors"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} className="bg-deep-space-800">
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-deep-space-300 pointer-events-none" />
    </div>
  );
}

function TaskCard({ task }: { task: SimulationTask }) {
  const navigate = useNavigate();
  const pendingAlerts = task.alerts.filter(a => a.status === 'pending').length;
  const isRunning = ['meshing', 'two_phase_flow', 'mass_transfer', 'efficiency_evaluation'].includes(task.status);

  const handleAction = (action: string, e: React.MouseEvent) => {
    e.stopPropagation();
    switch (action) {
      case 'view':
        navigate(`/tasks/${task.id}`);
        break;
      case 'pause':
        break;
      case 'stop':
        break;
      case 'report':
        break;
    }
  };

  return (
    <div
      onClick={() => navigate(`/tasks/${task.id}`)}
      className="glass-panel-hover p-5 cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            {isRunning && (
              <span className="w-2 h-2 rounded-full bg-success-green animate-pulse flex-shrink-0" />
            )}
            <h3 className="text-base font-semibold text-deep-space-50 truncate group-hover:text-tech-cyan-400 transition-colors">
              {task.name}
            </h3>
          </div>
          <p className="text-sm text-deep-space-200 truncate">
            <span className="text-deep-space-300">体系：</span>{task.system.name}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5 ml-3 flex-shrink-0">
          <StatusBadge status={task.status} size="md" />
          <PriorityBadge priority={task.priority} />
        </div>
      </div>

      <div className="mb-4">
        <ProgressBar value={task.progress} showLabel={true} height="h-2" color="cyan" />
      </div>

      <div className="flex items-center justify-between text-xs text-deep-space-200 mb-4 pt-3 border-t border-white/5">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {formatDateTime(task.createdAt)}
          </span>
          <span className="flex items-center gap-1 text-deep-space-300">
            {task.geometry.stageCount} 级
          </span>
        </div>
        <span className="text-deep-space-300">{getRelativeTime(task.createdAt)}</span>
      </div>

      {pendingAlerts > 0 && (
        <div className="mb-4 px-3 py-2 rounded-lg bg-alert-orange/10 border border-alert-orange/20 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-alert-orange flex-shrink-0" />
          <span className="text-xs text-alert-orange">
            {pendingAlerts} 条待处理预警
          </span>
        </div>
      )}

      <div className="flex items-center gap-2 pt-3 border-t border-white/5">
        <button
          onClick={(e) => handleAction('view', e)}
          className="flex-1 btn-secondary text-xs py-1.5 px-3 flex items-center justify-center gap-1"
        >
          <Eye className="w-3.5 h-3.5" />
          查看详情
        </button>
        {task.status === 'paused' ? (
          <button
            onClick={(e) => handleAction('pause', e)}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center justify-center gap-1 text-success-green hover:text-success-green"
          >
            <Play className="w-3.5 h-3.5" />
            继续
          </button>
        ) : isRunning ? (
          <button
            onClick={(e) => handleAction('pause', e)}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center justify-center gap-1 text-alert-orange hover:text-alert-orange"
          >
            <Pause className="w-3.5 h-3.5" />
            暂停
          </button>
        ) : null}
        {task.status === 'completed' ? (
          <button
            onClick={(e) => handleAction('report', e)}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center justify-center gap-1 text-data-purple hover:text-data-purple"
          >
            <FileText className="w-3.5 h-3.5" />
            报告
          </button>
        ) : task.status !== 'pending_validation' ? (
          <button
            onClick={(e) => handleAction('stop', e)}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center justify-center gap-1 text-alert-red hover:text-alert-red"
          >
            <XCircle className="w-3.5 h-3.5" />
            终止
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default function TaskListPage() {
  const navigate = useNavigate();
  const tasks = useTaskStore(s => s.tasks);

  const [statusFilter, setStatusFilter] = useState<SimulationStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [timeFilter, setTimeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const filteredTasks = useMemo(() => {
    const now = Date.now();
    let result = [...tasks];

    if (statusFilter !== 'all') {
      result = result.filter(t => t.status === statusFilter);
    }

    if (priorityFilter !== 'all') {
      result = result.filter(t => t.priority === priorityFilter);
    }

    if (timeFilter !== 'all') {
      const msMap: Record<string, number> = {
        today: 86400000,
        week: 7 * 86400000,
        month: 30 * 86400000,
      };
      const threshold = now - (msMap[timeFilter] || 0);
      result = result.filter(t => t.createdAt >= threshold);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.system.name.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let diff = 0;
      switch (sortField) {
        case 'createdAt':
          diff = a.createdAt - b.createdAt;
          break;
        case 'progress':
          diff = a.progress - b.progress;
          break;
        case 'priority':
          diff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
          break;
      }
      return sortOrder === 'asc' ? diff : -diff;
    });

    return result;
  }, [tasks, statusFilter, priorityFilter, timeFilter, searchQuery, sortField, sortOrder]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(o => o === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const counts = useMemo(() => {
    const all = tasks.length;
    const running = tasks.filter(t => ['meshing', 'two_phase_flow', 'mass_transfer', 'efficiency_evaluation'].includes(t.status)).length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const withAlerts = tasks.filter(t => t.alerts.some(a => a.status === 'pending')).length;
    return { all, running, completed, withAlerts };
  }, [tasks]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-deep-space-50">模拟任务列表</h1>
          <p className="text-sm text-deep-space-200 mt-1">管理和监控所有稀土萃取模拟任务</p>
        </div>
        <button
          onClick={() => navigate('/tasks/new')}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          新建任务
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="glass-panel p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-tech-cyan/10 text-tech-cyan-400">
            <ListFilter className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold data-value text-deep-space-50">{counts.all}</div>
            <div className="text-xs text-deep-space-200">全部任务</div>
          </div>
        </div>
        <div className="glass-panel p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-success-green/10 text-success-green">
            <Play className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold data-value text-success-green">{counts.running}</div>
            <div className="text-xs text-deep-space-200">运行中</div>
          </div>
        </div>
        <div className="glass-panel p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-data-purple/10 text-data-purple">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold data-value text-data-purple">{counts.completed}</div>
            <div className="text-xs text-deep-space-200">已完成</div>
          </div>
        </div>
        <div className="glass-panel p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-alert-orange/10 text-alert-orange">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold data-value text-alert-orange">{counts.withAlerts}</div>
            <div className="text-xs text-deep-space-200">待预警处理</div>
          </div>
        </div>
      </div>

      <div className="glass-panel p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm text-deep-space-200">
            <Filter className="w-4 h-4 text-tech-cyan-400" />
            <span>筛选：</span>
          </div>

          <div className="w-40">
            <SelectField<SimulationStatus | 'all'>
              value={statusFilter}
              onChange={setStatusFilter}
              options={STATUS_OPTIONS}
            />
          </div>

          <div className="w-36">
            <SelectField<TaskPriority | 'all'>
              value={priorityFilter}
              onChange={setPriorityFilter}
              options={PRIORITY_OPTIONS}
            />
          </div>

          <div className="w-36">
            <SelectField
              value={timeFilter}
              onChange={setTimeFilter}
              options={TIME_OPTIONS}
            />
          </div>

          <div className="h-6 w-px bg-white/10 mx-1" />

          <div className="flex items-center gap-2 text-sm text-deep-space-200">
            <ArrowUpDown className="w-4 h-4 text-tech-cyan-400" />
            <span>排序：</span>
          </div>

          <div className="flex items-center gap-1">
            {([
              { field: 'createdAt' as SortField, label: '创建时间' },
              { field: 'progress' as SortField, label: '进度' },
              { field: 'priority' as SortField, label: '优先级' },
            ]).map(({ field, label }) => (
              <button
                key={field}
                onClick={() => toggleSort(field)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1',
                  sortField === field
                    ? 'bg-tech-cyan/15 text-tech-cyan-400 border border-tech-cyan/30'
                    : 'text-deep-space-200 hover:text-tech-cyan-400 hover:bg-tech-cyan/5'
                )}
              >
                {label}
                {sortField === field && (
                  <ChevronDown className={cn('w-3 h-3 transition-transform', sortOrder === 'asc' && 'rotate-180')} />
                )}
              </button>
            ))}
          </div>

          <div className="flex-1" />

          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-deep-space-300" />
            <input
              type="text"
              placeholder="搜索任务名、体系、ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-9"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-deep-space-200">
          共找到 <span className="text-tech-cyan-400 font-semibold data-value">{filteredTasks.length}</span> 个任务
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="glass-panel py-20 flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-deep-space-900/60 flex items-center justify-center mb-4">
            <Search className="w-10 h-10 text-deep-space-300" />
          </div>
          <div className="text-deep-space-100 text-lg font-medium mb-1">暂无匹配的任务</div>
          <div className="text-deep-space-300 text-sm">请尝试调整筛选条件或搜索关键词</div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTasks.map(task => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
  );
}
