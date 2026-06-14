import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

const ELEMENT_COLORS: Record<string, string> = {
  La: '#00D4FF',
  Ce: '#9D4EDD',
  Pr: '#FF8A00',
  Nd: '#00E676',
  Sm: '#FF3B5C',
  Eu: '#F72585',
  Gd: '#4CC9F0',
  Tb: '#7209B7',
  Dy: '#FFD166',
  Ho: '#06D6A0',
  Er: '#EF476F',
  Tm: '#118AB2',
  Yb: '#8338EC',
  Lu: '#FB5607',
  Y: '#3A86FF',
  Sc: '#8AC926',
};

const FALLBACK_COLORS = [
  '#00D4FF', '#9D4EDD', '#FF8A00', '#00E676', '#FF3B5C',
  '#F72585', '#4CC9F0', '#7209B7', '#FFD166', '#06D6A0',
  '#EF476F', '#118AB2', '#8338EC', '#FB5607', '#3A86FF',
  '#8AC926', '#CA6702', '#BB3E03', '#AE2012', '#9B2226',
];

export interface ConcentrationDistributionProps {
  elements: string[];
  axialPoints: number[];
  concentrations: Record<string, number[]>;
  style?: React.CSSProperties;
  className?: string;
}

export function ConcentrationDistribution({
  elements,
  axialPoints,
  concentrations,
  style,
  className,
}: ConcentrationDistributionProps) {
  const getElementColor = (element: string, index: number): string => {
    return ELEMENT_COLORS[element] || FALLBACK_COLORS[index % FALLBACK_COLORS.length];
  };

  const series = elements.map((element, idx) => {
    const color = getElementColor(element, idx);
    return {
      name: element,
      type: 'line' as const,
      smooth: true,
      showSymbol: false,
      symbol: 'circle',
      symbolSize: 5,
      lineStyle: {
        color,
        width: 2,
        shadowColor: `${color}55`,
        shadowBlur: 4,
      },
      itemStyle: {
        color,
        borderColor: '#fff',
        borderWidth: 1,
      },
      emphasis: {
        focus: 'series' as const,
        lineStyle: {
          width: 3.5,
          shadowBlur: 12,
        },
      },
      data: concentrations[element] || [],
      z: idx + 1,
    };
  });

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
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.4)',
          type: 'dashed',
        },
        crossStyle: {
          color: 'rgba(0, 212, 255, 0.4)',
        },
      },
      formatter: (params: any) => {
        const axisIndex = params[0]?.dataIndex ?? 0;
        const axialVal = axialPoints[axisIndex] ?? 0;
        let result = `<div style="font-weight:600;margin-bottom:10px;color:#00D4FF">
          轴向位置: <span style="font-family:'JetBrains Mono',monospace;color:#E8EFF7">${axialVal.toFixed(2)}</span>
        </div>`;
        const sortedParams = [...params].sort((a: any, b: any) => (b.data ?? 0) - (a.data ?? 0));
        sortedParams.forEach((item: any) => {
          const val = item.data;
          if (val == null || isNaN(val as number)) return;
          result += `<div style="display:flex;justify-content:space-between;gap:20px;margin:3px 0;align-items:center">
            <span style="display:inline-flex;align-items:center;gap:8px">
              <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${item.color};box-shadow:0 0 6px ${item.color}88"></span>
              <span style="color:#C5D5EC;font-weight:500">${item.seriesName}</span>
            </span>
            <span style="font-family:'JetBrains Mono',monospace;color:#E8EFF7">${(val as number).toExponential(3)}</span>
          </div>`;
        });
        return result;
      },
    },
    legend: {
      type: 'scroll',
      data: elements,
      top: 0,
      left: 8,
      right: 8,
      textStyle: {
        color: '#C5D5EC',
        fontFamily: "'Noto Sans SC', sans-serif",
        fontSize: 11,
      },
      itemWidth: 14,
      itemHeight: 8,
      itemGap: 14,
      pageTextStyle: {
        color: '#8FADD8',
      },
      pageIconColor: '#5A85C4',
      pageIconInactiveColor: '#2E5FA8',
      selectedMode: true,
    },
    grid: {
      left: 60,
      right: 30,
      top: 48,
      bottom: 48,
      containLabel: false,
    },
    xAxis: {
      type: 'category',
      data: axialPoints.map((p) => p),
      boundaryGap: false,
      axisLabel: {
        color: '#8FADD8',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 10,
        formatter: (val: string | number) => Number(val).toFixed(1),
        interval: 'auto',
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
      name: '轴向位置 (m)',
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
      axisLabel: {
        color: '#8FADD8',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 10,
        formatter: (val: number) => {
          if (val === 0) return '0';
          if (Math.abs(val) >= 1e3 || Math.abs(val) < 1e-3) {
            return val.toExponential(1);
          }
          return val.toFixed(3);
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
      name: '浓度 (mol/L)',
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
    series,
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
