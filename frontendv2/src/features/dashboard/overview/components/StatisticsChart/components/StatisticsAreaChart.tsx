"use client";

import { SimpleAreaChart, ChartTooltip } from "@/components/charts";
import {
  statisticsData,
  statisticsChartConfig,
  type StatisticsDataPoint,
} from "../config/statistics.config";

interface StatisticsAreaChartProps {
  data?: StatisticsDataPoint[];
  textColor: string;
  yMax?: number;
}

export function StatisticsAreaChart({
  data = statisticsData,
  textColor,
  yMax,
}: StatisticsAreaChartProps) {
  const { gradient, stroke, yAxis, dot, activeDot } = statisticsChartConfig;

  const domain: [number, number] = yMax ? [0, yMax] : yAxis.domain;
  const step = yMax ? Math.ceil(yMax / 4) : undefined;
  const ticks = step
    ? [0, step, step * 2, step * 3, yMax as number]
    : yAxis.ticks;

  const fmt = (v: number) =>
    v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v.toFixed(2);

  return (
    <SimpleAreaChart
      data={data}
      xAxisKey="date"
      dataKey="value"
      strokeColor={stroke.color}
      strokeWidth={stroke.width}
      textColor={textColor}
      minHeight={150}
      yAxisFormatter={fmt}
      yAxisDomain={domain}
      yAxisTicks={ticks}
      gradient={{
        id: "statisticsGradient",
        start: gradient.start,
        middle: gradient.middle,
        end: gradient.end,
      }}
      showDots={true}
      dotConfig={dot}
      activeDotConfig={activeDot}
      margin={{ top: 10, right: 2, left: -10, bottom: 10 }}
      renderTooltip={({ active, payload }) => {
        if (active && payload && payload.length) {
          const val = Number(payload[0].value ?? 0);
          return (
            <ChartTooltip
              active={active}
              rows={[{ value: val >= 1000 ? `${val.toLocaleString()}` : val.toFixed(4) }]}
            />
          );
        }
        return null;
      }}
      className="sm:min-h-[200px]"
    />
  );
}
