import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../api/axios';
import { ShieldAlert, AlertTriangle, UserX, Target, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function RiskAnalysis() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await axiosInstance.get('/api/projects');
        setProjects(res.data);
      } catch(err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  if (loading) return (
     <div className="flex justify-center items-center h-screen pb-64">
         <svg className="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
     </div>
  );

  const assessedProjects = projects.filter(p => p.totalRiskScore !== undefined && p.totalRiskScore !== null);
  const criticalCount = assessedProjects.filter(p => p.riskLevel === 'CRITICAL').length;
  const highCount = assessedProjects.filter(p => p.riskLevel === 'HIGH').length;
  
  const totalRiskScoreSum = assessedProjects.reduce((acc, p) => acc + (p.totalRiskScore || 0), 0);
  const avgRiskScore = assessedProjects.length > 0 ? (totalRiskScoreSum / assessedProjects.length) : 0;

  const clientMap = {};
  assessedProjects.forEach(p => {
      if (!p.clientName) return;
      if (!clientMap[p.clientName]) clientMap[p.clientName] = { sum: 0, count: 0 };
      clientMap[p.clientName].sum += p.totalRiskScore;
      clientMap[p.clientName].count += 1;
  });

  const chartData = Object.keys(clientMap).map(clientName => {
      const avgScore = clientMap[clientName].sum / clientMap[clientName].count;
      let color = "#1D9E75";
      if (avgScore >= 70) color = "#E24B4A";
      else if (avgScore >= 45) color = "#f97316";
      else if (avgScore >= 20) color = "#BA7517";
      
      return {
          name: clientName,
          score: Number(avgScore.toFixed(1)),
          fill: color
      };
  }).sort((a,b) => b.score - a.score);

  const mostRiskyClient = chartData.length > 0 ? chartData[0] : null;

  const sortedProjects = [...assessedProjects].sort((a,b) => (b.totalRiskScore || 0) - (a.totalRiskScore || 0));

  const getRiskBadge = (level) => {
      switch(level) {
          case 'LOW': return <span className="px-3 py-1.5 text-[10px] font-black rounded-lg bg-safe-light/50 text-safe border border-safe/20 tracking-widest">LOW</span>;
          case 'MEDIUM': return <span className="px-3 py-1.5 text-[10px] font-black rounded-lg bg-warning-light/50 text-warning border border-warning/20 tracking-widest">MEDIUM</span>;
          case 'HIGH': return <span className="px-3 py-1.5 text-[10px] font-black rounded-lg bg-orange-100/50 text-orange-700 border border-orange-500/20 tracking-widest">HIGH</span>;
          case 'CRITICAL': return <span className="px-3 py-1.5 text-[10px] font-black rounded-lg bg-danger-light text-danger shadow-sm border border-danger/20 tracking-widest">CRITICAL</span>;
          default: return <span className="px-3 py-1.5 text-[10px] font-black rounded-lg bg-gray-100 text-gray-600 tracking-widest">NONE</span>;
      }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12 max-w-[95rem] mx-auto">
       <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Global Risk Architecture</h1>
            <p className="text-gray-500 font-medium pb-2">Detect systematic hostility and measure structural risk surfaces.</p>
          </div>
       </div>

       {/* Summary Header */}
       <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
           <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex items-center group hover:border-gray-300 transition-colors">
              <div className="w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center mr-5 shadow-sm group-hover:scale-105 transition-transform"><Target className="w-6 h-6 text-white"/></div>
              <div>
                 <span className="block text-[11px] font-black text-gray-400 uppercase tracking-widest mb-1">Global Avg Score</span>
                 <span className="text-3xl font-black text-gray-900">{avgRiskScore.toFixed(1)} <span className="text-sm font-bold text-gray-400">/ 100</span></span>
              </div>
           </div>
           
           <div className="bg-danger/5 p-6 rounded-3xl border border-danger/20 shadow-sm flex items-center group hover:border-danger/40 transition-colors">
              <div className="w-14 h-14 bg-danger rounded-2xl flex items-center justify-center mr-5 shadow-[0_4px_16px_rgba(226,75,74,0.3)] group-hover:scale-105 transition-transform"><ShieldAlert className="w-6 h-6 text-white"/></div>
              <div>
                 <span className="block text-[11px] font-black text-danger-dark uppercase tracking-widest mb-1">Critical Projects</span>
                 <span className="text-3xl font-black text-danger">{criticalCount}</span>
              </div>
           </div>
           
           <div className="bg-orange-500/5 p-6 rounded-3xl border border-orange-500/20 shadow-sm flex items-center group hover:border-orange-500/40 transition-colors">
              <div className="w-14 h-14 bg-orange-500 rounded-2xl flex items-center justify-center mr-5 shadow-[0_4px_16px_rgba(249,115,22,0.3)] group-hover:scale-105 transition-transform"><AlertTriangle className="w-6 h-6 text-white"/></div>
              <div>
                 <span className="block text-[11px] font-black text-orange-800 uppercase tracking-widest mb-1">High Risk Profiles</span>
                 <span className="text-3xl font-black text-orange-600">{highCount}</span>
              </div>
           </div>

           <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex items-center group hover:border-gray-300 transition-colors">
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mr-5 border border-gray-200 group-hover:scale-105 transition-transform"><UserX className="w-6 h-6 text-gray-600"/></div>
              <div className="w-[calc(100%-80px)]">
                 <span className="block text-[11px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Most Risky Target</span>
                 {mostRiskyClient ? (
                    <div className="flex flex-col">
                        <span className="text-lg font-black text-gray-900 truncate tracking-tight">{mostRiskyClient.name}</span>
                        <span className="text-[11px] font-bold text-danger flex items-center mt-0.5"><div className="w-1.5 h-1.5 bg-danger rounded-full mr-1.5 animate-pulse"></div>{mostRiskyClient.score} Threat Score</span>
                    </div>
                 ) : (
                    <span className="text-sm font-bold text-gray-400">Secure Baseline</span>
                 )}
              </div>
           </div>
       </div>

       {/* Client Risk Summary Chart */}
       <div className="bg-white rounded-[2rem] p-8 md:p-10 border border-gray-100 shadow-sm group relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-[0.02] text-gray-900 pointer-events-none">
              <Target className="w-64 h-64 -mr-16 -mt-16 transform rotate-12 transition-transform duration-700 group-hover:rotate-0" />
           </div>
           
           <h3 className="text-2xl font-black text-gray-900 mb-2 relative z-10 tracking-tight">Aggregate Sector Threat Maps</h3>
           <p className="text-sm font-bold text-gray-500 mb-10 max-w-xl relative z-10">Live analytical isolation comparing global systemic extraction mapped universally by target operational entities.</p>
           
           <div className="w-full h-[350px] relative z-10 pl-2">
              {chartData.length > 0 ? (
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={chartData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                      <XAxis type="number" domain={[0, 100]} stroke="#e5e7eb" tick={{fill: '#9ca3af', fontWeight: '900', fontSize: 12}} />
                      <YAxis dataKey="name" type="category" width={180} tick={{fill: '#111827', fontWeight: 900, fontSize: 13}} stroke="transparent" />
                      <Tooltip 
                         cursor={{fill: '#f3f4f6', opacity: 0.5}}
                         contentStyle={{ borderRadius: '16px', border: '1px solid #f3f4f6', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                         itemStyle={{ color: '#111827', fontWeight: '900'}}
                      />
                      <Bar dataKey="score" radius={[0, 12, 12, 0]} barSize={28}>
                        {chartData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                 </ResponsiveContainer>
              ) : (
                 <div className="w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-100 rounded-2xl">
                    <Target className="w-12 h-12 text-gray-200 mb-4" />
                    <span className="text-gray-400 font-bold uppercase tracking-widest text-xs">No threat signatures mapped</span>
                 </div>
              )}
           </div>
       </div>

       {/* All Projects Table */}
       <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden min-h-[500px]">
           <div className="p-8 md:p-10 border-b border-gray-50 bg-gray-50/10">
               <h3 className="text-2xl font-black text-gray-900 tracking-tight">Live Global Diagnostics Record</h3>
               <p className="text-sm font-bold text-gray-500 mt-2">Cross-analyzing architectural bounds of every tracked objective payload.</p>
           </div>
           <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse">
                   <thead>
                       <tr className="bg-gray-50 border-b-2 border-gray-100">
                           <th className="py-5 px-6 pl-8 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Project Code Origin</th>
                           <th className="py-5 px-6 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Entity Base</th>
                           <th className="py-5 px-6 font-black text-[10px] text-gray-900 uppercase tracking-[0.2em] text-center whitespace-nowrap bg-gray-200/50">Core Trace Score</th>
                           <th className="py-5 px-6 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] text-center whitespace-nowrap">Capital Loss</th>
                           <th className="py-5 px-6 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] text-center whitespace-nowrap">Delays</th>
                           <th className="py-5 px-6 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] text-center whitespace-nowrap">Overload</th>
                           <th className="py-5 px-6 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] text-center whitespace-nowrap">Ghosting</th>
                           <th className="py-5 px-6 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">T-Level Profile</th>
                           <th className="py-5 px-8 font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] text-center whitespace-nowrap">Jump</th>
                       </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50">
                       {sortedProjects.map(p => {
                           const isCritical = p.riskLevel === 'CRITICAL';
                           const isHigh = p.riskLevel === 'HIGH';
                           
                           let borderClass = 'border-l-[6px] border-transparent pl-6';
                           if (isCritical) borderClass = 'border-l-[6px] border-danger pl-6 bg-danger/5';
                           else if (isHigh) borderClass = 'border-l-[6px] border-warning pl-6 bg-warning/5';

                           const riskPayload = p.riskAssessment || {};

                           return (
                               <tr key={p.projectId} className={`hover:bg-primary-light/5 transition-colors group ${borderClass}`}>
                                   <td className={`py-5 px-6 relative flex items-center min-w-[200px] h-full my-auto`}>
                                      <span className="font-extrabold text-gray-900 group-hover:text-primary transition-colors truncate block">{p.title}</span>
                                   </td>
                                   <td className="py-5 px-6 font-bold text-gray-500 max-w-[150px] truncate">{p.clientName}</td>
                                   
                                   <td className="py-5 px-6 text-center bg-gray-50/50">
                                      <span className={`text-[22px] font-black ${isCritical ? 'text-danger' : isHigh ? 'text-orange-600' : 'text-gray-900'}`}>{p.totalRiskScore?.toFixed(1) || 0}</span>
                                   </td>
                                   
                                   <td className="py-5 px-6 text-center">
                                      <div className="font-black text-danger text-sm">{riskPayload.underpaymentScore?.toFixed(1) || 0}</div>
                                      <div className="text-[10px] font-bold text-gray-400 mt-0.5">/ 40</div>
                                   </td>
                                   <td className="py-5 px-6 text-center">
                                      <div className="font-black text-warning-dark text-sm">{riskPayload.paymentDelayScore?.toFixed(1) || 0}</div>
                                      <div className="text-[10px] font-bold text-gray-400 mt-0.5">/ 30</div>
                                   </td>
                                   <td className="py-5 px-6 text-center">
                                      <div className="font-black text-orange-600 text-sm">{riskPayload.revisionOverloadScore?.toFixed(1) || 0}</div>
                                      <div className="text-[10px] font-bold text-gray-400 mt-0.5">/ 20</div>
                                   </td>
                                   <td className="py-5 px-6 text-center">
                                      <div className="font-black text-gray-700 text-sm">{riskPayload.unpaidHoursScore?.toFixed(1) || 0}</div>
                                      <div className="text-[10px] font-bold text-gray-400 mt-0.5">/ 10</div>
                                   </td>
                                   
                                   <td className="py-5 px-6">{getRiskBadge(p.riskLevel)}</td>
                                   
                                   <td className="py-5 px-8 flex justify-center">
                                       <Link to={`/projects/${p.projectId}`} className="bg-white border border-gray-200 p-2.5 rounded-xl hover:bg-gray-900 hover:text-white transition-all shadow-sm">
                                           <ArrowRight className="w-4 h-4" />
                                       </Link>
                                   </td>
                               </tr>
                           );
                       })}
                       {sortedProjects.length === 0 && (
                           <tr><td colSpan="9" className="py-24 text-center text-gray-400 font-bold">
                               <ShieldAlert className="w-12 h-12 mx-auto mb-4 text-gray-200" />
                               No evaluated architectural targets mapped on ledger.
                           </td></tr>
                       )}
                   </tbody>
               </table>
           </div>
       </div>
    </div>
  );
}
