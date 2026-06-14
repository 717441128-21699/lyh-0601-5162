import { create } from 'zustand';
import type {
  SimulationTask,
  SimulationStatus,
  TaskAlert,
  AdjustmentLog,
  ApprovalRecord,
  ExtractionSystem,
  MixerSettlerGeometry,
  MonitoringDataPoint,
  SimulationResults,
} from '@/types';
import { MOCK_TASKS } from '@/data/mockData';

interface TaskState {
  tasks: SimulationTask[];
  isLoading: boolean;
  selectedTaskId: string | null;
  getTaskById: (id: string) => SimulationTask | undefined;
  createTask: (params: {
    name: string;
    system: ExtractionSystem;
    geometry: MixerSettlerGeometry;
    priority?: SimulationTask['priority'];
  }) => SimulationTask;
  updateTaskStatus: (taskId: string, status: SimulationStatus) => void;
  updateProgress: (taskId: string, progress: number) => void;
  addMonitoringData: (taskId: string, data: MonitoringDataPoint) => void;
  addAlert: (taskId: string, alert: Omit<TaskAlert, 'id' | 'taskId' | 'detectedAt' | 'status'>) => void;
  handleAlert: (alertId: string, handledBy: string, status: TaskAlert['status']) => void;
  addAdjustmentLog: (taskId: string, log: Omit<AdjustmentLog, 'id' | 'taskId' | 'adjustedAt'>) => void;
  addApproval: (taskId: string, approval: Omit<ApprovalRecord, 'id' | 'taskId'>) => void;
  updateApproval: (approvalId: string, updates: Partial<ApprovalRecord>) => void;
  setResults: (taskId: string, results: SimulationResults) => void;
  selectTask: (id: string | null) => void;
  getTasksByStatus: (status: SimulationStatus) => SimulationTask[];
  getTasksBySystem: (systemId: string) => SimulationTask[];
  getActiveAlerts: () => TaskAlert[];
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [...MOCK_TASKS],
  isLoading: false,
  selectedTaskId: null,

  getTaskById: (id) => get().tasks.find(t => t.id === id),

  createTask: ({ name, system, geometry, priority = 'medium' }) => {
    const newTask: SimulationTask = {
      id: `task_${Date.now()}`,
      name,
      systemId: system.id,
      system,
      geometry,
      status: 'pending_validation',
      currentStage: 'pending_validation',
      priority,
      progress: 3,
      createdAt: Date.now(),
      monitoringData: [],
      alerts: [],
      adjustmentLogs: [],
      approvals: [],
      createdBy: 'u1',
    };
    set(s => ({ tasks: [newTask, ...s.tasks] }));
    return newTask;
  },

  updateTaskStatus: (taskId, status) => {
    set(s => ({
      tasks: s.tasks.map(t =>
        t.id === taskId ? { ...t, status, currentStage: status, startedAt: t.startedAt ?? Date.now() } : t
      ),
    }));
  },

  updateProgress: (taskId, progress) => {
    set(s => ({
      tasks: s.tasks.map(t =>
        t.id === taskId
          ? { ...t, progress, completedAt: progress >= 100 ? Date.now() : t.completedAt }
          : t
      ),
    }));
  },

  addMonitoringData: (taskId, data) => {
    set(s => ({
      tasks: s.tasks.map(t =>
        t.id === taskId
          ? { ...t, monitoringData: [...t.monitoringData.slice(-200), data] }
          : t
      ),
    }));
  },

  addAlert: (taskId, alertData) => {
    const alert: TaskAlert = {
      id: `alert_${Date.now()}`,
      taskId,
      detectedAt: Date.now(),
      status: 'pending',
      ...alertData,
    };
    set(s => ({
      tasks: s.tasks.map(t =>
        t.id === taskId ? { ...t, alerts: [...t.alerts, alert] } : t
      ),
    }));
  },

  handleAlert: (alertId, handledBy, status) => {
    set(s => ({
      tasks: s.tasks.map(t => ({
        ...t,
        alerts: t.alerts.map(a =>
          a.id === alertId
            ? { ...a, handledBy, status, handledAt: Date.now() }
            : a
        ),
      })),
    }));
  },

  addAdjustmentLog: (taskId, logData) => {
    const log: AdjustmentLog = {
      id: `log_${Date.now()}`,
      taskId,
      adjustedAt: Date.now(),
      ...logData,
    };
    set(s => ({
      tasks: s.tasks.map(t => {
        if (t.id !== taskId) return t;
        const newGeometry = { ...t.geometry, ...logData.newParams } as MixerSettlerGeometry;
        const newSystem = { ...t.system, ...logData.newParams } as ExtractionSystem;
        return {
          ...t,
          adjustmentLogs: [...t.adjustmentLogs, log],
          geometry: newGeometry,
          system: newSystem,
        };
      }),
    }));
  },

  addApproval: (taskId, approvalData) => {
    const approval: ApprovalRecord = {
      id: `apr_${Date.now()}`,
      taskId,
      ...approvalData,
    };
    set(s => ({
      tasks: s.tasks.map(t =>
        t.id === taskId ? { ...t, approvals: [...t.approvals, approval] } : t
      ),
    }));
  },

  updateApproval: (approvalId, updates) => {
    set(s => ({
      tasks: s.tasks.map(t => ({
        ...t,
        approvals: t.approvals.map(a =>
          a.id === approvalId ? { ...a, ...updates, approvedAt: updates.status === 'approved' ? Date.now() : a.approvedAt } : a
        ),
      })),
    }));
  },

  setResults: (taskId, results) => {
    set(s => ({
      tasks: s.tasks.map(t => (t.id === taskId ? { ...t, results } : t)),
    }));
  },

  selectTask: (id) => set({ selectedTaskId: id }),

  getTasksByStatus: (status) => get().tasks.filter(t => t.status === status),

  getTasksBySystem: (systemId) => get().tasks.filter(t => t.systemId === systemId),

  getActiveAlerts: () => {
    const allAlerts: TaskAlert[] = [];
    get().tasks.forEach(t => allAlerts.push(...t.alerts.filter(a => a.status === 'pending')));
    return allAlerts.sort((a, b) => b.detectedAt - a.detectedAt);
  },
}));
