"use client";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { SalesHistory } from '@/lib/api';

interface SalesChartProps {
  data: SalesHistory;
  chartType?: 'line' | 'bar';
}

export default function SalesChart({ data, chartType = 'line' }: SalesChartProps) {
  const chartData = data.data_points.map((point) => ({
    date: point.date,
    sales: point.sales_count,
    revenue: point.revenue,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 p-4 border border-slate-700 rounded-lg shadow-xl">
          <p className="font-semibold text-slate-100">{payload[0].payload.date}</p>
          <p className="text-cyan-400">
            Sales: <span className="font-bold">{payload[0].value} units</span>
          </p>
          <p className="text-emerald-400">
            Revenue: <span className="font-bold">${payload[1].value.toFixed(2)}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-lg border border-slate-700/50 rounded-xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="text-sm text-slate-400">
          Period: {data.date_range.start} to {data.date_range.end}
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-400">Total Sales</p>
          <p className="text-3xl font-bold text-cyan-400">{data.total_sales.toLocaleString()}</p>
          <p className="text-sm text-slate-400 mt-1">
            Revenue: ${data.total_revenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        {chartType === 'line' ? (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="date"
              stroke="#94a3b8"
              tick={{ fill: '#cbd5e1', fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis yAxisId="left" stroke="#22d3ee" tick={{ fill: '#22d3ee', fontSize: 12 }} />
            <YAxis yAxisId="right" orientation="right" stroke="#10b981" tick={{ fill: '#10b981', fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="sales"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ fill: '#3b82f6', r: 4 }}
              activeDot={{ r: 6 }}
              name="Sales (units)"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="revenue"
              stroke="#10b981"
              strokeWidth={2}
              dot={{ fill: '#10b981', r: 3 }}
              name="Revenue ($)"
            />
          </LineChart>
        ) : (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="date"
              stroke="#94a3b8"
              tick={{ fill: '#cbd5e1', fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis yAxisId="left" stroke="#22d3ee" tick={{ fill: '#22d3ee', fontSize: 12 }} />
            <YAxis yAxisId="right" orientation="right" stroke="#10b981" tick={{ fill: '#10b981', fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            <Bar yAxisId="left" dataKey="sales" fill="#3b82f6" name="Sales (units)" />
            <Bar yAxisId="right" dataKey="revenue" fill="#10b981" name="Revenue ($)" />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

