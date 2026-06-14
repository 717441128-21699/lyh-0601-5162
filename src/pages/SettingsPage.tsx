import { useState, useMemo } from 'react';
import {
  Settings,
  ChevronDown,
  ChevronUp,
  RefreshCcw,
  Save,
  RotateCcw,
  Gauge,
  Bell,
  Cpu,
  Users,
  Mail,
  MessageSquare,
  Smartphone,
  CheckCircle2,
  XCircle,
  Shield,
  Clock,
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { ROLE_LABEL, type UserRole } from '@/types';
import { cn } from '@/lib/utils';

const DEFAULT_THRESHOLDS = {
  extractionRateLower: 85,
  emulsificationIndexUpper: 70,
  separationDeviationThreshold: 10,
  interfacialTensionMin: 8,
  interfacialTensionMax: 25,
};

const DEFAULT_NOTIFICATIONS = {
  email: true,
  inapp: true,
  sms: false,
  level1Approval: true,
  level2Approval: true,
  dailyReportTime: '08:00',
};

const DEFAULT_MODEL = {
  gridDensity: 50,
  cflNumber: 0.85,
  convergenceTolerance: 1e-6,
  maxIterations: 5000,
};

type PermissionKey =
  | 'create_task'
  | 'run_simulation'
  | 'view_results'
  | 'adjust_params'
  | 'approve_level1'
  | 'approve_level2'
  | 'manage_settings'
  | 'export_reports'
  | 'view_recommendations';

const PERMISSIONS: { key: PermissionKey; label: string; group: string }[] = [
  { key: 'create_task', label: '创建任务', group: '任务管理' },
  { key: 'run_simulation', label: '执行模拟', group: '任务管理' },
  { key: 'view_results', label: '查看结果', group: '任务管理' },
  { key: 'adjust_params', label: '参数调整', group: '任务管理' },
  { key: 'approve_level1', label: '一级审批', group: '审批权限' },
  { key: 'approve_level2', label: '二级审批', group: '审批权限' },
  { key: 'manage_settings', label: '系统配置', group: '系统权限' },
  { key: 'export_reports', label: '导出报告', group: '系统权限' },
  { key: 'view_recommendations', label: '查看推荐', group: '系统权限' },
];

const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, PermissionKey[]> = {
  metallurgy_engineer: [
    'create_task',
    'run_simulation',
    'view_results',
    'adjust_params',
    'export_reports',
    'view_recommendations',
  ],
  process_engineer: [
    'create_task',
    'run_simulation',
    'view_results',
    'adjust_params',
    'approve_level1',
    'export_reports',
    'view_recommendations',
  ],
  chief_engineer: [
    'create_task',
    'run_simulation',
    'view_results',
    'adjust_params',
    'approve_level1',
    'approve_level2',
    'export_reports',
    'view_recommendations',
  ],
  chief_scientist: [
    'create_task',
    'run_simulation',
    'view_results',
    'adjust_params',
    'approve_level1',
    'approve_level2',
    'manage_settings',
    'export_reports',
    'view_recommendations',
  ],
  design_team: [
    'view_results',
    'export_reports',
    'view_recommendations',
  ],
};

function CollapsiblePanel({
  id,
  title,
  icon: Icon,
  open,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  icon: React.ElementType;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="glass-panel overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-tech-cyan/10 text-tech-cyan-400">
            <Icon className="w-4.5 h-4.5" />
          </div>
          <h3 className="text-base font-semibold text-deep-space-50">{title}</h3>
        </div>
        <div className="flex items-center gap-2 text-deep-space-300">
          {open ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </div>
      </button>
      <div
        className={cn(
          'overflow-hidden transition-all duration-300 ease-in-out',
          open ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <div className="px-4 pb-5 pt-1 border-t border-white/5">{children}</div>
      </div>
    </div>
  );
}

function ResetLink({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1 text-[11px] text-deep-space-300 hover:text-tech-cyan-400 transition-colors"
    >
      <RefreshCcw className="w-3 h-3" />
      恢复默认
    </button>
  );
}

function SettingInput({
  label,
  value,
  onChange,
  onReset,
  suffix,
  type = 'number',
  step,
  min,
  max,
}: {
  label: string;
  value: string | number;
  onChange: (val: string) => void;
  onReset: () => void;
  suffix?: string;
  type?: string;
  step?: number;
  min?: number;
  max?: number;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-sm font-medium text-deep-space-100">{label}</label>
        <ResetLink onClick={onReset} />
      </div>
      <div className="relative">
        <input
          type={type}
          value={value}
          step={step}
          min={min}
          max={max}
          onChange={e => onChange(e.target.value)}
          className="input-field pr-12"
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-deep-space-300 font-mono">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

function SwitchToggle({
  checked,
  onChange,
  label,
  icon: Icon,
  description,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  label: string;
  icon?: React.ElementType;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-white/10 bg-deep-space-900/30 hover:border-white/20 transition-colors">
      <div className="flex items-center gap-3">
        {Icon && (
          <div
            className={cn(
              'w-8 h-8 rounded-md flex items-center justify-center',
              checked ? 'bg-tech-cyan/15 text-tech-cyan-400' : 'bg-deep-space-800/50 text-deep-space-300'
            )}
          >
            <Icon className="w-4 h-4" />
          </div>
        )}
        <div>
          <div className="text-sm font-medium text-deep-space-50">{label}</div>
          {description && (
            <div className="text-[11px] text-deep-space-300 mt-0.5">{description}</div>
          )}
        </div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={cn(
          'relative w-11 h-6 rounded-full transition-all duration-200',
          checked
            ? 'bg-gradient-to-r from-tech-cyan-600 to-tech-cyan-400 shadow-[0_0_12px_rgba(0,212,255,0.3)]'
            : 'bg-deep-space-700 border border-white/10'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200',
            checked && 'translate-x-5'
          )}
        />
      </button>
    </div>
  );
}

function PermissionCheckbox({
  checked,
  onChange,
  size = 'md',
}: {
  checked: boolean;
  onChange: () => void;
  size?: 'sm' | 'md';
}) {
  return (
    <button
      onClick={onChange}
      className={cn(
        'flex items-center justify-center rounded border transition-all duration-200',
        size === 'sm' ? 'w-5 h-5' : 'w-6 h-6',
        checked
          ? 'bg-tech-cyan/20 border-tech-cyan/50 text-tech-cyan-400'
          : 'bg-deep-space-800/50 border-white/15 text-deep-space-400 hover:border-tech-cyan/30'
      )}
    >
      {checked && <CheckCircle2 className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />}
    </button>
  );
}

export default function SettingsPage() {
  const users = useAppStore(s => s.users);
  const currentUser = useAppStore(s => s.currentUser);

  const [openPanels, setOpenPanels] = useState<Record<string, boolean>>({
    thresholds: true,
    notifications: false,
    model: false,
    permissions: false,
  });

  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS);
  const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS);
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [rolePermissions, setRolePermissions] = useState(DEFAULT_ROLE_PERMISSIONS);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const togglePanel = (id: string) => {
    setOpenPanels(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const togglePermission = (role: UserRole, perm: PermissionKey) => {
    setRolePermissions(prev => {
      const current = prev[role];
      const has = current.includes(perm);
      return {
        ...prev,
        [role]: has ? current.filter(p => p !== perm) : [...current, perm],
      };
    });
  };

  const permissionGroups = useMemo(() => {
    const groups: Record<string, typeof PERMISSIONS> = {};
    PERMISSIONS.forEach(p => {
      if (!groups[p.group]) groups[p.group] = [];
      groups[p.group].push(p);
    });
    return groups;
  }, []);

  const handleResetAll = () => {
    setThresholds(DEFAULT_THRESHOLDS);
    setNotifications(DEFAULT_NOTIFICATIONS);
    setModel(DEFAULT_MODEL);
    setRolePermissions(DEFAULT_ROLE_PERMISSIONS);
  };

  const handleSave = () => {
    setSaveStatus('saving');
    setTimeout(() => {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-deep-space-50">系统设置</h1>
          <p className="text-sm text-deep-space-200 mt-1">
            参数阈值 · 通知配置 · 模型参数 · 权限管理
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-deep-space-200">
          <Shield className="w-3.5 h-3.5 text-tech-cyan-400" />
          当前用户：<span className="text-tech-cyan-400 font-medium">{currentUser.name}</span>
          <span className="text-deep-space-400">({ROLE_LABEL[currentUser.role]})</span>
        </div>
      </div>

      <div className="space-y-4">
        <CollapsiblePanel
          id="thresholds"
          title="参数阈值配置"
          icon={Gauge}
          open={openPanels.thresholds}
          onToggle={() => togglePanel('thresholds')}
        >
          <div className="grid grid-cols-2 gap-5 pt-3">
            <SettingInput
              label="萃取率下限"
              value={thresholds.extractionRateLower}
              suffix="%"
              type="number"
              step={1}
              min={0}
              max={100}
              onChange={v => setThresholds(p => ({ ...p, extractionRateLower: Number(v) }))}
              onReset={() => setThresholds(p => ({ ...p, extractionRateLower: DEFAULT_THRESHOLDS.extractionRateLower }))}
            />
            <SettingInput
              label="乳化指数上限"
              value={thresholds.emulsificationIndexUpper}
              type="number"
              step={5}
              min={0}
              max={100}
              onChange={v => setThresholds(p => ({ ...p, emulsificationIndexUpper: Number(v) }))}
              onReset={() => setThresholds(p => ({ ...p, emulsificationIndexUpper: DEFAULT_THRESHOLDS.emulsificationIndexUpper }))}
            />
            <SettingInput
              label="分离因子偏差阈值"
              value={thresholds.separationDeviationThreshold}
              suffix="%"
              type="number"
              step={1}
              min={1}
              max={50}
              onChange={v => setThresholds(p => ({ ...p, separationDeviationThreshold: Number(v) }))}
              onReset={() => setThresholds(p => ({ ...p, separationDeviationThreshold: DEFAULT_THRESHOLDS.separationDeviationThreshold }))}
            />
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-deep-space-100">界面张力阈值范围</label>
                <ResetLink
                  onClick={() =>
                    setThresholds(p => ({
                      ...p,
                      interfacialTensionMin: DEFAULT_THRESHOLDS.interfacialTensionMin,
                      interfacialTensionMax: DEFAULT_THRESHOLDS.interfacialTensionMax,
                    }))
                  }
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={thresholds.interfacialTensionMin}
                  onChange={e => setThresholds(p => ({ ...p, interfacialTensionMin: Number(e.target.value) }))}
                  className="input-field text-center"
                />
                <span className="text-deep-space-400 text-sm">~</span>
                <input
                  type="number"
                  value={thresholds.interfacialTensionMax}
                  onChange={e => setThresholds(p => ({ ...p, interfacialTensionMax: Number(e.target.value) }))}
                  className="input-field text-center pr-10 relative"
                />
                <span className="text-deep-space-300 text-xs font-mono -ml-8 relative z-10">mN/m</span>
              </div>
            </div>
          </div>
        </CollapsiblePanel>

        <CollapsiblePanel
          id="notifications"
          title="通知配置"
          icon={Bell}
          open={openPanels.notifications}
          onToggle={() => togglePanel('notifications')}
        >
          <div className="grid grid-cols-2 gap-4 pt-3">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-tech-cyan-400 uppercase tracking-wider mb-2 pl-1">
                预警推送渠道
              </h4>
              <SwitchToggle
                checked={notifications.email}
                onChange={v => setNotifications(n => ({ ...n, email: v }))}
                label="邮件通知"
                icon={Mail}
                description="重要预警发送至注册邮箱"
              />
              <SwitchToggle
                checked={notifications.inapp}
                onChange={v => setNotifications(n => ({ ...n, inapp: v }))}
                label="站内消息"
                icon={MessageSquare}
                description="平台内实时消息推送"
              />
              <SwitchToggle
                checked={notifications.sms}
                onChange={v => setNotifications(n => ({ ...n, sms: v }))}
                label="短信提醒"
                icon={Smartphone}
                description="紧急预警短信通知（需绑定手机）"
              />
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-tech-cyan-400 uppercase tracking-wider mb-2 pl-1">
                审批与报告
              </h4>
              <SwitchToggle
                checked={notifications.level1Approval}
                onChange={v => setNotifications(n => ({ ...n, level1Approval: v }))}
                label="一级审批提醒"
                icon={Shield}
                description="待一级审批任务通知"
              />
              <SwitchToggle
                checked={notifications.level2Approval}
                onChange={v => setNotifications(n => ({ ...n, level2Approval: v }))}
                label="二级审批提醒"
                icon={Shield}
                description="待二级审批任务通知（总工/首席）"
              />
              <div className="p-3 rounded-lg border border-white/10 bg-deep-space-900/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-tech-cyan-400" />
                    <span className="text-sm font-medium text-deep-space-50">每日统计报告推送时间</span>
                  </div>
                  <ResetLink
                    onClick={() => setNotifications(n => ({ ...n, dailyReportTime: DEFAULT_NOTIFICATIONS.dailyReportTime }))}
                  />
                </div>
                <input
                  type="time"
                  value={notifications.dailyReportTime}
                  onChange={e => setNotifications(n => ({ ...n, dailyReportTime: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>
          </div>
        </CollapsiblePanel>

        <CollapsiblePanel
          id="model"
          title="模型参数"
          icon={Cpu}
          open={openPanels.model}
          onToggle={() => togglePanel('model')}
        >
          <div className="grid grid-cols-2 gap-5 pt-3">
            <SettingInput
              label="默认网格密度"
              value={model.gridDensity}
              type="number"
              step={10}
              min={10}
              max={200}
              onChange={v => setModel(m => ({ ...m, gridDensity: Number(v) }))}
              onReset={() => setModel(m => ({ ...m, gridDensity: DEFAULT_MODEL.gridDensity }))}
            />
            <SettingInput
              label="CFL数 (Courant数)"
              value={model.cflNumber}
              type="number"
              step={0.05}
              min={0.1}
              max={2}
              onChange={v => setModel(m => ({ ...m, cflNumber: Number(v) }))}
              onReset={() => setModel(m => ({ ...m, cflNumber: DEFAULT_MODEL.cflNumber }))}
            />
            <SettingInput
              label="收敛容差"
              value={model.convergenceTolerance}
              type="text"
              onChange={v => setModel(m => ({ ...m, convergenceTolerance: Number(v) }))}
              onReset={() => setModel(m => ({ ...m, convergenceTolerance: DEFAULT_MODEL.convergenceTolerance }))}
            />
            <SettingInput
              label="最大迭代步数"
              value={model.maxIterations}
              type="number"
              step={500}
              min={500}
              max={50000}
              onChange={v => setModel(m => ({ ...m, maxIterations: Number(v) }))}
              onReset={() => setModel(m => ({ ...m, maxIterations: DEFAULT_MODEL.maxIterations }))}
            />
          </div>
        </CollapsiblePanel>

        <CollapsiblePanel
          id="permissions"
          title="用户与权限"
          icon={Users}
          open={openPanels.permissions}
          onToggle={() => togglePanel('permissions')}
        >
          <div className="pt-3 space-y-4">
            <div className="rounded-xl border border-white/10 bg-deep-space-900/30 overflow-hidden">
              <div className="grid grid-cols-12 bg-deep-space-900/60 border-b border-white/10 text-[11px] font-semibold uppercase tracking-wider text-deep-space-200">
                <div className="col-span-3 p-3 border-r border-white/5 flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-tech-cyan-400" />
                  权限项 / 角色
                </div>
                {(Object.keys(ROLE_LABEL) as UserRole[]).map(role => (
                  <div
                    key={role}
                    className="col-span-auto p-3 border-r border-white/5 last:border-r-0 flex flex-col items-center justify-center text-center min-w-[90px]"
                    style={{ flex: '1 1 0' }}
                  >
                    <span className="text-deep-space-100">{ROLE_LABEL[role]}</span>
                    <span className="text-[10px] text-deep-space-400 mt-0.5 font-normal normal-case">
                      {users.filter(u => u.role === role).length}人
                    </span>
                  </div>
                ))}
              </div>

              {Object.entries(permissionGroups).map(([groupName, perms]) => (
                <div key={groupName}>
                  <div className="px-3 py-2 bg-deep-space-800/40 border-b border-white/5">
                    <span className="text-[11px] font-semibold text-tech-cyan-400 uppercase tracking-wider">
                      {groupName}
                    </span>
                  </div>
                  {perms.map(perm => (
                    <div
                      key={perm.key}
                      className="grid grid-cols-12 border-b border-white/5 last:border-b-0 hover:bg-white/[0.02] transition-colors"
                      style={{ gridTemplateColumns: 'repeat(12, minmax(0, 1fr))' }}
                    >
                      <div className="col-span-3 p-3 border-r border-white/5 flex items-center">
                        <span className="text-sm text-deep-space-50 pl-2">{perm.label}</span>
                      </div>
                      {(Object.keys(ROLE_LABEL) as UserRole[]).map(role => {
                        const hasPermission = rolePermissions[role].includes(perm.key);
                        const isCurrentUserRole = currentUser.role === role;
                        return (
                          <div
                            key={role}
                            className={cn(
                              'col-span-auto p-3 border-r border-white/5 last:border-r-0 flex items-center justify-center',
                              isCurrentUserRole && 'bg-tech-cyan/[0.03]'
                            )}
                            style={{ flex: '1 1 0' }}
                          >
                            <PermissionCheckbox
                              size="sm"
                              checked={hasPermission}
                              onChange={() => togglePermission(role, perm.key)}
                            />
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div>
              <h4 className="text-sm font-semibold text-deep-space-100 mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-tech-cyan-400" />
                用户列表
              </h4>
              <div className="grid grid-cols-5 gap-3">
                {users.map(user => (
                  <div
                    key={user.id}
                    className={cn(
                      'p-3 rounded-xl border transition-all',
                      user.role === currentUser.role
                        ? 'border-tech-cyan/30 bg-tech-cyan/[0.04]'
                        : 'border-white/10 bg-deep-space-900/30 hover:border-white/20'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-deep-space-600 to-deep-space-700 flex items-center justify-center text-xs font-bold text-tech-cyan-400 border border-tech-cyan/30">
                        {user.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-deep-space-50 truncate">
                          {user.name}
                        </div>
                        <div className="text-[10px] text-deep-space-300 truncate">
                          {user.email}
                        </div>
                      </div>
                    </div>
                    <div className="inline-flex items-center px-2 py-0.5 rounded-full bg-deep-space-800/60 border border-white/10 text-[10px] text-deep-space-200">
                      {ROLE_LABEL[user.role]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CollapsiblePanel>
      </div>

      <div className="flex items-center justify-between pt-2 pb-4">
        <div className="text-xs text-deep-space-300">
          {saveStatus === 'saved' && (
            <span className="inline-flex items-center gap-1.5 text-success-green">
              <CheckCircle2 className="w-4 h-4" />
              设置已成功保存
            </span>
          )}
          {saveStatus === 'saving' && (
            <span className="inline-flex items-center gap-1.5 text-tech-cyan-400">
              <RefreshCcw className="w-4 h-4 animate-spin" />
              正在保存...
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleResetAll}
            className="btn-secondary inline-flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            重置全部
          </button>
          <button
            onClick={handleSave}
            disabled={saveStatus === 'saving'}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            保存设置
          </button>
        </div>
      </div>
    </div>
  );
}
