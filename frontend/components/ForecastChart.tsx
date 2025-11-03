"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from 'recharts';
import { TrendingUp, Sparkles } from 'lucide-react';
import { ForecastResponse } from '@/lib/api';

interface ForecastChartProps {
  forecast: ForecastResponse;
}

export default function ForecastChart({ forecast }: ForecastChartProps) {
  const chartData = forecast.forecast_points.map((point) => ({
    date: point.date,
    predicted: point.predicted_sales,
    lower: point.confidence_lower,
    upper: point.confidence_upper,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 p-4 border border-slate-700 rounded-lg shadow-xl">
          <p className="font-semibold text-slate-100 mb-2">{payload[0].payload.date}</p>
          <p className="text-emerald-400">
            Predicted: <span className="font-bold">{payload[0].payload.predicted} units</span>
          </p>
          <p className="text-slate-400 text-sm mt-1">
            Range: {payload[0].payload.lower} - {payload[0].payload.upper} units
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-lg border border-slate-700/50 rounded-xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <p className="text-slate-400 text-sm">
          Next 30 days prediction based on historical trends
        </p>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="date"
            stroke="#94a3b8"
            tick={{ fill: '#cbd5e1', fontSize: 11 }}
            angle={-45}
            textAnchor="end"
            height={70}
            interval={Math.floor(chartData.length / 6)}
          />
          <YAxis stroke="#94a3b8" tick={{ fill: '#cbd5e1', fontSize: 12 }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '10px' }} />
          
          {/* Confidence interval */}
          <Area
            type="monotone"
            dataKey="upper"
            stackId="1"
            stroke="none"
            fill="#c7d2fe"
            fillOpacity={0.3}
            name="Upper bound"
          />
          <Area
            type="monotone"
            dataKey="lower"
            stackId="1"
            stroke="none"
            fill="#ffffff"
            fillOpacity={1}
            name="Lower bound"
          />
          
          {/* Predicted line */}
          <Line
            type="monotone"
            dataKey="predicted"
            stroke="#8b5cf6"
            strokeWidth={3}
            dot={{ fill: '#8b5cf6', r: 3 }}
            activeDot={{ r: 5 }}
            name="Predicted Sales"
          />
        </ComposedChart>
      </ResponsiveContainer>

      <div className="mt-4 text-xs text-slate-500 italic">
        Note: This forecast uses mocked data. In production, this would use time series models 
        (ARIMA, Prophet, or LSTM) trained on historical patterns.
      </div>
    </div>
  );
}

