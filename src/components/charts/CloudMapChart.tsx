import { useState, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { Layers } from 'lucide-react';
import { cn } from '@/lib/utils';

export type SliceView = 'XY' | 'XZ' | 'YZ';

export interface CloudMapChartProps {
  data2D: number[][];
  style?: React.CSSProperties;
  className?: string;
  xRange?: [number, number];
  yRange?: [number, number];
}

const VIRIDIS_COLORS = [
  [0.0, '#440154'],
  [0.1, '#482878'],
  [0.2, '#3e4a89'],
  [0.3, '#31688e'],
  [0.4, '#26838f'],
  [0.5, '#1f9e89'],
  [0.6, '#35b779'],
  [0.7, '#6ece58'],
  [0.8, '#b5de2b'],
  [0.9, '#fde725'],
  [1.0, '#ff0000'],
];

const SLICE_LABELS: Record<SliceView, { x: string; y: string; title: string }> = {
  XY: { x: 'X (mm)', y: 'Y (mm)', title: 'XY 横截面' },
  XZ: { x: 'X (mm)', y: 'Z (mm)', title: 'XZ 纵截面' },
  YZ: { x: 'Y (mm)', y: 'Z (mm)', title: 'YZ 纵截面' },
};

export function CloudMapChart({
  data2D,
  style,
  className,
  xRange = [0, 500],
  yRange = [0, 400],
}: CloudMapChartProps) {
  const [sliceView, setSliceView] = useState<SliceView>('XY');

  const { heatData, xLabels, yLabels } = useMemo(() => {
    const rows = data2D.length;
    const cols = data2D[0]?.length ?? 0;

    let displayData = data2D;
    if (sliceView === 'XZ') {
      displayData = data2D.map(row => [...row].reverse());
    } else if (sliceView === 'YZ') {
      displayData = Array.from({ length: cols }, (_, c) =>
        Array.from({ length: rows }, (_, r) => data2D[r][c])
      );
    }

    const dRows = displayData.length;
    const dCols = displayData[0]?.length ?? 0;

    const heat: [number, number, number][] = [];
    for (let y = 0; y < dRows; y++) {
      for (let x = 0; x < dCols; x++) {
        heat.push([x, y, Math.round((displayData[y][x] ?? 0) * 10000) / 100]);
      }
    }

    const xStep = (xRange[1] - xRange[0]) / Math.max(dCols - 1, 1);
    const yStep = (yRange[1] - yRange[0]) / Math.max(dRows - 1, 1);

    const xLabs = Array.from({ length: dCols }, (_, i) =>
      Math.round((xRange[0] + i * xStep) * 10) / 10
    );
    const yLabs = Array.from({ length: dRows }, (_, i) =>
      Math.round((yRange[0] + i * yStep) * 10) / 10
    );

    return { heatData: heat, xLabels: xLabs, yLabels: yLabs };
  }, [data2D, sliceView, xRange, yRange]);

  const labels = SLICE_LABELS[sliceView];

  const option: EChartsOption = useMemo(() => ({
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
        const xIdx = params.data?.[0] ?? 0;
        const yIdx = params.data?.[1] ?? 0;
        const val = params.data?.[2] ?? 0;
        const xVal = xLabels[xIdx] ?? 0;
        const yVal = yLabels[yIdx] ?? 0;
        return `
          <div style="font-weight:600;margin-bottom:8px;color:#00D4FF">${labels.title}</div>
          <div style="display:flex;justify-content:space-between;gap:16px;margin:3px 0">
            <span style="color:#C5D5EC">${labels.x.split(' ')[0]}坐标</span>
            <span style="font-family:'JetBrains Mono',monospace;color:#E8EFF7">${xVal} mm</span>
          </div>
          <div style="display:flex;justify-content:space-between;gap:16px;margin:3px 0">
            <span style="color:#C5D5EC">${labels.y.split(' ')[0]}坐标</span>
            <span style="font-family:'JetBrains Mono',monospace;color:#E8EFF7">${yVal} mm</span>
          </div>
          <div style="display:flex;justify-content:space-between;gap:16px;margin:3px 0;margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.08)">
            <span style="color:#C5D5EC">有机相体积分数</span>
            <span style="font-family:'JetBrains Mono',monospace;color:#FFD166;font-weight:600">${val}%</span>
          </div>
        `;
      },
    },
    grid: {
      left: 56,
      right: 24,
      top: 16,
      bottom: 56,
    },
    xAxis: {
      type: 'category',
      data: xLabels,
      axisLabel: {
        color: '#8FADD8',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 10,
        interval: 'auto',
        formatter: (val: string | number) => Number(val).toFixed(0),
      },
      axisLine: {
        lineStyle: { color: 'rgba(46, 95, 168, 0.5)' },
      },
      axisTick: { show: false },
      splitArea: { show: false },
      name: labels.x,
      nameLocation: 'middle',
      nameGap: 28,
      nameTextStyle: {
        color: '#5A85C4',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
      },
    },
    yAxis: {
      type: 'category',
      data: yLabels,
      axisLabel: {
        color: '#8FADD8',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 10,
        interval: 'auto',
        formatter: (val: string | number) => Number(val).toFixed(0),
      },
      axisLine: {
        lineStyle: { color: 'rgba(46, 95, 168, 0.5)' },
      },
      axisTick: { show: false },
      splitArea: { show: false },
      name: labels.y,
      nameLocation: 'middle',
      nameGap: 44,
      nameRotate: 90,
      nameTextStyle: {
        color: '#5A85C4',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 12,
      },
    },
    visualMap: {
      min: 0,
      max: 100,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      itemWidth: 18,
      itemHeight: 180,
      text: ['高', '低'],
      textStyle: {
        color: '#8FADD8',
        fontSize: 10,
        fontFamily: "'Noto Sans SC', sans-serif",
      },
      inRange: {
        color: VIRIDIS_COLORS.map(c => c[1] as string),
      },
      formatter: (val: number) => `${val.toFixed(0)}%`,
    },
    series: [
      {
        name: '体积分数',
        type: 'heatmap',
        data: heatData,
        label: { show: false },
        emphasis: {
          itemStyle: {
            borderColor: '#fff',
            borderWidth: 1,
            shadowBlur: 10,
            shadowColor: 'rgba(0, 212, 255, 0.5)',
          },
        },
        itemStyle: {
          borderWidth: 0,
        },
        progressive: 1000,
        animation: false,
      },
    ],
  }), [heatData, xLabels, yLabels, labels]);

  return (
    <div className={cn('flex flex-col h-full w-full', className)} style={style}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-tech-cyan-400" />
          <h4 className="section-title mb-0">两相体积分数云图</h4>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-deep-space-900/60 border border-white/10">
          {(['XY', 'XZ', 'YZ'] as SliceView[]).map(view => (
            <button
              key={view}
              onClick={() => setSliceView(view)}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-md transition-all duration-200',
                sliceView === view
                  ? 'bg-tech-cyan/20 text-tech-cyan-300 shadow-[0_0_0_1px_rgba(0,212,255,0.3)]'
                  : 'text-deep-space-200 hover:text-deep-space-50 hover:bg-white/5'
              )}
            >
              {view}
            </button>
          ))}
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
