import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function StatCard({ label, value, subtitle, trend, color = 'bg-white' }) {
    let trendIcon = null;
    let trendColor = 'text-gray-400';
    if (trend === 'up') { 
        trendIcon = <TrendingUp className="w-5 h-5" />; 
        trendColor = 'text-safe bg-safe/10 rounded-full p-1 border border-safe/20'; 
    }
    if (trend === 'down') { 
        trendIcon = <TrendingDown className="w-5 h-5" />; 
        trendColor = 'text-danger bg-danger/10 rounded-full p-1 border border-danger/20'; 
    }
    if (trend === 'neutral') { 
        trendIcon = <Minus className="w-5 h-5" />; 
        trendColor = 'text-gray-400 bg-gray-100 rounded-full p-1 border border-gray-200'; 
    }

    return (
        <div className={`p-6 md:p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden group hover:-translate-y-0.5 ${color}`}>
            <div className="flex flex-col h-full relative z-10 w-full">
                <span className="text-[11px] font-black uppercase text-gray-400 mb-2 tracking-[0.2em] opacity-80">{label}</span>
                <div className="flex items-center mt-1 pb-1">
                    <span className="text-4xl md:text-5xl font-black tracking-tight text-gray-900 group-hover:text-primary transition-colors pr-3">{value}</span>
                    {trend && <div className={`flex items-center ml-auto shadow-sm ${trendColor}`}>{trendIcon}</div>}
                </div>
                {subtitle && <span className="text-[10px] font-bold text-gray-500 mt-4 bg-gray-50/80 w-max px-3 py-1.5 rounded-lg border border-gray-100 tracking-wider shadow-inner">{subtitle}</span>}
            </div>
        </div>
    );
}
