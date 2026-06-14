import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import type { MonitoringDataPoint } from '@/types';

export type MetricType = 'interfacialTension' | 'emulsification' | 'partition';

export interface MonitoringTrendChartProps {
  data: MonitoringDataPoint[];
  metricType: MetricType;
  style?: React.CSSProperties;
  className?: string;
}

const METRIC_CONFIG: Record<
  MetricType,
  {
    name: string;
    unit: string;
    color: string;
    thresholdLow?: number;
    thresholdHigh?: number;
    min?: number;
    max?: number;
  }
> = {
  interfacialTension: {
    name: '界面张力',
    unit: 'mN/m',
    color: '#00D4FF',
    thresholdLow: 1.0,
    thresholdHigh: 25.0,
    min: 0,
    max: 30,
  },
  emulsification: {
    name: '乳化指数',
    unit: '%',
    color: '#FF8A00',
    thresholdLow: 0,
    thresholdHigh: 60.0,
    min: 0,
    max: 100,
  },
  partition: {
    name: '分配系数',
    unit: 'K',
    color: '#9D4EDD',
    thresholdLow: 0.1,
    thresholdHigh: 10.0,
  },
};

const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  const s = date.getSeconds().toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
};

const formatDateLabel = (timestamp: number): string => {
  const date = new Date(timestamp);
  const MM = (date.getMonth() + 1).toString().padStart(2, '0');
  const dd = date.getDate().toString().padStart(2, '0');
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  return `${MM}-${dd} ${h}:${m}`;
};

const extractMetricValue = (
  point: MonitoringDataPoint,
  metricType: MetricType
): number | null => {
  switch (metricType) {
    case 'interfacialTension':
      return point.interfacialTension;
    case 'emulsification':
      return point.emulsificationIndex;
    case 'partition': {
      const coeffs = point.partitionCoefficients || {};
      const values = Object.values(coeffs);
      if (values.length === 0) return null;
      return values.reduce((a, b) => a + b, 0) / values.length;
    }
    default:
      return null;
  }
};

