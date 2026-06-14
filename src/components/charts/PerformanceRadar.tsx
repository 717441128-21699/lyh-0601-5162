import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

export interface RadarIndicator {
  name: string;
  max: number;
}

export interface PerformanceRadarProps {
  indicators: RadarIndicator[];
  currentValues: number[];
  targetValues: number[];
  lastMonthValues: number[];
  style?: React.CSSProperties;
  className?: string;
}

export function PerformanceRadar({
  indicators,
  currentValues,
  targetValues,
  lastMonthValues,
  style,
  className,
}: PerformanceRadarProps) {
  const option: EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(6, 13, 25, 0.95)',
      borderColor: 'rgba(0, 212, 255, 0.3)',
      borderWidth: 1,
      textStyle: {
        color: '#E8EFF7',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
      },
      formatter: (params: any) => {
        const name = params.name;
        const data = params.value as number[];
        let result = `<div style="font-weight:600;margin-bottom:8px;color:#00D4FF">${name}</div>`;
        indicators.forEach((ind, idx) => {
          result += `<div style="display:flex;justify-content:space-between;gap:16px;margin:4px 0">
            <span style="color:#C5D5EC">${ind.name}</span>
            <span style="font-family:'JetBrains Mono',monospace;color:#E8EFF7">${data[idx]?.toFixed?.(2) ?? data[idx]} / ${ind.max}</span>
          </div>`;
        });
        return result;
      },
    },
    legend: {
      data: ['当前值', '目标值', '上月值'],
      bottom: 0,
      textStyle: {
        color: '#C5D5EC',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
      },
      itemWidth: 16,
      itemHeight: 10,
      itemGap: 24,
    },
    radar: {
      shape: 'polygon',
      center: ['50%', '48%'],
      radius: '62%',
      splitNumber: 5,
      indicator: indicators.map((ind) => ({
        name: ind.name,
        max: ind.max,
      })),
      axisName: {
        color: '#C5D5EC',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
        fontWeight: 500,
      },
      splitArea: {
        areaStyle: {
          color: [
            'rgba(0, 212, 255, 0.01)',
            'rgba(0, 212, 255, 0.02)',
            'rgba(0, 212, 255, 0.04)',
            'rgba(0, 212, 255, 0.06)',
            'rgba(0, 212, 255, 0.08)',
          ],
        },
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(46, 95, 168, 0.4)',
          type: 'solid',
        },
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(46, 95, 168, 0.5)',
        },
      },
    },
    series: [
      {
        name: '上月值',
        type: 'radar',
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: {
          color: '#9D4EDD',
          width: 2,
        },
        itemStyle: {
          color: '#9D4EDD',
          borderColor: '#fff',
          borderWidth: 1,
        },
        areaStyle: {
          color: 'rgba(157, 78, 221, 0.12)',
        },
        data: [lastMonthValues],
      },
      {
        name: '目标值',
        type: 'radar',
        symbol: 'diamond',
        symbolSize: 7,
        lineStyle: {
          color: '#FF8A00',
          width: 2,
          type: 'dashed',
        },
        itemStyle: {
          color: '#FF8A00',
          borderColor: '#fff',
          borderWidth: 1,
        },
        data: [targetValues],
      },
      {
        name: '当前值',
        type: 'radar',
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: {
          color: '#00D4FF',
          width: 2.5,
          shadowColor: 'rgba(0, 212, 255, 0.5)',
          shadowBlur: 10,
        },
        itemStyle: {
          color: '#00D4FF',
          borderColor: '#fff',
          borderWidth: 1,
          shadowColor: 'rgba(0, 212, 255, 0.8)',
          shadowBlur: 8,
        },
        areaStyle: {
          color: {
            type: 'radial',
            x: 0.5,
            y: 0.5,
            r: 0.5,
            colorStops: [
              { offset: 0, color: 'rgba(0, 212, 255, 0.05)' },
              { offset: 0.5, color: 'rgba(0, 212, 255, 0.2)' },
              { offset: 1, color: 'rgba(0, 212, 255, 0.45)' },
            ],
          },
        },
        data: [currentValues],
        z: 3,
      },
    ],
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
