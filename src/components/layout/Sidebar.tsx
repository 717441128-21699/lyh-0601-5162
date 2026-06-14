import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ListTodo,
  PlusCircle,
  Bell,
  Lightbulb,
  ClipboardCheck,
  BarChart3,
  Download,
  Settings,
  ChevronLeft,
  ChevronRight,
  Atom,
  User,
  Users,
  LogOut,
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { ROLE_LABEL } from '@/types';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: '仪表盘', icon: LayoutDashboard },
  { to: '/tasks', label: '模拟任务', icon: ListTodo },
  { to: '/tasks/new', label: '新建任务', icon: PlusCircle },
  { to: '/alerts', label: '预警中心', icon: Bell },
  { to: '/recommend', label: '智能推荐', icon: Lightbulb },
  { to: '/approval', label: '审批工作台', icon: ClipboardCheck },
  { to: '/statistics', label: '统计分析', icon: BarChart3 },
  { to: '/export', label: '数据导出', icon: Download },
  { to: '/settings', label: '系统设置', icon: Settings },
];

export default function Sidebar() {
  const location = useLocation();
  const sidebarCollapsed = useAppStore(s => s.sidebarCollapsed);
  const toggleSidebar = useAppStore(s => s.toggleSidebar);
  const currentUser = useAppStore(s => s.currentUser);
  const users = useAppStore(s => s.users);
  const setCurrentUser = useAppStore(s => s.setCurrentUser);
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);

  const isActive = (to: string) => {
    if (to === '/tasks/new') {
      return location.pathname === to;
    }
    return location.pathname === to || location.pathname.startsWith(to + '/');
  };

  const handleUserSwitch = (user: typeof users[number]) => {
    setCurrentUser(user);
    setShowUserSwitcher(false);
  };

  return (
    <aside
      className={cn(
        'relative flex flex-col h-screen bg-deep-space-900/80 backdrop-blur-xl border-r border-white/10 transition-all duration-300',
        sidebarCollapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-tech-cyan/5 rounded-full blur-3xl" />
        <div className="absolute bottom-40 -right-10 w-32 h-32 bg-data-purple/5 rounded-full blur-3xl" />
      </div>

      <div className="relative flex-shrink-0">
        <Link
          to="/dashboard"
          className={cn(
            'flex items-center gap-3 px-5 py-5 border-b border-white/10',
            sidebarCollapsed && 'justify-center px-0'
          )}
        >
          <div className="relative w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl bg-gradient-to-br from-tech-cyan-500 to-tech-cyan-700 shadow-glow-cyan-sm">
            <Atom className="w-6 h-6 text-white" />
            <div className="absolute inset-0 rounded-xl animate-glow" style={{ boxShadow: '0 0 15px rgba(0, 212, 255, 0.4)' }} />
          </div>
          {!sidebarCollapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-bold text-deep-space-50 leading-tight">稀土分离</span>
              <span className="text-[11px] font-semibold text-tech-cyan-400 tracking-wide">模拟优化平台</span>
            </div>
          )}
        </Link>
      </div>

      <nav className="relative flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => {
          const active = isActive(to);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                active
                  ? 'text-tech-cyan-300 bg-tech-cyan/10 shadow-[0_0_0_1px_rgba(0,212,255,0.2),0_0_20px_rgba(0,212,255,0.1)]'
                  : 'text-deep-space-200 hover:text-deep-space-50 hover:bg-white/5',
                sidebarCollapsed && 'justify-center px-0'
              )}
              title={sidebarCollapsed ? label : undefined}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-tech-cyan-400 shadow-glow-cyan-sm" />
              )}
              <Icon
                className={cn(
                  'w-5 h-5 flex-shrink-0 transition-all duration-200',
                  active ? 'text-tech-cyan-400 drop-shadow-[0_0_6px_rgba(0,212,255,0.6)]' : 'text-deep-space-200 group-hover:text-tech-cyan-400'
                )}
              />
              {!sidebarCollapsed && (
                <span className={cn('truncate', active && 'glow-text')}>{label}</span>
              )}
              {!sidebarCollapsed && to === '/alerts' && (
                <span className="ml-auto min-w-[18px] h-[18px] flex items-center justify-center px-1.5 rounded-full bg-alert-red text-[10px] font-bold text-white shadow-glow-red">
                  3
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="relative flex-shrink-0">
        <button
          onClick={toggleSidebar}
          className={cn(
            'w-full flex items-center justify-center gap-2 py-3 border-t border-white/10 text-deep-space-200 hover:text-tech-cyan-400 hover:bg-white/5 transition-all duration-200',
            sidebarCollapsed ? 'px-0' : 'px-5'
          )}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs">收起侧边栏</span>
            </>
          )}
        </button>

        <div
          className={cn(
            'relative border-t border-white/10 p-3',
            sidebarCollapsed && 'p-2'
          )}
        >
          {sidebarCollapsed ? (
            <div className="w-full flex justify-center">
              <div className="relative">
                <button
                  onClick={() => setShowUserSwitcher(!showUserSwitcher)}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-deep-space-600 to-deep-space-700 flex items-center justify-center text-sm font-bold text-tech-cyan-400 border border-tech-cyan/30 hover:shadow-glow-cyan-sm transition-all duration-200"
                >
                  <User className="w-5 h-5" />
                </button>
                {showUserSwitcher && (
                  <UserSwitcherDropdown
                    users={users}
                    currentUserId={currentUser.id}
                    onSelect={handleUserSwitch}
                    placement="left"
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setShowUserSwitcher(!showUserSwitcher)}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-tech-cyan/30 hover:bg-tech-cyan/5 transition-all duration-200 group"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-deep-space-600 to-deep-space-700 flex items-center justify-center text-sm font-bold text-tech-cyan-400 border border-tech-cyan/30 flex-shrink-0">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="text-sm font-medium text-deep-space-50 truncate">{currentUser.name}</div>
                  <div className="text-[11px] text-deep-space-300 truncate">{ROLE_LABEL[currentUser.role]}</div>
                </div>
                <Users className="w-4 h-4 text-deep-space-300 group-hover:text-tech-cyan-400 transition-colors" />
              </button>
              {showUserSwitcher && (
                <UserSwitcherDropdown
                  users={users}
                  currentUserId={currentUser.id}
                  onSelect={handleUserSwitch}
                  placement="top"
                />
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

function UserSwitcherDropdown({
  users,
  currentUserId,
  onSelect,
  placement,
}: {
  users: ReturnType<typeof useAppStore.getState>['users'];
  currentUserId: string;
  onSelect: (user: ReturnType<typeof useAppStore.getState>['users'][number]) => void;
  placement: 'top' | 'left';
}) {
  return (
    <div
      className={cn(
        'z-50 min-w-[220px] glass-panel p-2',
        placement === 'top'
          ? 'absolute bottom-full left-0 right-0 mb-2'
          : 'absolute top-0 right-full mr-2'
      )}
    >
      <div className="px-3 py-2 mb-1 border-b border-white/10">
        <span className="text-[11px] font-semibold text-deep-space-300 uppercase tracking-wider">切换用户身份</span>
      </div>
      <div className="space-y-1 max-h-64 overflow-y-auto">
        {users.map((user) => {
          const isCurrent = user.id === currentUserId;
          return (
            <button
              key={user.id}
              onClick={() => onSelect(user)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-left',
                isCurrent
                  ? 'bg-tech-cyan/10 border border-tech-cyan/20'
                  : 'hover:bg-white/5'
              )}
            >
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0',
                  isCurrent
                    ? 'bg-tech-cyan-500 text-white shadow-glow-cyan-sm'
                    : 'bg-deep-space-700 text-deep-space-200'
                )}
              >
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className={cn('text-sm font-medium truncate', isCurrent ? 'text-tech-cyan-300' : 'text-deep-space-100')}>
                  {user.name}
                </div>
                <div className="text-[11px] text-deep-space-300 truncate">{ROLE_LABEL[user.role]}</div>
              </div>
              {isCurrent && <div className="w-2 h-2 rounded-full bg-tech-cyan-400 shadow-glow-cyan-sm" />}
            </button>
          );
        })}
      </div>
      <div className="mt-2 pt-2 border-t border-white/10">
        <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 text-deep-space-200 hover:text-alert-red transition-all duration-200">
          <LogOut className="w-4 h-4" />
          <span className="text-sm">退出登录</span>
        </button>
      </div>
    </div>
  );
}
