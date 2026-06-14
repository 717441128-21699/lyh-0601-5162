import { AlertTriangle, CheckCircle, Loader2, Pause, XCircle, Waves, FlaskConical, ArrowLeftRight, Gauge } from 'lucide-react';
import type { SimulationStatus, AlertLevel, ApprovalStatus, TaskPriority } from '@/types';
import { STATUS_LABEL } from '@/types';
import { cn } from '@/lib/utils';

const statusStyles: Record<SimulationStatus, string> = {
  pending_validation: 'bg-data-purple/15 text-data-purple ring-data-purple/30',
  meshing: 'bg-tech-cyan/15 text-tech-cyan-400 ring-tech-cyan/30',
  two_phase_flow: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  mass_transfer: 'bg-violet-500/15 text-violet-300 ring-violet-500/30',
  efficiency_evaluation: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
  completed: 'bg-success-green/15 text-success-green ring-success-green/30',
  exception_fallback: 'bg-alert-red/15 text-alert-red ring-alert-red/30',
  paused: 'bg-gray-500/15 text-gray-300 ring-gray-500/30',
};

const statusIcons: Record<SimulationStatus, React.ElementType> = {
  pending_validation: Loader2,
  meshing: Gauge,
  two_phase_flow: Waves,
  mass_transfer: FlaskConical,
  efficiency_evaluation: ArrowLeftRight,
  completed: CheckCircle,
  exception_fallback: XCircle,
  paused: Pause,
};

export function StatusBadge({
  status,
  size = 'md',
  showIcon = true,
}: {
  status: SimulationStatus;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}) {
  const Icon = statusIcons[status];
  const isAnimating = ['meshing', 'two_phase_flow', 'mass_transfer', 'efficiency_evaluation', 'pending_validation'].includes(status);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full ring-1 ring-inset font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : size === 'lg' ? 'px-3 py-1.5 text-sm' : 'px-2.5 py-1 text-xs',
        statusStyles[status]
      )}
    >
      {showIcon && <Icon className={cn(size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5', isAnimating && 'animate-spin')} />}
      {STATUS_LABEL[status]}
    </span>
  );
}

export function AlertBadge({ level }: { level: AlertLevel }) {
  const map = {
    warning: { label: '警告', class: 'bg-alert-orange/15 text-alert-orange ring-alert-orange/30' },
    critical: { label: '严重', class: 'bg-alert-red/15 text-alert-red ring-alert-red/30' },
    emergency: { label: '紧急', class: 'bg-alert-emergency/20 text-white ring-alert-emergency/40' },
  } as const;
  const cfg = map[level];
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ring-inset', cfg.class)}>
      <AlertTriangle className="w-3.5 h-3.5" />
      {cfg.label}
    </span>
  );
}

export function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  const map = {
    pending: { label: '待审批', class: 'bg-alert-orange/15 text-alert-orange ring-alert-orange/30', icon: Loader2 },
    approved: { label: '已通过', class: 'bg-success-green/15 text-success-green ring-success-green/30', icon: CheckCircle },
    rejected: { label: '已驳回', class: 'bg-alert-red/15 text-alert-red ring-alert-red/30', icon: XCircle },
  } as const;
  const cfg = map[status];
  const Icon = cfg.icon;
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ring-inset', cfg.class)}>
      <Icon className={cn('w-3.5 h-3.5', status === 'pending' && 'animate-spin')} />
      {cfg.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const map = {
    low: { label: '低优先级', class: 'bg-gray-500/15 text-gray-300 ring-gray-500/20' },
    medium: { label: '中优先级', class: 'bg-tech-cyan/15 text-tech-cyan-400 ring-tech-cyan/30' },
    high: { label: '高优先级', class: 'bg-alert-red/15 text-alert-red ring-alert-red/30' },
  } as const;
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium ring-1 ring-inset', map[priority].class)}>
      {map[priority].label}
    </span>
  );
}
