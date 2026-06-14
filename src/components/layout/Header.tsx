import { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Plus,
  ChevronRight,
  Home,
  User,
  Settings,
  LogOut,
  HelpCircle,
  X,
  Clock,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { useTaskStore } from '@/stores/useTaskStore';
import { ROLE_LABEL, ALERT_TYPE_LABEL } from '@/types';
import { cn } from '@/lib/utils';

const routeTitleMap: Record<string, { title: string; parent?: { title: string; to: string } }> = {
  '/dashboard': { title: '仪表盘' },
  '/tasks': { title: '模拟任务列表' },
  '/tasks/new': { title: '新建模拟任务', parent: { title: '模拟任务', to: '/tasks' } },
  '/alerts': { title: '预警中心' },
  '/recommendations': { title: '智能推荐' },
  '/approvals': { title: '审批工作台' },
  '/analytics': { title: '统计分析' },
  '/exports': { title: '数据导出' },
  '/settings': { title: '系统设置' },
};

export default function Header() {
  const location = useLocation();
  const toggleSidebar = useAppStore(s => s.toggleSidebar);
  const currentUser = useAppStore(s => s.currentUser);
  const tasks = useTaskStore(s => s.tasks);
  const systemExceptions = useAppStore(s => s.systemExceptions);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const pendingAlerts = useMemo(
    () => tasks.flatMap(t => t.alerts.filter(a => a.status === 'pending')),
    [tasks]
  );
  const unresolvedExceptions = useMemo(
    () => systemExceptions.filter(e => e.suspended),
    [systemExceptions]
  );
  const totalAlerts = pendingAlerts.length + unresolvedExceptions.length;

  const matchedTasks = searchQuery.trim()
    ? tasks.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const getBreadcrumb = () => {
    const path = location.pathname;
    if (routeTitleMap[path]) {
      return routeTitleMap[path];
    }
    for (const key of Object.keys(routeTitleMap)) {
      if (path.startsWith(key + '/')) {
        return { ...routeTitleMap[key], title: '详情页面' };
      }
    }
    return { title: '页面未找到' };
  };

  const breadcrumb = getBreadcrumb();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="relative flex-shrink-0 h-16 bg-deep-space-900/60 backdrop-blur-xl border-b border-white/10">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-64 h-1 bg-gradient-to-r from-transparent via-tech-cyan/30 to-transparent" />
      </div>

      <div className="relative h-full flex items-center gap-4 px-6">
        <button
          onClick={toggleSidebar}
          className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-lg text-deep-space-200 hover:text-tech-cyan-400 hover:bg-white/5 transition-all duration-200"
          title="切换侧边栏"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav className="flex-shrink-0 flex items-center gap-2 text-sm">
          <Link
            to="/dashboard"
            className="flex items-center gap-1.5 text-deep-space-300 hover:text-tech-cyan-400 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>首页</span>
          </Link>
          {breadcrumb.parent && (
            <>
              <ChevronRight className="w-4 h-4 text-deep-space-500" />
              <Link
                to={breadcrumb.parent.to}
                className="text-deep-space-300 hover:text-tech-cyan-400 transition-colors"
              >
                {breadcrumb.parent.title}
              </Link>
            </>
          )}
          <ChevronRight className="w-4 h-4 text-deep-space-500" />
          <span className="font-medium text-deep-space-50">{breadcrumb.title}</span>
        </nav>

        <div className="flex-1 flex justify-center">
          <div ref={searchRef} className="relative w-full max-w-xl">
            <div
              className={cn(
                'flex items-center gap-3 px-4 h-10 rounded-xl border transition-all duration-200',
                searchFocused
                  ? 'bg-deep-space-800/80 border-tech-cyan/40 shadow-[0_0_0_3px_rgba(0,212,255,0.1)]'
                  : 'bg-white/5 border-white/10 hover:border-white/20'
              )}
            >
              <Search className={cn('w-4 h-4 flex-shrink-0 transition-colors', searchFocused ? 'text-tech-cyan-400' : 'text-deep-space-400')} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                placeholder="搜索模拟任务、体系名称、任务ID..."
                className="flex-1 bg-transparent text-sm text-deep-space-50 placeholder-deep-space-400 outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full text-deep-space-400 hover:text-deep-space-200 hover:bg-white/10 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <kbd className="hidden md:flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-deep-space-400">
                Ctrl K
              </kbd>
            </div>

            {searchFocused && (searchQuery.trim() ? matchedTasks.length > 0 : true) && (
              <div className="absolute top-full left-0 right-0 mt-2 glass-panel p-2 z-50 max-h-80 overflow-y-auto">
                {searchQuery.trim() ? (
                  matchedTasks.length > 0 ? (
                    <div className="space-y-1">
                      <div className="px-3 py-2 text-[11px] font-semibold text-deep-space-400 uppercase tracking-wider">
                        搜索结果 ({matchedTasks.length})
                      </div>
                      {matchedTasks.slice(0, 8).map(task => (
                        <Link
                          key={task.id}
                          to={`/tasks/${task.id}`}
                          onClick={() => { setSearchQuery(''); setSearchFocused(false); }}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-deep-space-700 flex items-center justify-center flex-shrink-0 group-hover:bg-tech-cyan/20 transition-colors">
                            <Clock className="w-4 h-4 text-tech-cyan-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-deep-space-50 truncate">{task.name}</div>
                            <div className="text-[11px] text-deep-space-400 truncate">{task.system.name} · {task.id}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="px-3 py-6 text-center text-deep-space-400 text-sm">
                      未找到匹配的任务
                    </div>
                  )
                ) : (
                  <div className="space-y-1">
                    <div className="px-3 py-2 text-[11px] font-semibold text-deep-space-400 uppercase tracking-wider">
                      快捷搜索
                    </div>
                    {tasks.slice(0, 5).map(task => (
                      <Link
                        key={task.id}
                        to={`/tasks/${task.id}`}
                        onClick={() => setSearchFocused(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-deep-space-700 flex items-center justify-center flex-shrink-0 group-hover:bg-tech-cyan/20 transition-colors">
                          <Clock className="w-4 h-4 text-tech-cyan-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-deep-space-50 truncate">{task.name}</div>
                          <div className="text-[11px] text-deep-space-400 truncate">{task.system.name}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex-shrink-0 flex items-center gap-2">
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative w-10 h-10 flex items-center justify-center rounded-xl text-deep-space-200 hover:text-tech-cyan-400 hover:bg-white/5 transition-all duration-200"
              title="预警通知"
            >
              <Bell className="w-5 h-5" />
              {totalAlerts > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] flex items-center justify-center px-1 rounded-full bg-alert-red text-[10px] font-bold text-white shadow-glow-red animate-pulse-slow">
                  {totalAlerts > 99 ? '99+' : totalAlerts}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-96 glass-panel z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                  <h3 className="text-sm font-semibold text-deep-space-50">预警通知</h3>
                  <Link
                    to="/alerts"
                    onClick={() => setShowNotifications(false)}
                    className="text-xs text-tech-cyan-400 hover:text-tech-cyan-300 transition-colors"
                  >
                    查看全部
                  </Link>
                </div>

                <div className="max-h-96 overflow-y-auto">
                  {pendingAlerts.length === 0 && unresolvedExceptions.length === 0 ? (
                    <div className="px-4 py-10 text-center">
                      <CheckCircle2 className="w-10 h-10 text-success-green mx-auto mb-2" />
                      <p className="text-sm text-deep-space-300">暂无待处理预警</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/5">
                      {pendingAlerts.slice(0, 5).map(alert => {
                        const task = tasks.find(t => t.id === alert.taskId);
                        return (
                          <Link
                            key={alert.id}
                            to={`/tasks/${alert.taskId}`}
                            onClick={() => setShowNotifications(false)}
                            className="flex items-start gap-3 px-4 py-3 hover:bg-white/5 transition-colors group"
                          >
                            <div
                              className={cn(
                                'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5',
                                alert.level === 'emergency'
                                  ? 'bg-alert-emergency/20 text-alert-emergency'
                                  : alert.level === 'critical'
                                  ? 'bg-alert-red/20 text-alert-red'
                                  : 'bg-alert-orange/20 text-alert-orange'
                              )}
                            >
                              <AlertTriangle className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium text-deep-space-50 truncate">
                                  {ALERT_TYPE_LABEL[alert.type]}
                                </span>
                                <span className={cn(
                                  'px-1.5 py-0.5 rounded text-[10px] font-medium flex-shrink-0',
                                  alert.level === 'emergency'
                                    ? 'bg-alert-emergency/20 text-alert-emergency'
                                    : alert.level === 'critical'
                                    ? 'bg-alert-red/20 text-alert-red'
                                    : 'bg-alert-orange/20 text-alert-orange'
                                )}>
                                  {alert.level === 'emergency' ? '紧急' : alert.level === 'critical' ? '严重' : '警告'}
                                </span>
                              </div>
                              <p className="text-xs text-deep-space-300 line-clamp-2 mb-1">{alert.message}</p>
                              <p className="text-[11px] text-deep-space-400">{task?.name || '未知任务'}</p>
                            </div>
                          </Link>
                        );
                      })}

                      {unresolvedExceptions.slice(0, 2).map(exc => (
                        <Link
                          key={exc.id}
                          to="/alerts"
                          onClick={() => setShowNotifications(false)}
                          className="flex items-start gap-3 px-4 py-3 hover:bg-white/5 transition-colors group bg-alert-emergency/5"
                        >
                          <div className="w-8 h-8 rounded-lg bg-alert-emergency/20 text-alert-emergency flex items-center justify-center flex-shrink-0 mt-0.5">
                            <AlertTriangle className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-medium text-deep-space-50 truncate">
                                体系异常 - {exc.systemName}
                              </span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-alert-emergency/20 text-alert-emergency flex-shrink-0">
                                紧急
                              </span>
                            </div>
                            <p className="text-xs text-deep-space-300 mb-1">
                              连续{exc.consecutiveTaskIds.length}个任务分离因子偏差，平均偏差{exc.averageDeviation.toFixed(1)}%
                            </p>
                            <p className="text-[11px] text-deep-space-400">该体系已被暂停</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/tasks/new"
            className="btn-primary flex items-center gap-2 h-10 px-4"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden lg:inline text-sm">新建任务</span>
          </Link>

          <div ref={userMenuRef} className="relative ml-1">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 h-10 pl-2 pr-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10 transition-all duration-200"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-deep-space-600 to-deep-space-700 flex items-center justify-center text-sm font-bold text-tech-cyan-400 border border-tech-cyan/30">
                {currentUser.avatar ? (
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  currentUser.name.charAt(0)
                )}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-medium text-deep-space-50 leading-tight">{currentUser.name}</div>
                <div className="text-[10px] text-deep-space-400 leading-tight">{ROLE_LABEL[currentUser.role]}</div>
              </div>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-60 glass-panel z-50 p-2">
                <div className="px-3 py-3 mb-2 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-deep-space-600 to-deep-space-700 flex items-center justify-center text-lg font-bold text-tech-cyan-400 border border-tech-cyan/30">
                      {currentUser.avatar ? (
                        <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        currentUser.name.charAt(0)
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-deep-space-50 truncate">{currentUser.name}</div>
                      <div className="text-xs text-deep-space-400 truncate">{ROLE_LABEL[currentUser.role]}</div>
                      <div className="text-[11px] text-deep-space-500 truncate mt-0.5">{currentUser.email}</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-0.5">
                  <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 text-deep-space-100 hover:text-tech-cyan-400 transition-all duration-200 text-left">
                    <User className="w-4 h-4" />
                    <span className="text-sm">个人资料</span>
                  </button>
                  <Link
                    to="/settings"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 text-deep-space-100 hover:text-tech-cyan-400 transition-all duration-200"
                  >
                    <Settings className="w-4 h-4" />
                    <span className="text-sm">系统设置</span>
                  </Link>
                  <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 text-deep-space-100 hover:text-tech-cyan-400 transition-all duration-200 text-left">
                    <HelpCircle className="w-4 h-4" />
                    <span className="text-sm">帮助中心</span>
                  </button>
                </div>

                <div className="mt-2 pt-2 border-t border-white/10">
                  <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-alert-red/10 text-deep-space-200 hover:text-alert-red transition-all duration-200 text-left">
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm">退出登录</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
