"use client";

import { Lightbulb, TrendingUp, AlertTriangle, Target } from 'lucide-react';
import { InsightsResponse } from '@/lib/api';

interface InsightsPanelProps {
  insights: InsightsResponse;
}

const getInsightIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'trend':
      return <TrendingUp className="text-cyan-400" size={20} />;
    case 'anomaly':
      return <AlertTriangle className="text-orange-400" size={20} />;
    case 'recommendation':
      return <Target className="text-emerald-400" size={20} />;
    default:
      return <Lightbulb className="text-purple-400" size={20} />;
  }
};

const getInsightColor = (type: string) => {
  switch (type.toLowerCase()) {
    case 'trend':
      return 'border-cyan-500/30 bg-cyan-500/10';
    case 'anomaly':
      return 'border-orange-500/30 bg-orange-500/10';
    case 'recommendation':
      return 'border-emerald-500/30 bg-emerald-500/10';
    default:
      return 'border-purple-500/30 bg-purple-500/10';
  }
};

export default function InsightsPanel({ insights }: InsightsPanelProps) {
  return (
    <div className="bg-slate-800/50 backdrop-blur-lg border border-slate-700/50 rounded-xl shadow-xl p-6">
      {/* Summary */}
      <div className="mb-6 p-4 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-lg border border-purple-500/30">
        <p className="text-slate-200 leading-relaxed">{insights.summary}</p>
      </div>

      {/* Individual Insights */}
      <div className="space-y-3">
        {insights.insights.map((insight, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg border ${getInsightColor(insight.type)} 
                       backdrop-blur-sm transition-all duration-200 hover:shadow-lg`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-1">{getInsightIcon(insight.type)}</div>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-100 mb-2">{insight.title}</h3>
                <p className="text-slate-300 text-sm leading-relaxed">{insight.description}</p>
                {insight.type && (
                  <span className="inline-block mt-2 text-xs px-2 py-1 bg-slate-700/50 rounded text-slate-400 border border-slate-600/50">
                    {insight.type.toUpperCase()}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Timestamp */}
      <div className="mt-4 text-xs text-slate-500 text-center">
        Generated at {new Date(insights.generated_at).toLocaleString()}
      </div>
    </div>
  );
}

