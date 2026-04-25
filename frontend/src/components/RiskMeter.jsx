import React from 'react';

export default function RiskMeter({ score = 0, size = 'md' }) {
    const s = Math.max(0, Math.min(100, score));
    const sizes = {
        sm: { width: 80, stroke: 8, text: 'text-xl', label: 'text-[9px]' },
        md: { width: 150, stroke: 12, text: 'text-4xl', label: 'text-xs' },
        lg: { width: 220, stroke: 16, text: 'text-6xl', label: 'text-sm' }
    };
    const current = sizes[size] || sizes.md;
    const radius = (current.width - current.stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (s / 100) * circumference;

    let color = "#1D9E75"; 
    let text = "LOW";
    if (s >= 70) { color = "#E24B4A"; text = "CRITICAL"; }
    else if (s >= 45) { color = "#f97316"; text = "HIGH"; }
    else if (s >= 20) { color = "#BA7517"; text = "MEDIUM"; }

    return (
        <div className="relative flex flex-col items-center justify-center transform hover:scale-[1.02] transition-transform duration-500 hover:drop-shadow-lg drop-shadow-sm" style={{ width: current.width, height: current.width }}>
            <svg className="w-full h-full transform -rotate-90 drop-shadow-sm" viewBox={`0 0 ${current.width} ${current.width}`}>
                <circle cx={current.width/2} cy={current.width/2} r={radius} fill="transparent" stroke="#f3f4f6" strokeWidth={current.stroke} />
                <circle cx={current.width/2} cy={current.width/2} r={radius} fill="transparent" stroke={color} strokeWidth={current.stroke} strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} className="transition-all duration-[1.5s] ease-out drop-shadow-md" strokeLinecap="round" />
            </svg>
            <div className="absolute flex flex-col items-center justify-center border-2 border-white bg-white/50 backdrop-blur-[2px] rounded-full shadow-inner" style={{ width: current.width * 0.65, height: current.width * 0.65 }}>
                <span className={`font-black tracking-tighter`} style={{ color, fontSize: current.text === 'text-6xl' ? '3rem' : current.text === 'text-4xl' ? '2.2rem' : '1.2rem' }}>{s.toFixed(0)}</span>
                {size !== 'sm' && <span className={`font-black text-gray-500 uppercase tracking-widest mt-1 opacity-90 ${current.label}`}>{text}</span>}
            </div>
        </div>
    );
}
