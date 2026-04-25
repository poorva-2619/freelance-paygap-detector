import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../api/axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ChevronRight, ShieldAlert } from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState({
    summary: null,
    projects: [],
    clients: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, projRes, clientRes] = await Promise.all([
          axiosInstance.get('/api/analytics/dashboard'),
          axiosInstance.get('/api/projects'),
          axiosInstance.get('/api/analytics/clients')
        ]);
        
        setData({
          summary: dashRes.data,
          projects: projRes.data,
          clients: clientRes.data
        });
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
       <div className="flex justify-center items-center h-screen pb-64">
           <svg className="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
       </div>
  );

  const { summary, projects, clients } = data;
  if (!summary) return <div className="text-danger font-bold">Failed to load dashboard payload</div>;

  const monthlyData = summary.monthlyEarnings ? [...summary.monthlyEarnings].reverse().slice(0, 6).reverse() : [];
  
  const riskColors = {
      'LOW': '#639922',       
      'MEDIUM': '#BA7517',    
      'HIGH': '#f97316',      
      'CRITICAL': '#E24B4A'   
  };
  
  const pieData = Object.keys(summary.riskDistribution || {}).map(key => ({
      name: key,
      value: summary.riskDistribution[key],
      color: riskColors[key]
  })).filter(item => item.value > 0);

  const getStatusColor = (status) => {
      switch(status) {
          case 'COMPLETED': return 'bg-safe-light text-safe';
          case 'ONGOING': return 'bg-blue-100 text-blue-800';
          case 'ON_HOLD': return 'bg-warning-light text-warning';
          case 'CANCELLED': return 'bg-gray-200 text-gray-800';
          default: return 'bg-gray-100 text-gray-600';
      }
  };

  const getRiskBadge = (level) => {
      switch(level) {
          case 'LOW': return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-safe-light text-safe border border-safe/20">LOW</span>;
          case 'MEDIUM': return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-warning-light text-warning border border-warning/20">MEDIUM</span>;
          case 'HIGH': return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-orange-100 text-orange-700 border border-orange-500/20">HIGH</span>;
          case 'CRITICAL': return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-danger-light text-danger border border-danger/20 shadow-sm shadow-danger/20">CRITICAL</span>;
          default: return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-gray-100 text-gray-600 border border-gray-200">NONE</span>;
      }
  };

  const highRiskProjects = projects.filter(p => p.riskLevel === 'HIGH' || p.riskLevel === 'CRITICAL');

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-1">Dashboard Overview</h1>
        <p className="text-gray-500 font-medium">Protecting your rates and tracking your pipeline securely.</p>
      </div>

      {/* Row 1: Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200/60 flex flex-col hover:shadow-md transition-shadow">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Total Earned</p>
              <h3 className="text-3xl font-black text-safe">₹{summary.totalEarned?.toLocaleString('en-IN') || 0}</h3>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200/60 flex flex-col hover:shadow-md transition-shadow">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Pending Amount</p>
              <h3 className="text-3xl font-black text-warning">₹{summary.totalPending?.toLocaleString('en-IN') || 0}</h3>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200/60 flex flex-col hover:shadow-md transition-shadow">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Avg Hourly Rate</p>
              <h3 className="text-3xl font-black text-gray-900">₹{summary.avgHourlyRate?.toFixed(0) || 0}/hr</h3>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200/60 flex flex-col hover:shadow-md transition-shadow">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Pay Gap Alert</p>
              <h3 className={`text-3xl font-black ${summary.payGapPercentage < 0 ? 'text-danger' : 'text-safe'}`}>
                  {summary.payGapPercentage > 0 ? '+' : ''}{summary.payGapPercentage}%
              </h3>
          </div>
      </div>

      {/* Row 2: Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200/60 flex flex-col">
              <h3 className="text-lg font-extrabold text-gray-900 mb-6">Earnings History (6 Mo)</h3>
              <div className="h-72 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <XAxis dataKey="month" stroke="#9ca3af" axisLine={false} tickLine={false} tick={{ fontSize: 13, fontWeight: 600 }} dy={10} />
                          <YAxis stroke="#9ca3af" axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val/1000}k`} tick={{ fontSize: 13, fontWeight: 600 }} />
                          <Tooltip cursor={{fill: '#f8faf9'}} contentStyle={{borderRadius: '12px', border: '1px solid #f3f4f6', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontWeight: 'bold'}} />
                          <Bar dataKey="amount" fill="#1D9E75" radius={[6, 6, 0, 0]} barSize={45} />
                      </BarChart>
                  </ResponsiveContainer>
              </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200/60 flex flex-col">
              <h3 className="text-lg font-extrabold text-gray-900 mb-2">Risk Distribution</h3>
              <p className="text-sm text-gray-400 font-medium mb-4">Total breakdown of exposure across all running projects.</p>
              <div className="h-64 flex justify-center items-center flex-1">
                  {pieData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                              <Pie data={pieData} cx="50%" cy="50%" innerRadius={75} outerRadius={105} paddingAngle={4} dataKey="value" stroke="none">
                                  {pieData.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={entry.color} />
                                  ))}
                              </Pie>
                              <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', fontWeight: 'bold'}} />
                          </PieChart>
                      </ResponsiveContainer>
                  ) : (
                      <div className="text-gray-400 font-bold border-2 border-dashed border-gray-200 rounded-full w-48 h-48 flex items-center justify-center">No active risks</div>
                  )}
              </div>
              <div className="flex justify-center flex-wrap gap-4 mt-6">
                 {pieData.map(item => (
                     <div key={item.name} className="flex items-center text-xs font-bold text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                         <span className="w-2.5 h-2.5 rounded-full mr-2 shadow-sm" style={{backgroundColor: item.color}}></span>
                         {item.name} <span className="ml-1.5 text-gray-400">({item.value})</span>
                     </div>
                 ))}
              </div>
          </div>
      </div>

      {/* Row 3: Panels */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-200/60 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-extrabold text-gray-900">Recent Projects</h3>
                  <Link to="/projects" className="text-xs font-bold text-primary hover:text-primary-dark flex items-center bg-primary-light px-3 py-1.5 rounded-lg transition-colors">
                      View full ledger <ChevronRight className="w-3.5 h-3.5 ml-1" />
                  </Link>
              </div>
              <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                      <thead>
                          <tr className="border-b-2 border-gray-100">
                              <th className="pb-3 px-4 font-bold text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap">Project Name</th>
                              <th className="pb-3 px-4 font-bold text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap">Client</th>
                              <th className="pb-3 px-4 font-bold text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap">Status</th>
                              <th className="pb-3 px-4 font-bold text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap">Risk</th>
                              <th className="pb-3 px-4 font-bold text-xs text-gray-400 uppercase tracking-widest text-right whitespace-nowrap">Amount</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                          {projects.slice(0, 5).map(project => (
                              <tr key={project.projectId} className="hover:bg-gray-50/50 transition-colors group">
                                  <td className="py-4 px-4 font-bold text-gray-800">{project.title}</td>
                                  <td className="py-4 px-4 text-sm font-semibold text-gray-500">{project.clientName || 'N/A'}</td>
                                  <td className="py-4 px-4">
                                      <span className={`px-2.5 py-1 text-xs font-bold rounded-lg tracking-wide border border-black/5 ${getStatusColor(project.status)}`}>
                                          {project.status}
                                      </span>
                                  </td>
                                  <td className="py-4 px-4">{getRiskBadge(project.riskLevel)}</td>
                                  <td className="py-4 px-4 font-black text-gray-900 text-right">₹{project.agreedAmount?.toLocaleString('en-IN') || 0}</td>
                              </tr>
                          ))}
                          {projects.length === 0 && (
                              <tr>
                                  <td colSpan="5" className="py-10 text-center font-bold text-gray-400">No active projects found. Start prospecting!</td>
                              </tr>
                          )}
                      </tbody>
                  </table>
              </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200/60 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-extrabold text-gray-900">Client Trust Matrix</h3>
                  <Link to="/clients" className="text-xs font-bold text-gray-500 hover:text-primary transition-colors">See all</Link>
              </div>
              <div className="space-y-6 flex-1">
                  {clients.slice(0, 5).map(client => (
                      <div key={client.clientId || client.clientName}>
                          <div className="flex justify-between items-end mb-2">
                              <p className="font-bold text-gray-800 text-sm truncate pr-4">{client.clientName}</p>
                              <span className={`font-black text-sm tabular-nums ${client.trustScore < 40 ? 'text-danger' : client.trustScore < 70 ? 'text-warning' : 'text-safe'}`}>
                                  {client.trustScore}/100
                              </span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2.5 shadow-inner overflow-hidden">
                              <div 
                                  className={`h-2.5 rounded-full transition-all duration-1000 ${client.trustScore < 40 ? 'bg-danger' : client.trustScore < 70 ? 'bg-warning' : 'bg-safe'}`} 
                                  style={{width: `${Math.min(100, Math.max(0, client.trustScore))}%`}}
                              ></div>
                          </div>
                      </div>
                  ))}
                  {clients.length === 0 && (
                      <p className="text-center font-bold text-gray-400 mt-12 border-2 border-dashed border-gray-100 rounded-xl py-8">No clients evaluated yet.</p>
                  )}
              </div>
          </div>
      </div>

      {/* Row 4: Exploitation Alert */}
      {highRiskProjects.length > 0 && (
          <div className="bg-danger/5 border border-danger/20 rounded-2xl p-6 md:p-8 shadow-sm">
              <div className="flex items-center mb-6 text-danger font-black text-xl tracking-tight">
                  <ShieldAlert className="w-8 h-8 mr-3 flex-shrink-0" strokeWidth={2.5} />
                  CRITICAL EXPLOITATION ALERTS DETECTED ({highRiskProjects.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {highRiskProjects.map(p => (
                      <div key={p.projectId} className="flex flex-col justify-between bg-white p-5 rounded-xl border border-danger/20 shadow-sm hover:shadow-md transition-all">
                          <div>
                              <div className="flex items-center justify-between mb-2">
                                  <span className="font-black text-gray-900 truncate pr-2">{p.title}</span>
                                  <span className="text-xs font-black bg-danger px-2 py-1 rounded-md text-white">{p.riskLevel}</span>
                              </div>
                              <p className="text-sm font-semibold text-gray-500 mb-4">Client: {p.clientName}</p>
                          </div>
                          
                          <div className="flex justify-between items-center mt-auto pt-4 border-t border-gray-100">
                             <div className="text-xs font-bold text-danger">Score: {p.totalRiskScore?.toFixed(1)}/100</div>
                             <Link to={`/projects/${p.projectId}`} className="text-xs font-bold text-danger hover:text-danger-light bg-danger-light hover:bg-danger px-4 py-2 rounded-lg transition-colors flex items-center">
                                 View Extent
                             </Link>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}
    </div>
  );
}
