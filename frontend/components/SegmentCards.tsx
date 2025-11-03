"use client";

import { Users, DollarSign, Tag } from 'lucide-react';
import { SegmentationResponse } from '@/lib/api';

interface SegmentCardsProps {
  segmentation: SegmentationResponse;
}

export default function SegmentCards({ segmentation }: SegmentCardsProps) {
  const colors = [
    'from-cyan-500 to-blue-600',
    'from-emerald-500 to-green-600',
    'from-purple-500 to-pink-600',
    'from-orange-500 to-red-600',
  ];

  return (
    <div className="bg-slate-800/50 backdrop-blur-lg border border-slate-700/50 rounded-xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <p className="text-slate-400 text-sm">
          Buyer personas based on purchasing behavior and demographics
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {segmentation.segments.map((segment, index) => (
          <div
            key={index}
            className="group relative overflow-hidden rounded-xl border border-slate-700/50 
                     hover:border-slate-600 transition-all duration-300 hover:shadow-xl backdrop-blur-sm"
          >
            {/* Gradient Header */}
            <div className={`bg-gradient-to-r ${colors[index % colors.length]} p-4 text-white`}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold">{segment.segment_name}</h3>
                <div className="text-2xl font-bold">{segment.percentage.toFixed(0)}%</div>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign size={16} />
                <span className="text-sm">
                  Avg: ${segment.avg_purchase_value.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 bg-slate-900/50">
              <div className="space-y-2">
                {segment.characteristics.map((char, charIndex) => (
                  <div
                    key={charIndex}
                    className="flex items-center gap-2 text-sm text-slate-300"
                  >
                    <Tag size={14} className="text-slate-500" />
                    <span>{char}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-2 bg-slate-900/50">
              <div
                className={`h-full bg-gradient-to-r ${colors[index % colors.length]} 
                           transition-all duration-500`}
                style={{ width: `${segment.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 text-xs text-slate-500 italic">
        Note: This segmentation uses mocked data. In production, this would use clustering 
        algorithms (K-means, RFM analysis) on real customer purchase history.
      </div>
    </div>
  );
}

