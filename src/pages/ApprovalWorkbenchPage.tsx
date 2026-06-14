import { useState } from 'react';
import {
  ClipboardCheck,
  Clock,
  CheckCircle,
  XCircle,
  Shield,
  ChevronRight,
  User,
  FileText,
  Beaker,
  Scale,
} from 'lucide-react';
import { useTaskStore } from '@/stores/useTaskStore';
import { ROLE_LABEL } from '@/types';
import { formatDateTime, formatNumber } from '@/utils/format';
import { cn } from '@/lib/utils';

type ApprovalFilter = 'all' | 'pending_level1' | 'pending_level2' | 'approved' | 'rejected';

export default function ApprovalWorkbenchPage() {
  const tasks = useTaskStore(s => s.tasks);
  const [activeFilter, setActiveFilter] = useState<ApprovalFilter>('all');

  const allApprovals = tasks.flatMap(t =>
    t.approvals.map(a => ({
      ...a,
      taskName: t.name,
      taskId: t.id,
      systemName: t.system.name,
      stageCount: t.geometry.stageCount,
      avgEfficiency: t.results?.avgStageEfficiency,
      separationFactor: t.results?.overallSeparationFactor,
    }))
  );

  const filters: { key: ApprovalFilter; label: string; count: number }[] = [
    { key: 'all', label: '全部', count: allApprovals.length },
    { key: 'pending_level1', label: '待一级审批', count: allApprovals.filter(a => a.status === 'pending' && a.level === 1).length },
    { key: 'pending_level2', label: '待二级审批', count: allApprovals.filter(a => a.status === 'pending' && a.level === 2).length },
    { key: 'approved', label: '已通过', count: allApprovals.filter(a => a.status === 'approved').length },
    { key: 'rejected', label: '已驳回', count: allApprovals.filter(a => a.status === 'rejected').length },
  ];

  const filteredApprovals = allApprovals.filter(a => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'pending_level1') return a.status === 'pending' && a.level === 1;
    if (activeFilter === 'pending_level2') return a.status === 'pending' && a.level === 2;
    return a.status === activeFilter;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-deep-space-50 flex items-center gap-2">
          <ClipboardCheck className="w-7 h-7 text-data-purple" />
          审批工作台
        </h1>
        <p className="text-sm text-deep-space-200 mt-1">
          模拟结果审批流程管理 · 一级/二级分级审批
        </p>
      </div>

      <div className="glass-panel p-4">
        <div className="flex items-center gap-1">
          {filters.map(f => (
            <button
              key={f.key}
              onClick={() => setActiveFilter(f.key)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                activeFilter === f.key
                  ? 'bg-tech-cyan/15 text-tech-cyan-300 shadow-[0_0_0_1px_rgba(0,212,255,0.2)]'
                  : 'text-deep-space-200 hover:text-deep-space-50 hover:bg-white/5'
              )}
            >
              {f.label}
              <span
                className={cn(
                  'ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-semibold',
                  activeFilter === f.key ? 'bg-tech-cyan/25' : 'bg-white/5'
                )}
              >
                {f.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {filteredApprovals.length === 0 ? (
        <div className="glass-panel p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-success-green/10 border border-success-green/20 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-success-green" />
          </div>
          <h3 className="text-lg font-semibold text-deep-space-50 mb-2">暂无待审批项目</h3>
          <p className="text-deep-space-300 text-sm">当前筛选条件下没有需要审批的模拟任务</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApprovals.map(approval => (
            <div
              key={approval.id}
              className="glass-panel p-5 hover:border-tech-cyan/25 transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
                      approval.status === 'approved' && 'bg-success-green/10 text-success-green border border-success-green/20',
                      approval.status === 'pending' && 'bg-alert-orange/10 text-alert-orange border border-alert-orange/20',
                      approval.status === 'rejected' && 'bg-alert-red/10 text-alert-red border border-alert-red/20',
                    )}
                  >
                    {approval.status === 'approved' ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : approval.status === 'rejected' ? (
                      <XCircle className="w-6 h-6" />
                    ) : (
                      <Clock className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base font-semibold text-deep-space-50">{approval.taskName}</h3>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium',
                          approval.level === 1
                            ? 'bg-tech-cyan/15 text-tech-cyan-400 ring-1 ring-tech-cyan/25'
                            : 'bg-data-purple/15 text-data-purple ring-1 ring-data-purple/25'
                        )}
                      >
                        <Shield className="w-3 h-3" />
                        {approval.level === 1 ? '一级审批' : '二级审批'}
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium',
                          approval.status === 'approved' && 'bg-success-green/15 text-success-green',
                          approval.status === 'pending' && 'bg-alert-orange/15 text-alert-orange',
                          approval.status === 'rejected' && 'bg-alert-red/15 text-alert-red',
                        )}
                      >
                        {approval.status === 'approved' ? '已通过' : approval.status === 'pending' ? '待审批' : '已驳回'}
                      </span>
                    </div>
                    <p className="text-xs text-deep-space-300 mb-2">{approval.systemName}</p>
                    <div className="flex items-center gap-3 text-[11px] text-deep-space-300">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        提交人：{approval.submittedAt && formatDateTime(approval.submittedAt, true)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Beaker className="w-3 h-3" />
                        {approval.stageCount}级萃取
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        {approval.approverRole}：{approval.approverName}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {approval.status === 'pending' && (
                    <>
                      <button className="btn-danger text-xs py-1.5 px-3 inline-flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" />
                        驳回
                      </button>
                      <button className="btn-success text-xs py-1.5 px-3 inline-flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        通过
                      </button>
                    </>
                  )}
                  <button className="btn-secondary text-xs py-1.5 px-3 inline-flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    详情
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {(approval.avgEfficiency || approval.separationFactor) && (
                <div className="grid grid-cols-4 gap-3 pt-4 border-t border-white/5">
                  <div className="p-3 rounded-lg bg-deep-space-900/40 border border-white/5">
                    <div className="text-[10px] text-deep-space-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Scale className="w-3 h-3" />
                      平均级效率
                    </div>
                    <div className="text-lg font-mono font-bold text-success-green">
                      {approval.avgEfficiency ? formatNumber(approval.avgEfficiency, 1) : '-'}%
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-deep-space-900/40 border border-white/5">
                    <div className="text-[10px] text-deep-space-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      总分离因子
                    </div>
                    <div className="text-lg font-mono font-bold text-tech-cyan-400">
                      {approval.separationFactor ? formatNumber(approval.separationFactor, 2) : '-'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-deep-space-900/40 border border-white/5">
                    <div className="text-[10px] text-deep-space-300 uppercase tracking-wider mb-1">物质守恒</div>
                    <div className="text-lg font-mono font-bold">
                      {approval.massConservationValid ? (
                        <span className="text-success-green">✓ 有效</span>
                      ) : approval.massConservationValid === false ? (
                        <span className="text-alert-red">✗ 偏差</span>
                      ) : (
                        <span className="text-deep-space-400">待验证</span>
                      )}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-deep-space-900/40 border border-white/5">
                    <div className="text-[10px] text-deep-space-300 uppercase tracking-wider mb-1">技术可行性</div>
                    <div className="text-lg font-mono font-bold">
                      {approval.technicalFeasible ? (
                        <span className="text-success-green">✓ 可行</span>
                      ) : approval.technicalFeasible === false ? (
                        <span className="text-alert-red">✗ 存疑</span>
                      ) : (
                        <span className="text-deep-space-400">待评估</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {approval.comments && (
                <div className="mt-4 p-3 rounded-lg bg-tech-cyan/[0.04] border border-tech-cyan/10">
                  <div className="text-[10px] text-tech-cyan-400 uppercase tracking-wider mb-1 font-semibold">
                    {ROLE_LABEL[approval.approverRole as keyof typeof ROLE_LABEL]} 审批意见
                  </div>
                  <p className="text-sm text-deep-space-100">{approval.comments}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
