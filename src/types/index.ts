export type SimulationStatus =
  | 'pending_validation'
  | 'meshing'
  | 'two_phase_flow'
  | 'mass_transfer'
  | 'efficiency_evaluation'
  | 'completed'
  | 'exception_fallback'
  | 'paused';

export type AlertLevel = 'warning' | 'critical' | 'emergency';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type UserRole =
  | 'metallurgy_engineer'
  | 'process_engineer'
  | 'chief_engineer'
  | 'chief_scientist'
  | 'design_team';

export type ImpellerType = 'paddle' | 'turbine' | 'anchor' | 'helical';
export type TaskPriority = 'low' | 'medium' | 'high';

export const STATUS_LABEL: Record<SimulationStatus, string> = {
  pending_validation: '待校验',
  meshing: '网格划分',
  two_phase_flow: '两相流动',
  mass_transfer: '传质反应',
  efficiency_evaluation: '级效率评估',
  completed: '已完成',
  exception_fallback: '异常回退',
  paused: '已暂停',
};

export const STATUS_ORDER: SimulationStatus[] = [
  'pending_validation',
  'meshing',
  'two_phase_flow',
  'mass_transfer',
  'efficiency_evaluation',
  'completed',
];

export interface ExtractionSystem {
  id: string;
  name: string;
  feedConcentration: Record<string, number>;
  extractantRatio: Record<string, number>;
  phValue: number;
  phaseRatio: number;
  targetExtractionRate: number;
  elementTypes: string[];
}

export interface MixerSettlerGeometry {
  mixerLength: number;
  mixerWidth: number;
  mixerHeight: number;
  settlerLength: number;
  settlerWidth: number;
  settlerHeight: number;
  stageCount: number;
  impellerType: ImpellerType;
  impellerDiameter: number;
  impellerSpeed: number;
  cadFileUrl?: string;
  cadFileName?: string;
}

export interface MonitoringDataPoint {
  timestamp: number;
  interfacialTension: number;
  partitionCoefficients: Record<string, number>;
  residenceTimeDistribution: number[];
  extractionRates: Record<string, number>;
  emulsificationIndex: number;
}

export interface TaskAlert {
  id: string;
  taskId: string;
  level: AlertLevel;
  type: 'extraction_rate_low' | 'severe_emulsification' | 'separation_deviation';
  message: string;
  stage: number;
  detectedAt: number;
  handledBy?: string;
  handledAt?: number;
  status: 'pending' | 'handled' | 'dismissed';
  suggestion?: string;
}

export interface AdjustmentLog {
  id: string;
  taskId: string;
  adjustedBy: string;
  adjustedAt: number;
  previousParams: Partial<MixerSettlerGeometry & ExtractionSystem>;
  newParams: Partial<MixerSettlerGeometry & ExtractionSystem>;
  reason: string;
  resimulate: boolean;
}

export interface ApprovalRecord {
  id: string;
  taskId: string;
  level: 1 | 2;
  approverId: string;
  approverName: string;
  approverRole: string;
  status: ApprovalStatus;
  submittedAt: number;
  approvedAt?: number;
  comments?: string;
  massConservationValid?: boolean;
  technicalFeasible?: boolean;
  pushedToDesign?: boolean;
}

export interface SimulationResults {
  twoPhaseVolumeFraction: {
    grid: number[][];
    data: number[][][];
    colorMap: string;
    slice2D: number[][];
  };
  concentrationAxialDistribution: {
    elements: string[];
    axialPoints: number[];
    concentrations: Record<string, number[]>;
  };
  stageEfficiencyCurve: {
    stages: number[];
    efficiency: number[];
    targetLine: number;
  };
  seriesPrediction: {
    stages: number[];
    raffinateRate: number[];
    extractionRate: number[];
  };
  separationFactors: Record<string, number>;
  massTransferCoefficientMatrix: number[][];
  materialBalance: {
    feed: Record<string, number>;
    raffinate: Record<string, number>;
    extract: Record<string, number>;
    deviationPercent: Record<string, number>;
  };
  pdfReportUrl: string;
  overallSeparationFactor: number;
  avgStageEfficiency: number;
}

export interface SimulationTask {
  id: string;
  name: string;
  systemId: string;
  system: ExtractionSystem;
  geometry: MixerSettlerGeometry;
  status: SimulationStatus;
  priority: TaskPriority;
  progress: number;
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
  currentStage: SimulationStatus;
  monitoringData: MonitoringDataPoint[];
  alerts: TaskAlert[];
  adjustmentLogs: AdjustmentLog[];
  approvals: ApprovalRecord[];
  results?: SimulationResults;
  createdBy: string;
}

export interface Recommendation {
  id: string;
  systemBase: string;
  recommendedExtractantRatio: Record<string, number>;
  recommendedImpellerType: ImpellerType;
  confidence: number;
  predictedSeparationFactor: number;
  historicalCount: number;
  comparisonWithBest: number;
  recommendedPhaseRatio: number;
  recommendedPhValue: number;
  recommendedImpellerSpeed: number;
}

export interface SystemException {
  id: string;
  systemId: string;
  systemName: string;
  consecutiveTaskIds: string[];
  separationDeviations: number[];
  averageDeviation: number;
  suspendedAt: number;
  suspended: boolean;
  handledBy?: string;
  resolution?: string;
  resolvedAt?: number;
}

export interface DailyStatistics {
  date: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  avgStageEfficiency: number;
  optimizationConvergenceCount: number;
  alertCount: number;
  approvalCount: number;
  avgSimulationDuration: number;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  avatar?: string;
}

export const ROLE_LABEL: Record<UserRole, string> = {
  metallurgy_engineer: '湿法冶金工程师',
  process_engineer: '工艺工程师',
  chief_engineer: '总工程师',
  chief_scientist: '首席科学家',
  design_team: '工业萃箱设计组',
};

export const ALERT_TYPE_LABEL: Record<TaskAlert['type'], string> = {
  extraction_rate_low: '萃取率低于下限',
  severe_emulsification: '严重乳化预警',
  separation_deviation: '分离因子偏差',
};

export const IMPELLER_LABEL: Record<ImpellerType, string> = {
  paddle: '桨式搅拌桨',
  turbine: '涡轮式搅拌桨',
  anchor: '锚式搅拌桨',
  helical: '螺旋式搅拌桨',
};

export const RARE_EARTH_ELEMENTS = [
  'La', 'Ce', 'Pr', 'Nd', 'Sm', 'Eu', 'Gd', 'Tb',
  'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu', 'Y', 'Sc',
];

export const EXTRACTANT_TYPES = [
  'P204 (D2EHPA)',
  'P507 (HEH/EHP)',
  'Cyanex 272',
  'TBP',
  'N235',
  '环烷酸',
];
