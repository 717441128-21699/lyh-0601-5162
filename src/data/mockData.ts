import type {
  SimulationTask,
  ExtractionSystem,
  MixerSettlerGeometry,
  MonitoringDataPoint,
  TaskAlert,
  AdjustmentLog,
  ApprovalRecord,
  SimulationResults,
  Recommendation,
  SystemException,
  DailyStatistics,
  User,
} from '@/types';

const now = Date.now();

export const MOCK_USERS: User[] = [
  { id: 'u1', name: '张明远', role: 'metallurgy_engineer', email: 'zhangmy@re-met.com' },
  { id: 'u2', name: '李思琪', role: 'process_engineer', email: 'lisq@re-met.com' },
  { id: 'u3', name: '王建国', role: 'chief_engineer', email: 'wangjg@re-met.com' },
  { id: 'u4', name: '陈院士', role: 'chief_scientist', email: 'chenac@re-met.com' },
  { id: 'u5', name: '设计组-A', role: 'design_team', email: 'design-a@re-met.com' },
];

export const CURRENT_USER: User = MOCK_USERS[0];

function genMonitoringData(hours = 4): MonitoringDataPoint[] {
  const points: MonitoringDataPoint[] = [];
  const elements = ['Nd', 'Pr', 'La', 'Ce'];
  for (let i = 0; i < hours * 12; i++) {
    const t = now - (hours * 3600000) + i * 300000;
    points.push({
      timestamp: t,
      interfacialTension: 12 + Math.sin(i * 0.3) * 3 + Math.random() * 1.5,
      partitionCoefficients: Object.fromEntries(
        elements.map(e => [e, 0.5 + Math.random() * 2.5 + Math.sin(i * 0.2) * 0.3])
      ),
      residenceTimeDistribution: Array.from({ length: 10 }, (_, k) =>
        Math.exp(-Math.pow((k - 4) / 2, 2)) * 100 + Math.random() * 10
      ),
      extractionRates: Object.fromEntries(
        Array.from({ length: 8 }, (_, s) => [`S${s + 1}`, 85 + Math.random() * 12 + (s * 0.5)])
      ),
      emulsificationIndex: 20 + Math.sin(i * 0.5) * 15 + Math.random() * 10,
    });
  }
  return points;
}

function genCloudSliceData(size = 50): number[][] {
  const data: number[][] = [];
  for (let y = 0; y < size; y++) {
    const row: number[] = [];
    for (let x = 0; x < size; x++) {
      const cx = size * 0.4;
      const cy = size * 0.5;
      const dx = (x - cx) / (size * 0.35);
      const dy = (y - cy) / (size * 0.4);
      const base = Math.exp(-(dx * dx + dy * dy));
      row.push(Math.min(1, Math.max(0, base + Math.random() * 0.15 - 0.07)));
    }
    data.push(row);
  }
  return data;
}

