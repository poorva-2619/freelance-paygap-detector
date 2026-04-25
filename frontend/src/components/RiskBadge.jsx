import React from 'react';

export default function RiskBadge({ level }) {
    switch(level) {
        case 'LOW': 
            return <span className="px-3 py-1.5 text-[10px] sm:text-xs font-black rounded-full bg-safe-light/50 text-safe border border-safe/20 tracking-widest shadow-sm">LOW RISK</span>;
        case 'MEDIUM': 
            return <span className="px-3 py-1.5 text-[10px] sm:text-xs font-black rounded-full bg-warning-light/50 text-warning border border-warning/20 tracking-widest shadow-sm">MEDIUM RISK</span>;
        case 'HIGH': 
            return <span className="px-3 py-1.5 text-[10px] sm:text-xs font-black rounded-full bg-orange-100/50 text-orange-700 border border-orange-500/20 tracking-widest shadow-sm">HIGH RISK</span>;
        case 'CRITICAL': 
            return <span className="px-3 py-1.5 text-[10px] sm:text-xs font-black rounded-full bg-danger-light text-danger shadow-[0_2px_8px_rgba(226,75,74,0.3)] border border-danger/20 tracking-widest">CRITICAL RISK</span>;
        default: 
            return <span className="px-3 py-1.5 text-[10px] sm:text-xs font-black rounded-full bg-gray-100 text-gray-600 tracking-widest border border-gray-200">UNASSESSED</span>;
    }
}
