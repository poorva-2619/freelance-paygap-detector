import React from 'react';

export default function PaymentStatusBadge({ status }) {
    const formatted = status ? status.toUpperCase() : 'UNKNOWN';
    switch(formatted) {
        case 'PAID': 
            return <span className="px-3 py-1.5 text-[10px] sm:text-xs font-black rounded-full bg-safe-light/50 text-safe border border-safe/30 tracking-widest shadow-sm">PAID</span>;
        case 'PARTIAL': 
            return <span className="px-3 py-1.5 text-[10px] sm:text-xs font-black rounded-full bg-blue-100/50 text-blue-800 border border-blue-800/20 tracking-widest shadow-sm">PARTIAL</span>;
        case 'PENDING': 
            return <span className="px-3 py-1.5 text-[10px] sm:text-xs font-black rounded-full bg-warning-light/50 text-warning-dark border border-warning/30 tracking-widest shadow-sm">PENDING</span>;
        case 'OVERDUE': 
            return <span className="px-3 py-1.5 text-[10px] sm:text-xs font-black rounded-full bg-danger-light text-danger shadow-[0_2px_8px_rgba(226,75,74,0.3)] border border-danger/30 tracking-widest animate-pulse">OVERDUE</span>;
        default: 
            return <span className="px-3 py-1.5 text-[10px] sm:text-xs font-black rounded-full bg-gray-100 text-gray-600 tracking-widest shadow-sm border border-gray-200">{formatted}</span>;
    }
}
