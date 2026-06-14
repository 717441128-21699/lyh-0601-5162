import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

export interface StageEfficiencyChartProps {
  stages: (string | number)[];
  efficiency: number[];
  targetLine: number;
  style?: React.CSSProperties;
  className?: string;
}

export function StageEfficiencyChart({
  stages,
  efficiency,
  targetLine,
  style,
  className,
}: StageEfficiencyChartProps) {
  const barData = efficiency.map((val) => ({
    value: val,
    itemStyle: (val < targetLine
      ? {
          color: {
            type: 'linear' as const,
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 59, 92, 0.95)' },
              { offset: 1, color: 'rgba(214, 0, 43, 0.7)' },
            ],
          },
          shadowColor: 'rgba(255, 59, 92, 0.5)',
          shadowBlur: 8,
        }
      : {
          color: {
            type: 'linear' as const,
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0, 212, 255, 0.95)' },
              { offset: 0.5, color: 'rgba(0, 168, 204, 0.85)' },
              { offset: 1, color: 'rgba(26, 63, 122, 0.7)' },
            ],
          },
          shadowColor: 'rgba(0, 212, 255, 0.35)',
          shadowBlur: 6,
        }) as any,
  }));

  const avgEfficiency =
    efficiency.length > 0
      ? efficiency.reduce((a, b) => a + b, 0) / efficiency.length
      : 0;

  const option: EChartsOption = {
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
        type: 'shadow',
        shadowStyle: {
          color: 'rgba(0, 212, 255, 0.08)',
        },
      },
      formatter: (params: any) => {
        const stageLabel = params[0]?.axisValue ?? '';
        let result = `<div style="font-weight:600;margin-bottom:8px;color:#00D4FF">第 ${stageLabel} 级</div>`;
        params.forEach((item: any) => {
          if (item.seriesType === 'bar') {
            const val = item.data.value ?? item.data;
            const belowTarget = val < targetLine;
            result += `<div style="display:flex;justify-content:space-between;gap:16px;margin:4px 0;align-items:center">
              <span style="display:inline-flex;align-items:center;gap:6px">
                <span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${item.color}"></span>
                <span style="color:#C5D5EC">${item.seriesName}</span>
              </span>
              <span style="font-family:'JetBrains Mono',monospace;color:${belowTarget ? '#FF3B5C' : '#00D4FF'};font-weight:600">${val.toFixed(2)}%</span>
            </div>`;
            if (belowTarget) {
              result += `<div style="color:#FF8A00;font-size:11px;margin-top:4px">⚠ 低于目标值 ${(targetLine - val).toFixed(2)}%</div>`;
            }
          } else {
            result += `<div style="display:flex;justify-content:space-between;gap:16px;margin:4px 0;align-items:center">
              <span style="display:inline-flex;align-items:center;gap:6px">
                <span style="display:inline-block;width:10px;height:2px;background:${item.color}"></span>
                <span style="color:#C5D5EC">${item.seriesName}</span>
              </span>
              <span style="font-family:'JetBrains Mono',monospace;color:#E8EFF7;font-weight:500">${item.data?.toFixed?.(2) ?? item.data}%</span>
            </div>`;
          }
        });
        return result;
      },
    },
    legend: {
      data: ['级效率', '目标线', '平均值'],
      top: 0,
      right: 8,
      textStyle: {
        color: '#C5D5EC',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
      },
      itemWidth: 16,
      itemHeight: 10,
      itemGap: 20,
    },
    grid: {
      left: 50,
      right: 30,
      top: 48,
      bottom: 40,
      containLabel: false,
    },
    xAxis: {
      type: 'category',
      data: stages,
      axisLabel: {
        color: '#8FADD8',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 11,
        formatter: (val: string | number) => `${val}`,
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(46, 95, 168, 0.5)',
        },
      },
      axisTick: {
        show: false,
      },
      name: '萃取级',
      nameLocation: 'middle',
      nameGap: 24,
      nameTextStyle: {
        color: '#5A85C4',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
      },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      axisLabel: {
        color: '#8FADD8',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 11,
        formatter: '{value}%',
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
      name: '效率 (%)',
      nameTextStyle: {
        color: '#5A85C4',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
        padding: [0, 0, 0, -20],
      },
    },
    series: [
      {
        name: '级效率',
        type: 'bar',
        barWidth: '48%',
        barGap: '0%',
        data: barData,
        z: 2,
      },
      {
        name: '目标线',
        type: 'line',
        smooth: false,
        symbol: 'none',
        lineStyle: {
          color: '#FF3B5C',
          width: 2,
          type: 'dashed',
          shadowColor: 'rgba(255, 59, 92, 0.5)',
          shadowBlur: 6,
        },
        markLine: {
          silent: false,
          symbol: ['none', 'none'],
          lineStyle: {
            color: '#FF3B5C',
            width: 2,
            type: 'dashed',
          },
          label: {
            show: true,
            position: 'end',
            formatter: `目标 ${targetLine}%`,
            color: '#FF3B5C',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
            backgroundColor: 'rgba(255, 59, 92, 0.12)',
            padding: [3, 8],
            borderRadius: 4,
          },
          data: [
            {
              yAxis: targetLine,
            },
          ],
        },
        data: [],
        z: 3,
      },
      {
        name: '平均值',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: {
          color: '#9D4EDD',
          width: 2,
          shadowColor: 'rgba(157, 78, 221, 0.5)',
          shadowBlur: 6,
        },
        itemStyle: {
          color: '#9D4EDD',
          borderColor: '#fff',
          borderWidth: 1,
        },
        markLine: {
          silent: true,
          symbol: ['none', 'none'],
          lineStyle: {
            color: '#9D4EDD',
            width: 1.5,
            type: 'dotted',
            opacity: 0.6,
          },
          data: [
            {
              type: 'average',
              name: 'Avg',
            },
          ],
        },
        data: efficiency.map(() => avgEfficiency),
        z: 4,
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
