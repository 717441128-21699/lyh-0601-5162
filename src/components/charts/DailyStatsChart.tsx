import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import type { DailyStatistics } from '@/types';

export interface DailyStatsChartProps {
  data: DailyStatistics[];
  style?: React.CSSProperties;
  className?: string;
}

const formatDate = (dateStr: string): string => {
  const parts = dateStr.split('-');
  if (parts.length >= 3) {
    return `${parts[1]}/${parts[2]}`;
  }
  return dateStr;
};

export function DailyStatsChart({
  data,
  style,
  className,
}: DailyStatsChartProps) {
  const dates = data.map((d) => d.date);
  const completionRates = data.map((d) => Number((d.completionRate * 100).toFixed(1)));
  const avgEfficiencies = data.map((d) => Number(d.avgStageEfficiency.toFixed(1)));
  const totalTasks = data.map((d) => d.totalTasks);
  const completedTasks = data.map((d) => d.completedTasks);
  const alertCounts = data.map((d) => d.alertCount);

  const maxTaskCount = Math.max(...totalTasks, 1);
  const y2Max = Math.ceil(maxTaskCount * 1.25 / 5) * 5;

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
        type: 'cross',
        crossStyle: {
          color: 'rgba(0, 212, 255, 0.4)',
        },
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.4)',
          type: 'dashed',
        },
      },
      formatter: (params: any) => {
        const dateStr = params[0]?.axisValue ?? '';
        let result = `<div style="font-weight:600;margin-bottom:10px;color:#00D4FF">${dateStr}</div>`;
        params.forEach((item: any) => {
          const unit =
            item.seriesName === '完成率' || item.seriesName === '平均级效率'
              ? '%'
              : item.seriesName === '平均模拟时长'
              ? ' min'
              : '';
          const displayVal =
            item.data != null && !isNaN(Number(item.data))
              ? Number(item.data).toFixed(1)
              : '-';
          result += `<div style="display:flex;justify-content:space-between;gap:20px;margin:4px 0;align-items:center">
            <span style="display:inline-flex;align-items:center;gap:8px;min-width:100px">
              <span style="display:inline-block;width:${
                item.seriesType === 'bar' ? '10px' : '14px'
              };height:${
            item.seriesType === 'bar' ? '10px' : '2px'
          };border-radius:${item.seriesType === 'bar' ? '2px' : '0'};background:${
            item.color
          }"></span>
              <span style="color:#C5D5EC;font-size:11px">${item.seriesName}</span>
            </span>
            <span style="font-family:'JetBrains Mono',monospace;color:#E8EFF7;font-weight:500">${displayVal}${unit}</span>
          </div>`;
        });
        return result;
      },
    },
    legend: {
      data: [
        '完成率',
        '平均级效率',
        '总任务数',
        '已完成任务',
        '预警数',
      ],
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
      left: 52,
      right: 58,
      top: 48,
      bottom: 44,
      containLabel: false,
    },
    xAxis: [
      {
        type: 'category',
        data: dates,
        axisLabel: {
          color: '#8FADD8',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 10,
          formatter: (val: string | number) => formatDate(String(val)),
          interval: dates.length > 10 ? Math.ceil(dates.length / 10) : 0,
          rotate: dates.length > 10 ? 30 : 0,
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
            color: 'rgba(46, 95, 168, 0.12)',
            type: 'dashed',
          },
        },
        name: '日期',
        nameLocation: 'middle',
        nameGap: 28,
        nameTextStyle: {
          color: '#5A85C4',
          fontFamily: "'Noto Sans SC', sans-serif",
          fontSize: 12,
        },
      },
    ],
    yAxis: [
      {
        type: 'value',
        name: '完成率 / 效率',
        position: 'left',
        min: 0,
        max: 100,
        axisLabel: {
          color: '#8FADD8',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 10,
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
        nameTextStyle: {
          color: '#5A85C4',
          fontFamily: "'Noto Sans SC', sans-serif",
          fontSize: 11,
          padding: [0, 0, 0, -10],
        },
      },
      {
        type: 'value',
        name: '数量',
        position: 'right',
        min: 0,
        max: y2Max,
        axisLabel: {
          color: '#8FADD8',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 10,
        },
        axisLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        splitLine: {
          show: false,
        },
        nameTextStyle: {
          color: '#5A85C4',
          fontFamily: "'Noto Sans SC', sans-serif",
          fontSize: 11,
          padding: [0, -10, 0, 0],
        },
      },
    ],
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
        name: '完成率',
        type: 'line',
        yAxisIndex: 0,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        showSymbol: data.length <= 14,
        lineStyle: {
          color: '#00D4FF',
          width: 2.5,
          shadowColor: 'rgba(0, 212, 255, 0.5)',
          shadowBlur: 8,
        },
        itemStyle: {
          color: '#00D4FF',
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
              { offset: 0, color: 'rgba(0, 212, 255, 0.35)' },
              { offset: 1, color: 'rgba(0, 212, 255, 0.02)' },
            ],
          },
        },
        emphasis: {
          focus: 'series',
        },
        data: completionRates,
        z: 5,
      },
      {
        name: '平均级效率',
        type: 'line',
        yAxisIndex: 0,
        smooth: true,
        symbol: 'diamond',
        symbolSize: 6,
        showSymbol: data.length <= 14,
        lineStyle: {
          color: '#9D4EDD',
          width: 2,
          type: 'dashed',
          shadowColor: 'rgba(157, 78, 221, 0.4)',
          shadowBlur: 6,
        },
        itemStyle: {
          color: '#9D4EDD',
          borderColor: '#fff',
          borderWidth: 1.5,
        },
        emphasis: {
          focus: 'series',
        },
        data: avgEfficiencies,
        z: 4,
      },
      {
        name: '总任务数',
        type: 'bar',
        yAxisIndex: 1,
        barGap: '10%',
        barWidth: '22%',
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(76, 201, 240, 0.9)' },
              { offset: 1, color: 'rgba(26, 63, 122, 0.65)' },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
        data: totalTasks,
        z: 3,
      },
      {
        name: '已完成任务',
        type: 'bar',
        yAxisIndex: 1,
        barWidth: '22%',
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0, 230, 118, 0.9)' },
              { offset: 1, color: 'rgba(6, 214, 160, 0.6)' },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
        data: completedTasks,
        z: 3,
      },
      {
        name: '预警数',
        type: 'bar',
        yAxisIndex: 1,
        barWidth: '22%',
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 138, 0, 0.92)' },
              { offset: 1, color: 'rgba(255, 59, 92, 0.7)' },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
        data: alertCounts,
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
