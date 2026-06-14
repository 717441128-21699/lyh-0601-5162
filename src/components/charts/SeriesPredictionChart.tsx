import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { TrendingDown, TrendingUp, GitBranch } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SeriesPredictionChartProps {
  stages: number[];
  raffinateRate: number[];
  extractionRate: number[];
  style?: React.CSSProperties;
  className?: string;
  targetRaffinate?: number;
  targetExtraction?: number;
}

export function SeriesPredictionChart({
  stages,
  raffinateRate,
  extractionRate,
  style,
  className,
  targetRaffinate = 5,
  targetExtraction = 95,
}: SeriesPredictionChartProps) {
  const { keyTurningPoints } = useMemo(() => {
    const points: Array<{ stage: number; type: 'raffinate' | 'extraction'; value: number; label: string }> = [];

    for (let i = 1; i < raffinateRate.length; i++) {
      const diff = raffinateRate[i - 1] - raffinateRate[i];
      if (diff < 1 && i > 0) {
        points.push({
          stage: stages[i],
          type: 'raffinate',
          value: raffinateRate[i],
          label: '萃余趋缓',
        });
        break;
      }
    }

    for (let i = 1; i < extractionRate.length; i++) {
      const diff = extractionRate[i] - extractionRate[i - 1];
      if (diff < 1 && extractionRate[i] >= targetExtraction * 0.9) {
        points.push({
          stage: stages[i],
          type: 'extraction',
          value: extractionRate[i],
          label: '达标点',
        });
        break;
      }
    }

    const lastRaff = raffinateRate[raffinateRate.length - 1];
    if (lastRaff <= targetRaffinate * 1.2) {
      points.push({
        stage: stages[stages.length - 1],
        type: 'raffinate',
        value: lastRaff,
        label: '最终萃余',
      });
    }

    return { keyTurningPoints: points.slice(0, 3) };
  }, [stages, raffinateRate, extractionRate, targetRaffinate, targetExtraction]);

  const markPoints = useMemo(() => {
    const mpRaffinate = keyTurningPoints
      .filter(p => p.type === 'raffinate')
      .map(p => ({
        name: p.label,
        coord: [p.stage, p.value],
        value: `${p.label}: ${p.value.toFixed(1)}%`,
        itemStyle: { color: '#FF3B5C' },
      }));

    const mpExtraction = keyTurningPoints
      .filter(p => p.type === 'extraction')
      .map(p => ({
        name: p.label,
        coord: [p.stage, p.value],
        value: `${p.label}: ${p.value.toFixed(1)}%`,
        itemStyle: { color: '#00E676' },
      }));

    return { mpRaffinate, mpExtraction };
  }, [keyTurningPoints]);

  const option: EChartsOption = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(6, 13, 25, 0.95)',
      borderColor: 'rgba(0, 212, 255, 0.3)',
      borderWidth: 1,
      textStyle: {
        color: '#E8EFF7',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
      },
      axisPointer: {
        type: 'cross',
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.4)',
          type: 'dashed',
        },
        crossStyle: {
          color: 'rgba(0, 212, 255, 0.4)',
        },
      },
      formatter: (params: any) => {
        const stage = params[0]?.axisValue ?? '-';
        let result = `<div style="font-weight:600;margin-bottom:10px;color:#00D4FF">
          第 <span style="font-family:'JetBrains Mono',monospace;color:#E8EFF7">${stage}</span> 级
        </div>`;
        params.forEach((item: any) => {
          const val = item.data != null && !isNaN(Number(item.data))
            ? Number(item.data).toFixed(2)
            : '-';
          const isRaff = item.seriesName === '萃余率';
          result += `<div style="display:flex;justify-content:space-between;gap:20px;margin:4px 0;align-items:center">
            <span style="display:inline-flex;align-items:center;gap:8px;min-width:80px">
              <span style="display:inline-block;width:14px;height:2px;background:${item.color}"></span>
              <span style="color:#C5D5EC;font-size:11px">${item.seriesName}</span>
            </span>
            <span style="font-family:'JetBrains Mono',monospace;color:${isRaff ? '#FF6B8A' : '#5DFFB0'};font-weight:600">${val}%</span>
          </div>`;
        });
        return result;
      },
    },
    legend: {
      data: ['萃余率', '萃取率', '萃余目标', '萃取目标'],
      top: 0,
      right: 0,
      textStyle: {
        color: '#C5D5EC',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 11,
      },
      itemWidth: 14,
      itemHeight: 8,
      itemGap: 16,
    },
    grid: {
      left: 56,
      right: 56,
      top: 44,
      bottom: 48,
    },
    xAxis: {
      type: 'category',
      data: stages,
      boundaryGap: false,
      axisLabel: {
        color: '#8FADD8',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 10,
        formatter: (val: string | number) => `S${val}`,
      },
      axisLine: {
        lineStyle: { color: 'rgba(46, 95, 168, 0.5)' },
      },
      axisTick: { show: false },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(46, 95, 168, 0.12)',
          type: 'dashed',
        },
      },
      name: '萃取级数',
      nameLocation: 'middle',
      nameGap: 28,
      nameTextStyle: {
        color: '#5A85C4',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
      },
    },
    yAxis: [
      {
        type: 'value',
        name: '萃余率 (%)',
        position: 'left',
        min: 0,
        max: 100,
        axisLabel: {
          color: '#FF6B8A',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 10,
          formatter: '{value}%',
        },
        axisLine: {
          show: true,
          lineStyle: { color: 'rgba(255, 59, 92, 0.3)' },
        },
        axisTick: { show: false },
        splitLine: {
          lineStyle: {
            color: 'rgba(46, 95, 168, 0.2)',
            type: 'dashed',
          },
        },
        nameTextStyle: {
          color: '#FF6B8A',
          fontFamily: "'Noto Sans SC', sans-serif",
          fontSize: 11,
          padding: [0, 0, 0, -10],
        },
      },
      {
        type: 'value',
        name: '萃取率 (%)',
        position: 'right',
        min: 0,
        max: 100,
        axisLabel: {
          color: '#5DFFB0',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 10,
          formatter: '{value}%',
        },
        axisLine: {
          show: true,
          lineStyle: { color: 'rgba(0, 230, 118, 0.3)' },
        },
        axisTick: { show: false },
        splitLine: { show: false },
        nameTextStyle: {
          color: '#5DFFB0',
          fontFamily: "'Noto Sans SC', sans-serif",
          fontSize: 11,
          padding: [0, -10, 0, 0],
        },
      },
    ],
    series: [
      {
        name: '萃余率',
        type: 'line',
        yAxisIndex: 0,
        smooth: true,
        symbol: 'circle',
        symbolSize: 7,
        showSymbol: true,
        lineStyle: {
          color: '#FF3B5C',
          width: 2.5,
          shadowColor: 'rgba(255, 59, 92, 0.5)',
          shadowBlur: 10,
        },
        itemStyle: {
          color: '#FF3B5C',
          borderColor: '#fff',
          borderWidth: 1.5,
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 59, 92, 0.35)' },
              { offset: 1, color: 'rgba(255, 59, 92, 0.02)' },
            ],
          },
        },
        emphasis: {
          focus: 'series',
          lineStyle: { width: 4, shadowBlur: 16 },
        },
        data: raffinateRate,
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: {
            color: '#FF3B5C',
            type: 'dashed',
            width: 1.5,
            opacity: 0.6,
          },
          label: {
            formatter: `目标: ${targetRaffinate}%`,
            color: '#FF6B8A',
            fontSize: 10,
          },
          data: [{ yAxis: targetRaffinate, name: '萃余目标' }],
        },
        markPoint: {
          symbol: 'pin',
          symbolSize: 42,
          label: {
            show: true,
            color: '#fff',
            fontSize: 9,
            fontWeight: 600,
            formatter: (p: any) => p.data?.value?.split(': ')[1] || '',
          },
          data: markPoints.mpRaffinate,
          z: 5,
        },
        z: 3,
      },
      {
        name: '萃取率',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        symbol: 'diamond',
        symbolSize: 7,
        showSymbol: true,
        lineStyle: {
          color: '#00E676',
          width: 2.5,
          shadowColor: 'rgba(0, 230, 118, 0.5)',
          shadowBlur: 10,
        },
        itemStyle: {
          color: '#00E676',
          borderColor: '#fff',
          borderWidth: 1.5,
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0, 230, 118, 0.3)' },
              { offset: 1, color: 'rgba(0, 230, 118, 0.02)' },
            ],
          },
        },
        emphasis: {
          focus: 'series',
          lineStyle: { width: 4, shadowBlur: 16 },
        },
        data: extractionRate,
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: {
            color: '#00E676',
            type: 'dashed',
            width: 1.5,
            opacity: 0.6,
          },
          label: {
            formatter: `目标: ${targetExtraction}%`,
            color: '#5DFFB0',
            fontSize: 10,
          },
          data: [{ yAxis: targetExtraction, name: '萃取目标' }],
        },
        markPoint: {
          symbol: 'pin',
          symbolSize: 42,
          label: {
            show: true,
            color: '#fff',
            fontSize: 9,
            fontWeight: 600,
            formatter: (p: any) => p.data?.value?.split(': ')[1] || '',
          },
          data: markPoints.mpExtraction,
          z: 5,
        },
        z: 2,
      },
    ],
  }), [stages, raffinateRate, extractionRate, targetRaffinate, targetExtraction, markPoints]);

  return (
    <div className={cn('flex flex-col h-full w-full', className)} style={style}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-tech-cyan-400" />
          <h4 className="section-title mb-0">串级萃余率 / 萃取率预测曲线</h4>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-alert-red">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>萃余率下降</span>
          </div>
          <div className="flex items-center gap-1.5 text-success-green">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>萃取率上升</span>
          </div>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        <ReactECharts
          option={option}
          style={{ height: '100%', width: '100%' }}
          notMerge
          lazyUpdate
          opts={{ renderer: 'canvas' }}
        />
      </div>
    </div>
  );
}