function genSimulationResults(stages = 8, elements = ['Nd', 'Pr', 'La', 'Ce']): SimulationResults {
  const axialPoints = Array.from({ length: 50 }, (_, i) => (i / 49) * 100);
  const stageArr = Array.from({ length: stages }, (_, i) => i + 1);
  const efficiencyArr = stageArr.map(s => 82 + Math.random() * 15 - (stages - s) * 0.8);
  const raffinateArr: number[] = [];
  const extractionArr: number[] = [];
  let cum = 100;
  stageArr.forEach(() => {
    const rate = 88 + Math.random() * 8;
    cum *= (100 - rate) / 100;
    raffinateArr.push(cum);
    extractionArr.push(100 - cum);
  });

  const conc: Record<string, number[]> = {};
  elements.forEach((el, idx) => {
    conc[el] = axialPoints.map(x => {
      const base = Math.exp(-x / (25 + idx * 8)) * (0.8 - idx * 0.1);
      return base + Math.random() * 0.05;
    });
  });

  const matrix = Array.from({ length: stages }, () =>
    Array.from({ length: elements.length }, () => 1e-5 + Math.random() * 5e-4)
  );

  const materialFeed: Record<string, number> = {};
  const materialRaff: Record<string, number> = {};
  const materialExt: Record<string, number> = {};
  const materialDev: Record<string, number> = {};
  elements.forEach(el => {
    const feed = 50 + Math.random() * 150;
    const ext = feed * (0.85 + Math.random() * 0.1);
    const raff = feed - ext;
    const dev = (Math.random() - 0.5) * 1.2;
    materialFeed[el] = feed;
    materialExt[el] = ext;
    materialRaff[el] = raff;
    materialDev[el] = dev;
  });

  const sepFactors: Record<string, number> = {};
  for (let i = 0; i < elements.length - 1; i++) {
    for (let j = i + 1; j < elements.length; j++) {
      sepFactors[`${elements[i]}/${elements[j]}`] = 1.2 + Math.random() * 5.8;
    }
  }

  return {
    twoPhaseVolumeFraction: {
      grid: [[0, 500], [0, 400]],
      data: [[[]]],
      colorMap: 'viridis',
      slice2D: genCloudSliceData(),
    },
    concentrationAxialDistribution: {
      elements,
      axialPoints,
      concentrations: conc,
    },
    stageEfficiencyCurve: {
      stages: stageArr,
      efficiency: efficiencyArr,
      targetLine: 85,
    },
    seriesPrediction: {
      stages: stageArr,
      raffinateRate: raffinateArr,
      extractionRate: extractionArr,
    },
    separationFactors: sepFactors,
    massTransferCoefficientMatrix: matrix,
    materialBalance: {
      feed: materialFeed,
      raffinate: materialRaff,
      extract: materialExt,
      deviationPercent: materialDev,
    },
    pdfReportUrl: '/reports/mock-sim-report.pdf',
    overallSeparationFactor: 3.2 + Math.random() * 2.5,
    avgStageEfficiency: efficiencyArr.reduce((a, b) => a + b, 0) / efficiencyArr.length,
  };
}

export const MOCK_SYSTEMS: ExtractionSystem[] = [
  {
    id: 'sys1',
    name: 'Nd/Pr 分离体系-A',
    feedConcentration: { Nd: 125, Pr: 45, La: 18, Ce: 22 },
    extractantRatio: { 'P507': 45, '磺化煤油': 50, 'TBP': 5 },
    phValue: 3.8,
    phaseRatio: 1.2,
    targetExtractionRate: 88,
    elementTypes: ['Nd', 'Pr', 'La', 'Ce'],
  },
  {
    id: 'sys2',
    name: 'La/Ce 分离体系-B',
    feedConcentration: { La: 95, Ce: 110, Pr: 8, Nd: 12 },
    extractantRatio: { 'P204': 40, '磺化煤油': 55, '改质剂': 5 },
    phValue: 2.5,
    phaseRatio: 1.0,
    targetExtractionRate: 90,
    elementTypes: ['La', 'Ce', 'Pr', 'Nd'],
  },
  {
    id: 'sys3',
    name: 'Dy/Tb 富集体系',
    feedConcentration: { Dy: 68, Tb: 22, Gd: 15, Ho: 8 },
    extractantRatio: { 'Cyanex 272': 35, 'P507': 20, '磺化煤油': 45 },
    phValue: 4.2,
    phaseRatio: 1.5,
    targetExtractionRate: 92,
    elementTypes: ['Dy', 'Tb', 'Gd', 'Ho'],
  },
];

export const MOCK_GEOMETRY: MixerSettlerGeometry = {
  mixerLength: 1200,
  mixerWidth: 1000,
  mixerHeight: 1800,
  settlerLength: 3500,
  settlerWidth: 1000,
  settlerHeight: 1800,
  stageCount: 8,
  impellerType: 'turbine',
  impellerDiameter: 450,
  impellerSpeed: 280,
};

const baseTask: Partial<SimulationTask> = {
  priority: 'medium',
  progress: 0,
  createdAt: now - 86400000,
  monitoringData: [],
  alerts: [],
  adjustmentLogs: [],
  approvals: [],
  createdBy: 'u1',
  systemId: 'sys1',
};

