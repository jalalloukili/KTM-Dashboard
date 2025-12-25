
import React from 'react';
import { formatCurrency } from '../utils/formatters';

interface LeaderboardItem {
  name: string;
  value: number;
  count: number;
}

interface PerformanceLeaderboardProps {
  title: string;
  data: LeaderboardItem[];
}

export const PerformanceLeaderboard: React.FC<PerformanceLeaderboardProps> = ({ title, data }) => {
  const maxVal = Math.max(...data.map(d => d.value));

  return (
    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6 shadow-lg h-full">
      <h3 className="text-lg font-semibold mb-6 text-white border-b border-[#2a2a2a] pb-3">{title}</h3>
      <div className="space-y-6">
        {data.map((item, index) => (
          <div key={item.name} className="relative">
            <div className="flex justify-between items-center mb-1 text-sm">
              <span className="font-medium text-gray-200">
                <span className="text-[#ff6600] mr-2">#{index + 1}</span>
                {item.name}
              </span>
              <span className="text-gray-400">{formatCurrency(item.value)}</span>
            </div>
            <div className="w-full bg-[#2a2a2a] rounded-full h-2 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-[#ff6600] to-[#ff9900] h-full rounded-full transition-all duration-1000"
                style={{ width: `${(item.value / maxVal) * 100}%` }}
              />
            </div>
            <div className="flex justify-end mt-1">
              <span className="text-[10px] text-gray-500 uppercase">{item.count} ventes</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
