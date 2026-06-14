import { create } from 'zustand';
import type {
  User,
  SystemException,
  DailyStatistics,
  Recommendation,
  UserRole,
} from '@/types';
import {
  MOCK_USERS,
  CURRENT_USER,
  MOCK_SYSTEM_EXCEPTIONS,
  MOCK_DAILY_STATS,
  MOCK_RECOMMENDATIONS,
  PERFORMANCE_RADAR_INDICATORS,
} from '@/data/mockData';

interface AppState {
  currentUser: User;
  users: User[];
  dailyStats: DailyStatistics[];
  systemExceptions: SystemException[];
  recommendations: Recommendation[];
  performanceRadar: typeof PERFORMANCE_RADAR_INDICATORS;
  sidebarCollapsed: boolean;

  setCurrentUser: (user: User) => void;
  toggleSidebar: () => void;
  hasRole: (role: UserRole | UserRole[]) => boolean;
  resolveSystemException: (id: string, handledBy: string, resolution: string) => void;
  suspendSystem: (systemId: string, systemName: string, taskIds: string[], deviations: number[]) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: CURRENT_USER,
  users: MOCK_USERS,
  dailyStats: MOCK_DAILY_STATS,
  systemExceptions: MOCK_SYSTEM_EXCEPTIONS,
  recommendations: MOCK_RECOMMENDATIONS,
  performanceRadar: PERFORMANCE_RADAR_INDICATORS,
  sidebarCollapsed: false,

  setCurrentUser: (user) => set({ currentUser: user }),

  toggleSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  hasRole: (role) => {
    const roles = Array.isArray(role) ? role : [role];
    return roles.includes(get().currentUser.role);
  },

  resolveSystemException: (id, handledBy, resolution) => {
    set(s => ({
      systemExceptions: s.systemExceptions.map(e =>
        e.id === id
          ? { ...e, suspended: false, handledBy, resolution, resolvedAt: Date.now() }
          : e
      ),
    }));
  },

  suspendSystem: (systemId, systemName, consecutiveTaskIds, separationDeviations) => {
    const exc: SystemException = {
      id: `exc_${Date.now()}`,
      systemId,
      systemName,
      consecutiveTaskIds,
      separationDeviations,
      averageDeviation:
        separationDeviations.reduce((a, b) => a + b, 0) / separationDeviations.length,
      suspendedAt: Date.now(),
      suspended: true,
    };
    set(s => ({ systemExceptions: [exc, ...s.systemExceptions] }));
  },
}));