export const MOCK_TASKS: SimulationTask[] = [
  {
    id: 'task1',
    name: 'Nd/Pr分离-批次2026-0615-A',
    system: MOCK_SYSTEMS[0],
    geometry: { ...MOCK_GEOMETRY },
    status: 'mass_transfer',
    currentStage: 'mass_transfer',
    progress: 58,
    startedAt: now - 3600000 * 2.5,
    monitoringData: genMonitoringData(2),
    alerts: [
      {
        id: 'a1',
        taskId: 'task1',
        level: 'warning',
        type: 'extraction_rate_low',
        message: '第5级Nd萃取率为83.6%，低于目标下限88%',
        stage: 5,
        detectedAt: now - 1800000,
        status: 'pending',
        suggestion: '建议提升搅拌转速10~15%，或调整相比从1.2提升至1.35',
      },
    ],
    adjustmentLogs: [],
    approvals: [],
    ...(baseTask as SimulationTask),
  },
  {
    id: 'task2',
    name: 'LaCe分离-优化实验-03',
    system: MOCK_SYSTEMS[1],
    geometry: { ...MOCK_GEOMETRY, stageCount: 10, impellerType: 'paddle' },
    status: 'completed',
    currentStage: 'completed',
    progress: 100,
    startedAt: now - 86400000,
    completedAt: now - 7200000,
    monitoringData: genMonitoringData(8),
    alerts: [],
    adjustmentLogs: [
      {
        id: 'log1',
        taskId: 'task2',
        adjustedBy: 'u1',
        adjustedAt: now - 50400000,
        previousParams: { impellerSpeed: 260, phaseRatio: 0.9 },
        newParams: { impellerSpeed: 290, phaseRatio: 1.0 },
        reason: '第4级乳化指数过高(78)，降低转速同时提升相比',
        resimulate: true,
      },
    ],
    approvals: [
      {
        id: 'ap1',
        taskId: 'task2',
        level: 1,
        approverId: 'u2',
        approverName: '李思琪',
        approverRole: '工艺工程师',
        status: 'approved',
        submittedAt: now - 3600000 * 6,
        approvedAt: now - 3600000 * 5.5,
        massConservationValid: true,
        comments: '物质守恒偏差<0.8%，数据可靠，通过一级审批',
      },
    ],
    results: genSimulationResults(10),
    ...(baseTask as SimulationTask),
  },
  {
    id: 'task3',
    name: 'DyTb富集-Cyanex配比测试',
    system: MOCK_SYSTEMS[2],
    geometry: { ...MOCK_GEOMETRY, stageCount: 12, impellerType: 'helical', impellerSpeed: 220 },
    status: 'efficiency_evaluation',
    currentStage: 'efficiency_evaluation',
    progress: 85,
    startedAt: now - 3600000 * 5,
    monitoringData: genMonitoringData(5),
    alerts: [],
    adjustmentLogs: [],
    approvals: [],
    ...(baseTask as SimulationTask),
  },
  {
    id: 'task4',
    name: 'NdPr体系-高浓度验证',
    system: {
      ...MOCK_SYSTEMS[0],
      feedConcentration: { Nd: 165, Pr: 58, La: 22, Ce: 28 },
    },
    geometry: { ...MOCK_GEOMETRY },
    status: 'meshing',
    currentStage: 'meshing',
    progress: 18,
    startedAt: now - 1800000,
    monitoringData: genMonitoringData(0.5),
    alerts: [],
    adjustmentLogs: [],
    approvals: [],
    ...(baseTask as SimulationTask),
  },
  {
    id: 'task5',
    name: 'LaCe-参数回退测试',
    system: MOCK_SYSTEMS[1],
    geometry: { ...MOCK_GEOMETRY, impellerSpeed: 350 },
    status: 'exception_fallback',
    currentStage: 'exception_fallback',
    progress: 42,
    startedAt: now - 14400000,
    monitoringData: genMonitoringData(3),
    alerts: [
      {
        id: 'a2',
        taskId: 'task5',
        level: 'critical',
        type: 'severe_emulsification',
        message: '第3~6级连续出现严重乳化，乳化指数>85',
        stage: 4,
        detectedAt: now - 10800000,
        handledBy: 'u1',
        handledAt: now - 7200000,
        status: 'handled',
        suggestion: '已触发自动回退，建议将搅拌转速降至280rpm以下',
      },
    ],
    adjustmentLogs: [],
    approvals: [],
    ...(baseTask as SimulationTask),
  },
  {
    id: 'task6',
    name: 'NdPr-工业放大验证',
    system: MOCK_SYSTEMS[0],
    geometry: {
      mixerLength: 2400, mixerWidth: 2000, mixerHeight: 3600,
      settlerLength: 7000, settlerWidth: 2000, settlerHeight: 3600,
      stageCount: 16, impellerType: 'turbine', impellerDiameter: 900, impellerSpeed: 180,
    },
    status: 'pending_validation',
    currentStage: 'pending_validation',
    progress: 3,
    monitoringData: [],
    alerts: [],
    adjustmentLogs: [],
    approvals: [],
    priority: 'high',
    ...(baseTask as SimulationTask),
  },
];

