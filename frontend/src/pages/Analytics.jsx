import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axios';
import { TrendingDown, TrendingUp, Equal, Lightbulb, Users, Activity, BarChart2, DollarSign, ShieldAlert } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, Cell } from 'recharts';

export default function Analytics() {
  const [paygapData, setPaygapData] = useState(null);
  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [gapRes, dashRes] = await Promise.all([
           axiosInstance.get('/api/analytics/paygap'),
           axiosInstance.get('/api/analytics/dashboard')
        ]);
        setPaygapData(gapRes.data);
        setDashData(dashRes.data);
      } catch(err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return (
     <div className="flex justify-center items-center h-screen pb-64">
         <svg className="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
     </div>
  );

  if (error || !paygapData || !dashData) return (
      <div className="flex flex-col justify-center items-center h-screen pb-32 animate-fade-in text-center px-6">
         <div className="w-24 h-24 bg-danger/10 text-danger rounded-3xl flex items-center justify-center mb-6 shadow-sm border border-danger/20 transform rotate-12 hover:rotate-0 transition-transform duration-500">
            <ShieldAlert className="w-12 h-12" />
         </div>
         <h2 className="text-4xl font-black text-gray-900 tracking-tight mb-3">API Core Offline</h2>
         <p className="text-gray-500 font-bold max-w-lg mb-8 leading-relaxed">The analytics matrix could not establish a secure handshake with the Java backend engine. Ensure the local server is actively broadcasting on port 8080.</p>
         <button onClick={() => window.location.reload()} className="bg-primary text-white font-black uppercase tracking-widest text-sm px-8 py-4 rounded-xl shadow-[0_4px_24px_rgba(29,158,117,0.3)] hover:-translate-y-1 hover:bg-primary-dark transition-all">Re-Establish Connection</button>
      </div>
  );

  const getGapStatus = (gap) => {
      if (gap < -20) return { title: 'Significantly Underpaid', color: 'text-danger', border: 'border-danger/30', bg: 'bg-danger/5 shadow-[0_4px_16px_rgba(226,75,74,0.1)]', icon: <TrendingDown className="w-12 h-12 text-danger mb-5"/>, msg: 'You are losing substantial capital. Renegotiate all active contracts immediately or seek new clients matching the market baseline.' };
      if (gap < -10) return { title: 'Moderately Underpaid', color: 'text-warning-dark', border: 'border-warning/40', bg: 'bg-warning/5 shadow-[0_4px_16px_rgba(186,117,23,0.1)]', icon: <TrendingDown className="w-12 h-12 text-warning-dark mb-5"/>, msg: 'Slightly trailing behind community averages. Start phasing in 10-15% rate increases for upcoming project ledgers.' };
      if (gap <= 10) return { title: 'Fairly Paid', color: 'text-safe', border: 'border-safe/30', bg: 'bg-safe-light/50 shadow-[0_4px_16px_rgba(99,153,34,0.1)]', icon: <Equal className="w-12 h-12 text-safe mb-5"/>, msg: 'Your compensation aligns accurately with market dynamics. Maintain current trajectory while upskilling.' };
      return { title: 'Above Market Rate', color: 'text-primary-dark', border: 'border-primary/30', bg: 'bg-primary-light/40 shadow-[0_4px_16px_rgba(29,158,117,0.15)]', icon: <TrendingUp className="w-12 h-12 text-primary-dark mb-5"/>, msg: 'You command a premium bracket! Focus on client retention and delivering exceptional architectural value to justify the margin.' };
  };

  const gapInfo = getGapStatus(paygapData.gapPercentage);
  
  const communityChartData = paygapData.communityData?.map(d => ({
      name: d.gender.replace('_', ' '),
      avgRate: d.avgRate
  })) || [];

  const userRate = paygapData.userHourlyRate || 0;
  const marketRate = paygapData.marketRate || 0;
  
  const maxRate = Math.max(userRate, marketRate) * 1.3; // Give 30% visual buffer
  const userPct = maxRate > 0 ? (userRate / maxRate) * 100 : 0;
  const marketPct = maxRate > 0 ? (marketRate / maxRate) * 100 : 0;

  const sortedProjects = [...(paygapData.rateByProject || [])].sort((a,b) => a.effectiveRate - b.effectiveRate);

  return (
    <div className="space-y-10 animate-fade-in pb-16 max-w-[95rem] mx-auto">
       <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Financial Equality Analytics</h1>
            <p className="text-gray-500 font-medium pb-2">Detect systemic compensation failures and underlying demographic exploitation.</p>
          </div>
       </div>

       {/* SECTION 1: Your Pay Position */}
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           {/* Left Card */}
           <div className="glass rounded-[2rem] p-8 md:p-10 relative overflow-hidden flex flex-col group hover:premium-shadow transition-all duration-500 hover:-translate-y-1">
               <div className="absolute top-0 right-0 p-8 opacity-[0.03] text-gray-900 pointer-events-none">
                  <BarChart2 className="w-56 h-56 -mr-16 -mt-16 transform rotate-12 transition-transform duration-700 group-hover:rotate-0" />
               </div>
               <h3 className="text-2xl font-black text-gray-900 mb-10 relative z-10 tracking-tight">Your Rate vs Market Matrix</h3>
               
               <div className="space-y-10 relative z-10 flex-1">
                  <div>
                      <div className="flex justify-between items-end mb-3">
                          <span className="text-xs font-black uppercase tracking-[0.2em] text-primary-dark">Your Assessed Average ({paygapData.experienceLevel})</span>
                          <span className="text-3xl font-black text-gray-900">₹{userRate.toFixed(1)} <span className="text-sm font-bold text-gray-400">/hr</span></span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-5 overflow-hidden shadow-inner">
                          <div className="bg-primary h-5 rounded-full transition-all duration-[1.5s] ease-out origin-left" style={{width: `${userPct}%`}}></div>
                      </div>
                  </div>
                  <div>
                      <div className="flex justify-between items-end mb-3">
                          <span className="text-xs font-black uppercase tracking-[0.2em] text-gray-500">Market Baseline ({paygapData.specialization})</span>
                          <span className="text-3xl font-black text-gray-900">₹{marketRate.toFixed(1)} <span className="text-sm font-bold text-gray-400">/hr</span></span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-5 overflow-hidden shadow-inner">
                          <div className="bg-gray-400 h-5 rounded-full transition-all duration-[1.5s] ease-out origin-left" style={{width: `${marketPct}%`}}></div>
                      </div>
                  </div>
               </div>

               <div className="mt-12 bg-gray-50 p-8 rounded-3xl border border-gray-200/60 flex flex-col sm:flex-row items-center justify-between shadow-sm relative z-10">
                   <div className="flex flex-col items-center sm:items-start w-full sm:w-auto">
                       <span className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1.5">Detected Deficit Baseline</span>
                       <span className={`text-4xl font-black tabular-nums tracking-tight ${paygapData.gapAmount < 0 ? 'text-danger' : 'text-safe'}`}>
                           {paygapData.gapAmount > 0 ? '+' : ''}₹{paygapData.gapAmount.toFixed(1)}
                       </span>
                   </div>
                   <div className="hidden sm:block h-12 w-px bg-gray-200 mx-6"></div>
                   <div className="flex flex-col items-center sm:items-end w-full sm:w-auto mt-6 sm:mt-0">
                       <span className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1.5">Percentage Spread Node</span>
                       <span className={`text-4xl font-black tabular-nums tracking-tight ${paygapData.gapPercentage < 0 ? 'text-danger' : 'text-safe'}`}>
                           {paygapData.gapPercentage > 0 ? '+' : ''}{paygapData.gapPercentage.toFixed(1)}%
                       </span>
                   </div>
               </div>
           </div>

           {/* Right Card */}
           <div className={`glass rounded-[2rem] p-8 md:p-12 relative overflow-hidden flex flex-col items-center justify-center text-center transition-all duration-500 hover:-translate-y-1 hover:premium-shadow ${gapInfo.bg}`}>
               <div className="transform scale-110 mb-4 animate-bounce-slow">
                 {gapInfo.icon}
               </div>
               <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-500 mb-3 bg-white/60 px-4 py-1.5 rounded-full backdrop-blur-sm">Structural Assessment Profile</h4>
               <h2 className={`text-4xl md:text-5xl font-black mb-10 tracking-tight ${gapInfo.color}`}>{gapInfo.title}</h2>
               
               <div className="bg-white p-8 rounded-3xl border border-white flex flex-col items-start text-left shadow-lg mt-auto w-full relative z-10 before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/60 before:to-transparent before:pointer-events-none">
                   <div className="flex items-center mb-4 relative z-10">
                      <Lightbulb className="w-6 h-6 text-warning-dark mr-3 flex-shrink-0" fill="currentColor" />
                      <span className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Algorithmic Recommendation</span>
                   </div>
                   <p className="text-base font-bold text-gray-700 leading-relaxed relative z-10">{gapInfo.msg}</p>
               </div>
           </div>
       </div>

       {/* SECTION 2: Gender Pay Gap in Your Field */}
       <div className="glass rounded-[2rem] overflow-hidden group hover:premium-shadow transition-all duration-500">
           <div className="p-8 md:p-10 border-b border-white/50 bg-white/40">
               <div className="flex items-center gap-4 mb-2">
                   <Users className="w-8 h-8 text-primary opacity-90" />
                   <h3 className="text-2xl font-black text-gray-900 tracking-tight">Community Structural Maps — {paygapData.specialization}</h3>
               </div>
               <p className="text-sm font-bold text-gray-500 max-w-2xl mt-3">Visualizing demographic market baselines strictly compiled from aggregated, anonymous community payloads securing identical parameters.</p>
           </div>
           
           <div className="p-8 md:p-10 grid grid-cols-1 xl:grid-cols-2 gap-16">
               <div className="h-[350px] w-full">
                   <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={communityChartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 13, fontWeight: 900}} dy={15} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 13, fontWeight: 900}} tickFormatter={(value) => `₹${value}`} dx={-10} />
                        <Tooltip cursor={{fill: '#f9fafb'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', padding: '16px'}} itemStyle={{fontWeight: 900, color: '#111827'}} />
                        <Bar dataKey="avgRate" radius={[8, 8, 0, 0]} maxBarSize={70}>
                            {communityChartData.map((entry, index) => (
                               <Cell key={`cell-${index}`} fill={index === 1 ? '#0f766e' : '#1D9E75'} opacity={0.9} />
                            ))}
                        </Bar>
                      </BarChart>
                   </ResponsiveContainer>
               </div>

               <div className="flex flex-col justify-center">
                   <div className="overflow-hidden rounded-3xl border border-white/60 shadow-sm bg-white/50 backdrop-blur-md">
                       <table className="w-full text-left">
                           <thead className="bg-white/40 border-b border-white/50">
                               <tr>
                                   <th className="py-5 px-8 text-[11px] font-black uppercase tracking-[0.2em] text-gray-400">Demographic Vector Node</th>
                                   <th className="py-5 px-8 text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 text-right">Aggregated Avg Rate</th>
                               </tr>
                           </thead>
                           <tbody className="divide-y divide-white/40">
                               {paygapData.communityData?.map((d, i) => (
                                  <tr key={i} className="hover:bg-primary-light/10 transition-colors">
                                      <td className="py-6 px-8 font-extrabold text-gray-900 border-l-4 border-transparent hover:border-primary transition-colors">{d.gender.replace('_', ' ')}</td>
                                      <td className="py-6 px-8 font-black text-gray-900 text-right text-xl">₹{d.avgRate.toFixed(1)}</td>
                                  </tr>
                               ))}
                           </tbody>
                       </table>
                   </div>
                   <div className="mt-6 flex items-center text-[11px] font-black uppercase tracking-widest text-gray-400 bg-[#F8FAF9] p-4 rounded-xl border border-gray-200 w-max shadow-sm">
                       <ShieldAlert className="w-5 h-5 mr-3 text-warning opacity-80" /> Algorithms sanitize metadata to protect raw payload origins natively.
                   </div>
               </div>
           </div>
       </div>

       {/* SECTION 3: Your Earnings Breakdown */}
       <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
           <div className="glass rounded-[2rem] p-8 md:p-10 flex flex-col group hover:premium-shadow transition-all duration-500 hover:-translate-y-1">
               <div className="flex items-center gap-4 mb-10 pb-6 border-b border-white/50">
                   <Activity className="w-8 h-8 text-primary shadow-sm rounded-lg p-1.5 border border-primary/20" />
                   <div>
                       <h3 className="text-2xl font-black text-gray-900 tracking-tight">12 Month Financial Output Velocity</h3>
                       <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-1">Total Earned Aggregation Track</p>
                   </div>
               </div>
               
               <div className="h-[400px] w-full flex-1">
                   <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dashData.monthlyEarnings} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12, fontWeight: '900'}} dy={15} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12, fontWeight: '900'}} tickFormatter={(value) => `₹${value/1000}k`} dx={-10} />
                        <Tooltip cursor={{stroke: '#e5e7eb', strokeWidth: 3, strokeDasharray: '4 4'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.12)', padding: '16px'}} itemStyle={{fontWeight: 900, color: '#1D9E75'}} />
                        <Line type="monotone" dataKey="amount" stroke="#1D9E75" strokeWidth={5} dot={{r: 5, strokeWidth: 3, fill: '#fff', stroke: '#1D9E75'}} activeDot={{r: 8, fill: '#1D9E75', stroke: '#fff', strokeWidth: 4}} animationDuration={2000} />
                      </LineChart>
                   </ResponsiveContainer>
               </div>
           </div>

           <div className="glass rounded-[2rem] overflow-hidden flex flex-col group hover:premium-shadow transition-all duration-500 hover:-translate-y-1">
               <div className="p-8 md:p-10 border-b border-white/50 bg-white/40">
                   <div className="flex items-center gap-4 mb-2">
                       <DollarSign className="w-8 h-8 text-primary shadow-sm rounded-lg p-1.5 border border-primary/20 bg-white" />
                       <h3 className="text-2xl font-black text-gray-900 tracking-tight">Hourly Effectiveness Scans (Per Node)</h3>
                   </div>
               </div>
               
               <div className="overflow-y-auto max-h-[450px]">
                   <table className="w-full text-left border-collapse">
                       <thead className="bg-white/60 backdrop-blur-md sticky top-0 border-b border-white/50 z-10 shadow-sm">
                           <tr>
                               <th className="py-5 px-8 text-[11px] font-black uppercase tracking-[0.2em] text-gray-400">Node Array Designation</th>
                               <th className="py-5 px-8 text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 text-right">Realized Trajectory /hr</th>
                           </tr>
                       </thead>
                       <tbody className="divide-y divide-gray-50">
                           {sortedProjects.map((p, i) => {
                               const isUnder = p.effectiveRate < marketRate;
                               return (
                                  <tr key={i} className={`transition-all duration-200 ${isUnder ? 'bg-warning/5 border-l-[6px] border-warning hover:bg-warning/10' : 'hover:bg-primary-light/5 border-l-[6px] border-transparent'}`}>
                                      <td className="py-5 px-8 font-extrabold text-gray-900">{p.projectTitle}</td>
                                      <td className="py-5 px-8 font-black text-right text-xl">
                                          <span className={isUnder ? 'text-warning-dark' : 'text-gray-900'}>₹{p.effectiveRate.toFixed(1)}</span>
                                      </td>
                                  </tr>
                               );
                           })}
                           {sortedProjects.length === 0 && (
                               <tr><td colSpan="2" className="py-16 text-center font-bold text-gray-400 border-2 border-dashed border-gray-50 m-8 block rounded-2xl w-1/2 mx-auto">No effective calculations mapped.</td></tr>
                           )}
                       </tbody>
                   </table>
               </div>
               <div className="mt-auto bg-gray-50/50 p-6 border-t border-gray-100 flex items-center justify-center">
                   <span className="text-[10px] font-black uppercase tracking-[0.2em] text-warning-dark px-4 py-2 border border-warning/20 bg-warning/5 rounded-xl shadow-sm">Amber rows explicitly indicate execution traces trailing formally targeted market benchmark limits.</span>
               </div>
           </div>
       </div>
    </div>
  );
}
