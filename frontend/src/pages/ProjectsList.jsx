import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axios';
import { Search, Plus, Filter, Trash2, Edit2, AlertCircle, Clock } from 'lucide-react';
import { formatDateUI } from '../utils/formatters';

export default function ProjectsList() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterRisk, setFilterRisk] = useState('All');
  const [filterClient, setFilterClient] = useState('All');

  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [projRes, clientRes] = await Promise.all([
        axiosInstance.get('/api/projects'),
        axiosInstance.get('/api/clients')
      ]);
      setProjects(projRes.data);
      setClients(clientRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    try {
      await axiosInstance.delete(`/api/projects/${id}`);
      setDeleteConfirmId(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Failed to delete project');
    }
  };

  const filteredProjects = projects.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || p.status === filterStatus;
    const matchRisk = filterRisk === 'All' || p.riskLevel === filterRisk;
    const matchClient = filterClient === 'All' || p.clientId.toString() === filterClient;
    return matchSearch && matchStatus && matchRisk && matchClient;
  });

  const getStatusColor = (status) => {
      switch(status) {
          case 'COMPLETED': return 'bg-safe-light text-safe border-safe/20';
          case 'ONGOING': return 'bg-blue-100 text-blue-800 border-blue-800/20';
          case 'ON_HOLD': return 'bg-warning-light text-warning border-warning/20';
          case 'CANCELLED': return 'bg-gray-200 text-gray-800 border-gray-300';
          default: return 'bg-gray-100 text-gray-600 border-gray-200';
      }
  };

  const getRiskBadge = (level, score) => {
      let css = "bg-gray-100 text-gray-600";
      if (level === 'LOW') css = "bg-safe-light text-safe";
      else if (level === 'MEDIUM') css = "bg-warning-light text-warning";
      else if (level === 'HIGH') css = "bg-orange-100 text-orange-700 border-orange-500/20 shadow-sm";
      else if (level === 'CRITICAL') css = "bg-danger-light text-danger shadow-sm border-danger/20";
      
      return <span className={`px-2.5 py-1 text-xs font-black rounded-lg border border-transparent whitespace-nowrap ${css}`}>
         {level} {score !== undefined ? `(${score.toFixed(1)})` : ''}
      </span>;
  };

  if (loading) return (
     <div className="flex justify-center items-center h-screen pb-64">
         <svg className="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
     </div>
  );

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-[95rem] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Projects</h1>
          <p className="text-gray-500 font-medium">End-to-end operational map of your commitments and exploitation risks.</p>
        </div>
        <Link 
          to="/projects/add"
          className="flex items-center justify-center bg-primary hover:bg-primary-dark text-white font-bold py-2.5 px-5 rounded-xl shadow-[0_4px_12px_rgba(29,158,117,0.3)] transition-all transform hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5 mr-2 -ml-1" />
          Add Project
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col xl:flex-row gap-4 items-stretch">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search active ledgers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full pl-11 pr-3 py-3 border border-gray-200 rounded-xl bg-gray-50 placeholder-gray-400 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm transition-all"
          />
        </div>
        
        <div className="flex bg-gray-50 rounded-xl border border-gray-200 overflow-x-auto">
           <div className="flex items-center px-4 border-r border-gray-200 text-gray-400">
             <Filter className="w-4 h-4 mr-2" />
             <span className="text-xs font-bold uppercase tracking-widest">Filters</span>
           </div>
           <select 
             value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
             className="bg-transparent border-r border-gray-200 text-sm font-bold text-gray-700 py-3 pl-4 pr-10 focus:ring-0 cursor-pointer min-w-[130px] w-auto transition-colors hover:bg-gray-100 outline-none"
           >
             <option value="All">All Statuses</option>
             <option value="ONGOING">Ongoing</option>
             <option value="COMPLETED">Completed</option>
             <option value="ON_HOLD">On Hold</option>
             <option value="CANCELLED">Cancelled</option>
           </select>
           <select 
             value={filterRisk} onChange={(e) => setFilterRisk(e.target.value)}
             className="bg-transparent border-r border-gray-200 text-sm font-bold text-gray-700 py-3 pl-4 pr-10 focus:ring-0 cursor-pointer min-w-[120px] w-auto transition-colors hover:bg-gray-100 outline-none"
           >
             <option value="All">All Risks</option>
             <option value="LOW">Low Risk</option>
             <option value="MEDIUM">Medium Risk</option>
             <option value="HIGH">High Risk</option>
             <option value="CRITICAL">Critical Risk</option>
           </select>
           <select 
             value={filterClient} onChange={(e) => setFilterClient(e.target.value)}
             className="bg-transparent text-sm font-bold text-gray-700 py-3 pl-4 pr-10 focus:ring-0 cursor-pointer max-w-[200px] w-auto transition-colors hover:bg-gray-100 outline-none truncate"
           >
             <option value="All">All Clients</option>
             {clients.map(c => <option key={c.clientId} value={c.clientId}>{c.clientName}</option>)}
           </select>
        </div>
      </div>

      {/* Projects Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
         <div className="overflow-x-auto min-h-[500px]">
             <table className="w-full text-left border-collapse">
                 <thead>
                     <tr className="bg-gray-50/80 border-b-2 border-gray-100">
                         <th className="py-5 px-6 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap pl-8">Project Record</th>
                         <th className="py-5 px-6 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap">Entity Name</th>
                         <th className="py-5 px-6 font-black text-xs text-gray-400 uppercase tracking-widest text-right whitespace-nowrap">Capital Secured</th>
                         <th className="py-5 px-6 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap">State</th>
                         <th className="py-5 px-6 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap">Delivery</th>
                         <th className="py-5 px-6 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap">Exposure</th>
                         <th className="py-5 px-6 font-black text-xs text-gray-400 uppercase tracking-widest text-center whitespace-nowrap pr-8">Actions</th>
                     </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-100">
                     {filteredProjects.map(project => {
                         const isCritical = project.riskLevel === 'CRITICAL';
                         const isHigh = project.riskLevel === 'HIGH';
                         
                         let borderClass = 'border-l-[6px] border-transparent pl-6';
                         if (isCritical) borderClass = 'border-l-[6px] border-danger pl-6 bg-danger/5';
                         else if (isHigh) borderClass = 'border-l-[6px] border-warning pl-6 bg-warning/5';

                         const isOverdue = project.deadline && new Date(project.deadline) < new Date() && project.status !== 'COMPLETED' && project.status !== 'CANCELLED';

                         return (
                             <tr key={project.projectId} className={`hover:bg-primary-light/10 transition-all duration-200 group`}>
                                 <td className={`py-4 px-6 relative ${borderClass}`}>
                                    <Link to={`/projects/${project.projectId}`} className="font-extrabold text-gray-900 text-[15px] hover:underline underline-offset-4 decoration-primary/50 block mb-1.5 truncate max-w-[200px]">
                                        {project.title}
                                    </Link>
                                    <span className="px-2.5 py-0.5 text-[10px] font-black rounded-md bg-white text-gray-500 shadow-sm border border-gray-200 uppercase tracking-widest">
                                        {project.projectType}
                                    </span>
                                 </td>
                                 <td className="py-4 px-6 text-sm font-bold text-gray-600 truncate max-w-[150px]">{project.clientName || 'N/A'}</td>
                                 
                                 <td className="py-4 px-6 text-right">
                                    <div className="font-black text-safe text-[16px]">₹{project.totalPaid?.toLocaleString('en-IN') || 0}</div>
                                    <div className="text-[11px] font-black text-gray-400 mt-1 uppercase tracking-widest tabular-nums">/ ₹{project.agreedAmount?.toLocaleString('en-IN') || 0} Total</div>
                                 </td>
                                 
                                 <td className="py-4 px-6">
                                    <span className={`px-3 py-1.5 text-[11px] font-black rounded-lg border uppercase tracking-wider ${getStatusColor(project.status)}`}>
                                        {project.status}
                                    </span>
                                 </td>
                                 
                                 <td className="py-4 px-6 min-w-[140px]">
                                    <div className="flex items-center">
                                       <Clock className={`w-4 h-4 mr-2 ${isOverdue ? 'text-danger animate-pulse' : 'text-gray-400'}`} />
                                       {isOverdue ? (
                                          <span className="text-danger flex items-center bg-danger/10 px-2 py-1 rounded w-max text-sm font-bold">
                                            <AlertCircle className="w-3.5 h-3.5 mr-1" /> {formatDateUI(project.deadline)}
                                          </span>
                                       ) : (
                                          <span className="text-sm font-bold text-gray-600">{formatDateUI(project.deadline) || 'No Date'}</span>
                                       )}
                                    </div>
                                 </td>

                                 <td className="py-4 px-6">
                                    {getRiskBadge(project.riskLevel, project.totalRiskScore)}
                                 </td>
                                 
                                 <td className="py-4 px-6 flex justify-center items-center gap-2 pr-8 mt-2.5">
                                    <button className="bg-white border border-gray-200 p-2 rounded-xl hover:bg-gray-100 text-gray-600 hover:text-gray-900 transition-colors shadow-sm">
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    {deleteConfirmId === project.projectId ? (
                                       <div className="flex items-center space-x-1.5 bg-danger-light p-1 rounded-xl border border-danger/30 shadow-sm z-10 absolute right-8">
                                           <button onClick={() => handleDelete(project.projectId)} className="text-[10px] font-black text-white bg-danger hover:bg-danger-dark px-3 py-1.5 rounded-lg transition-colors">CONFIRM DEL</button>
                                           <button onClick={() => setDeleteConfirmId(null)} className="text-[10px] font-black text-danger hover:bg-white px-2 py-1.5 rounded-lg transition-colors">X</button>
                                       </div>
                                    ) : (
                                      <button onClick={() => setDeleteConfirmId(project.projectId)} className="bg-white border border-gray-200 p-2 rounded-xl hover:bg-danger text-danger hover:text-white transition-colors shadow-sm">
                                          <Trash2 className="w-4 h-4" />
                                      </button>
                                    )}
                                 </td>
                             </tr>
                         );
                     })}
                     {filteredProjects.length === 0 && (
                         <tr>
                             <td colSpan="7" className="py-24 text-center">
                               <div className="flex flex-col items-center justify-center">
                                 <AlertCircle className="w-16 h-16 mb-5 text-gray-300" />
                                 <span className="text-xl font-extrabold text-gray-900 mb-2">No ledgers match current protocol</span>
                                 <span className="text-sm font-semibold text-gray-500">Adjust your status/risk filters to surface hidden project states.</span>
                               </div>
                             </td>
                         </tr>
                     )}
                 </tbody>
             </table>
         </div>
      </div>
    </div>
  );
}
