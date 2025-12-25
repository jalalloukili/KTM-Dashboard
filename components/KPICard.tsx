
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
}

export const KPICard: React.FC<KPICardProps> = ({ title, value, icon: Icon, trend, trendUp }) => {
  return (
    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5 shadow-lg flex items-start space-x-4">
      <div className="p-3 bg-[#2a2a2a] rounded-lg">
        <Icon className="w-6 h-6 text-[#ff6600]" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-bold mt-1 text-white">{value}</h3>
        {trend && (
          <p className={`text-xs mt-2 font-medium ${trendUp ? 'text-green-500' : 'text-red-500'}`}>
            {trendUp ? '↑' : '↓'} {trend} vs mois précédent
          </p>
        )}
      </div>
    </div>
  );
};