export function MonitoringTrendChart({
  data,
  metricType,
  style,
  className,
}: MonitoringTrendChartProps) {
  const config = METRIC_CONFIG[metricType];
  const timestamps = data.map((d) => d.timestamp);
  const values = data.map((d) => extractMetricValue(d, metricType));

  const validValues = values.filter((v): v is number => v != null && !isNaN(v));
  const dataMin = validValues.length > 0 ? Math.min(...validValues) : 0;
  const dataMax = validValues.length > 0 ? Math.max(...validValues) : 100;

  let yMin = config.min;
  let yMax = config.max;
  if (yMin == null) {
    yMin = Math.floor(dataMin * 0.8 * 100) / 100;
  }
  if (yMax == null) {
    yMax = Math.ceil(dataMax * 1.2 * 100) / 100;
  }

  const seriesData = timestamps.map((ts, idx) => [ts, values[idx]]);

  const option: EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(6, 13, 25, 0.95)',
      borderColor: `rgba(${config.color.startsWith('#') ? config.color.slice(1).match(/.{2}/g)?.map((c) => parseInt(c, 16)).join(', ') : '0, 212, 255'}, 0.3)`,
      borderWidth: 1,
      textStyle: {
        color: '#E8EFF7',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
      },
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: `${config.color}22`,
          borderColor: config.color,
          borderWidth: 1,
          color: '#E8EFF7',
          fontFamily: "'JetBrains Mono', monospace",
        },
        lineStyle: {
          color: `${config.color}66`,
          type: 'dashed',
        },
      },
      formatter: (params: any) => {
        const p = params[0];
        if (!p) return '';
        const [ts, val] = p.data;
        const isBelowLow =
          config.thresholdLow != null && val != null && val < config.thresholdLow;
        const isAboveHigh =
          config.thresholdHigh != null && val != null && val > config.thresholdHigh;
        const isAbnormal = isBelowLow || isAboveHigh;

        let result = `<div style="font-weight:600;margin-bottom:8px;color:${config.color}">
          ${formatDateLabel(ts)}
        </div>`;
        result += `<div style="display:flex;justify-content:space-between;gap:20px;margin:4px 0;align-items:center">
          <span style="display:inline-flex;align-items:center;gap:8px">
            <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${config.color};box-shadow:0 0 8px ${config.color}88"></span>
            <span style="color:#C5D5EC">${config.name}</span>
          </span>
          <span style="font-family:'JetBrains Mono',monospace;color:${isAbnormal ? '#FF3B5C' : '#E8EFF7'};font-weight:600">
            ${val != null ? Number(val).toFixed(3) : '-'} ${config.unit}
          </span>
        </div>`;
        if (isAbnormal) {
          result += `<div style="color:#FF3B5C;font-size:11px;margin-top:6px;padding:4px 8px;background:rgba(255,59,92,0.1);border-radius:4px">
            ⚠ ${isBelowLow ? '低于下限阈值' : '超过上限阈值'}
          </div>`;
        }
        return result;
      },
    },
    grid: {
      left: 56,
      right: 24,
      top: 32,
      bottom: 48,
      containLabel: false,
    },
    xAxis: {
      type: 'time',
      axisLabel: {
        color: '#8FADD8',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 10,
        formatter: (value: number) => formatTime(value),
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(46, 95, 168, 0.5)',
        },
      },
      axisTick: {
        show: false,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(46, 95, 168, 0.15)',
          type: 'dashed',
        },
      },
      name: '时间',
      nameLocation: 'middle',
      nameGap: 28,
      nameTextStyle: {
        color: '#5A85C4',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
      },
    },
    yAxis: {
      type: 'value',
      min: yMin,
      max: yMax,
      axisLabel: {
        color: '#8FADD8',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 10,
        formatter: (val: number) => {
          if (val === 0) return '0';
          if (Math.abs(val) >= 1e3 || Math.abs(val) < 1e-3) {
            return val.toExponential(1);
          }
          return Number(val).toFixed(1);
        },
      },
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(46, 95, 168, 0.25)',
          type: 'dashed',
        },
      },
      name: `${config.name} (${config.unit})`,
      nameLocation: 'middle',
      nameGap: 44,
      nameRotate: 90,
      nameTextStyle: {
        color: '#5A85C4',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
      },
    },
    dataZoom: [
      {
        type: 'inside',
        xAxisIndex: 0,
        start: 0,
        end: 100,
      },
    ],
    series: [
      {
        name: config.name,
        type: 'line',
        smooth: true,
        showSymbol: false,
        symbol: 'circle',
        symbolSize: 6,
        sampling: 'lttb',
        lineStyle: {
          color: config.color,
          width: 2,
          shadowColor: `${config.color}55`,
          shadowBlur: 8,
        },
        itemStyle: {
          color: config.color,
          borderColor: '#fff',
          borderWidth: 1,
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: `${config.color}55` },
              { offset: 0.4, color: `${config.color}22` },
              { offset: 1, color: `${config.color}03` },
            ],
          },
        },
        markLine: {
          silent: true,
          symbol: ['none', 'none'],
          data: [
            ...(config.thresholdHigh != null
              ? ([
                  {
                    yAxis: config.thresholdHigh,
                    lineStyle: {
                      color: '#FF3B5C',
                      width: 1.5,
                      type: 'dashed' as const,
                    },
                    label: {
                      show: true,
                      position: 'insideEndTop' as const,
                      formatter: `上限 ${config.thresholdHigh}`,
                      color: '#FF3B5C',
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 10,
                      backgroundColor: 'rgba(255, 59, 92, 0.1)',
                      padding: [2, 6],
                      borderRadius: 3,
                    },
                  },
                ] as any)
              : []),
            ...(config.thresholdLow != null
              ? ([
                  {
                    yAxis: config.thresholdLow,
                    lineStyle: {
                      color: '#FF8A00',
                      width: 1.5,
                      type: 'dashed' as const,
                    },
                    label: {
                      show: true,
                      position: 'insideEndBottom' as const,
                      formatter: `下限 ${config.thresholdLow}`,
                      color: '#FF8A00',
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 10,
                      backgroundColor: 'rgba(255, 138, 0, 0.1)',
                      padding: [2, 6],
                      borderRadius: 3,
                    },
                  },
                ] as any)
              : []),
          ] as any,
        },
        markArea: {
          silent: true,
          itemStyle: {
            opacity: 0.08,
          },
          data: [
            ...(config.thresholdHigh != null
              ? [
                  [
                    {
                      yAxis: config.thresholdHigh,
                      itemStyle: {
                        color: '#FF3B5C',
                      },
                    },
                    {
                      yAxis: yMax,
                    },
                  ],
                ]
              : []),
            ...(config.thresholdLow != null
              ? [
                  [
                    {
                      yAxis: yMin,
                      itemStyle: {
                        color: '#FF8A00',
                      },
                    },
                    {
                      yAxis: config.thresholdLow,
                    },
                  ],
                ]
              : []),
          ],
        },
        data: seriesData,
        z: 2,
      },
    ] as any,
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: '100%', width: '100%', ...style }}
      className={className}
      notMerge
      lazyUpdate
      opts={{ renderer: 'canvas' }}
    />
  );
}