export const MOCK_RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'rec1',
    systemBase: 'Nd/Pr 分离体系',
    recommendedExtractantRatio: { 'P507': 48, '磺化煤油': 47, 'TBP': 5 },
    recommendedImpellerType: 'turbine',
    confidence: 0.92,
    predictedSeparationFactor: 4.82,
    historicalCount: 186,
    comparisonWithBest: 6.8,
    recommendedPhaseRatio: 1.32,
    recommendedPhValue: 3.65,
    recommendedImpellerSpeed: 305,
  },
  {
    id: 'rec2',
    systemBase: 'La/Ce 分离体系',
    recommendedExtractantRatio: { 'P204': 42, '磺化煤油': 52, '改质剂': 6 },
    recommendedImpellerType: 'anchor',
    confidence: 0.87,
    predictedSeparationFactor: 3.45,
    historicalCount: 142,
    comparisonWithBest: 4.2,
    recommendedPhaseRatio: 1.05,
    recommendedPhValue: 2.6,
    recommendedImpellerSpeed: 260,
  },
  {
    id: 'rec3',
    systemBase: 'Dy/Tb 富集体系',
    recommendedExtractantRatio: { 'Cyanex 272': 38, 'P507': 18, '磺化煤油': 44 },
    recommendedImpellerType: 'helical',
    confidence: 0.78,
    predictedSeparationFactor: 6.12,
    historicalCount: 78,
    comparisonWithBest: 9.5,
    recommendedPhaseRatio: 1.58,
    recommendedPhValue: 4.35,
    recommendedImpellerSpeed: 210,
  },
];

export const MOCK_SYSTEM_EXCEPTIONS: SystemException[] = [
  {
    id: 'exc1',
    systemId: 'sys2',
    systemName: 'La/Ce 分离体系-B',
    consecutiveTaskIds: ['t-101', 't-105', 't-109'],
    separationDeviations: [16.8, 18.2, 19.5],
    averageDeviation: 18.17,
    suspendedAt: now - 172800000,
    suspended: true,
  },
];

const genDailyStats = (daysBack: number, baseRate = 78): DailyStatistics => {
  const d = new Date(now - daysBack * 86400000);
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const total = 6 + Math.floor(Math.random() * 5);
  const completed = Math.floor(total * (baseRate + Math.random() * 18) / 100);
  return {
    date,
    totalTasks: total,
    completedTasks: completed,
    completionRate: Math.round((completed / total) * 1000) / 10,
    avgStageEfficiency: Math.round((82 + Math.random() * 12) * 10) / 10,
    optimizationConvergenceCount: 3 + Math.floor(Math.random() * 8),
    alertCount: Math.floor(Math.random() * 6),
    approvalCount: 1 + Math.floor(Math.random() * 5),
    avgSimulationDuration: Math.round((4 + Math.random() * 3) * 10) / 10,
  };
};

export const MOCK_DAILY_STATS: DailyStatistics[] = [
  14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0,
].map(d => genDailyStats(d));

export const PERFORMANCE_RADAR_INDICATORS = {
  indicators: [
    { name: '分离系数', max: 10 },
    { name: '级效率', max: 100 },
    { name: '萃取率', max: 100 },
    { name: '收敛速度', max: 10 },
    { name: '参数匹配度', max: 100 },
    { name: '运行稳定性', max: 100 },
  ],
  currentValues: [4.2, 89.5, 91.2, 7.8, 86, 92],
  targetValues: [5.0, 92, 94, 8.5, 90, 95],
  lastMonthValues: [3.6, 85, 87, 6.5, 78, 85],
};
