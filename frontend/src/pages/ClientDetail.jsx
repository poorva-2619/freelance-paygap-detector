import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../api/axios';
import { ArrowLeft, Building2, Globe, Edit2, ShieldAlert, CreditCard, Briefcase, Eye } from 'lucide-react';

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('projects');
  
  const [allPayments, setAllPayments] = useState([]);

  useEffect(() => {
    const fetchClient = async () => {
      try {
        const res = await axiosInstance.get(`/api/clients/${id}`);
        const clientData = res.data;
        setClient(clientData);

        if (clientData.projects && clientData.projects.length > 0) {
           const paymentPromises = clientData.projects.map(p => 
               axiosInstance.get(`/api/payments/project/${p.projectId}`)
                  .then(payRes => payRes.data.map(pay => ({ ...pay, projectName: p.title })))
                  .catch(() => [])
           );
           const paymentsArrays = await Promise.all(paymentPromises);
           setAllPayments(paymentsArrays.flat().sort((a,b) => new Date(b.paymentDate) - new Date(a.paymentDate)));
        }

      } catch (err) {
        console.error(err);
        alert('Failed to load client details. Client might not exist.');
        navigate('/clients');
      } finally {
        setLoading(false);
      }
    };
    fetchClient();
  }, [id, navigate]);

  if (loading) return (
     <div className="flex justify-center items-center h-screen pb-64">
         <svg className="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
     </div>
  );

  if (!client) return null;

  const getTrustScoreColor = (score) => {
    if (score >= 80) return 'bg-safe text-white shadow-[0_4px_16px_rgba(99,153,34,0.4)]';
    if (score >= 60) return 'bg-warning text-white shadow-[0_4px_16px_rgba(186,117,23,0.4)]';
    return 'bg-danger text-white shadow-[0_4px_16px_rgba(226,75,74,0.4)]';
  };

  const getStatusColor = (status) => {
      switch(status) {
          case 'COMPLETED': return 'bg-safe-light text-safe border-safe/20';
          case 'ONGOING': return 'bg-blue-100 text-blue-800 border-blue-800/20';
          case 'ON_HOLD': return 'bg-warning-light text-warning border-warning/20';
          case 'CANCELLED': return 'bg-gray-200 text-gray-800 border-gray-300';
          default: return 'bg-gray-100 text-gray-600 border-gray-200';
      }
  };

  const getRiskBadge = (level) => {
      switch(level) {
          case 'LOW': return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-safe-light text-safe">LOW</span>;
          case 'MEDIUM': return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-warning-light text-warning">MEDIUM</span>;
          case 'HIGH': return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-orange-100 text-orange-700">HIGH</span>;
          case 'CRITICAL': return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-danger-light text-danger shadow-[0_2px_8px_rgba(226,75,74,0.3)]">CRITICAL</span>;
          default: return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-gray-100 text-gray-600">NONE</span>;
      }
  };

  const getPaymentStatusBadge = (status) => {
      switch(status) {
          case 'PAID': return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-safe-light text-safe border border-safe/20">PAID</span>;
          case 'PENDING': return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-blue-100 text-blue-800 border border-blue-800/20">PENDING</span>;
          case 'OVERDUE': return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-danger-light text-danger border border-danger/20 shadow-sm">OVERDUE</span>;
          default: return <span className="px-2.5 py-1 text-xs font-black rounded-lg bg-gray-100 text-gray-600">{status}</span>;
      }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-6xl mx-auto">
      {/* Back Button */}
      <button onClick={() => navigate('/clients')} className="flex items-center text-sm font-bold text-gray-500 hover:text-primary transition-colors hover:-translate-x-1 duration-200">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Clients
      </button>

      {/* Header */}
      <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-sm border border-gray-100 relative group overflow-hidden">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-primary-light opacity-30 blur-3xl pointer-events-none" />

        <div className="absolute top-8 right-8 flex space-x-4 z-10">
            <button className="flex items-center text-sm font-bold text-gray-600 hover:text-primary bg-white hover:bg-primary-light px-5 py-2.5 rounded-xl border border-gray-200 hover:border-primary/40 transition-all shadow-sm">
               <Edit2 className="w-4 h-4 mr-2" />
               Edit Layout
            </button>
        </div>

        <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-10 relative z-10">
            <div className="w-32 h-32 rounded-full bg-primary-light text-primary-dark flex items-center justify-center font-black text-6xl border-[4px] border-white shadow-xl flex-shrink-0">
               {client.clientName.charAt(0).toUpperCase()}
            </div>
            
            <div className="flex-1 text-center md:text-left mt-2">
               <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-none mb-4">{client.clientName}</h1>
               <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm font-bold text-gray-600">
                  <span className="flex items-center bg-gray-50 px-4 py-2 rounded-xl border border-gray-200 shadow-sm"><Building2 className="w-4 h-4 mr-2 opacity-60" /> {client.industry}</span>
                  {client.country && <span className="flex items-center bg-gray-50 px-4 py-2 rounded-xl border border-gray-200 shadow-sm"><Globe className="w-4 h-4 mr-2 opacity-60" /> {client.country}</span>}
               </div>
            </div>

            <div className="flex flex-col items-center md:items-end md:w-56 shrink-0 mt-6 md:mt-0">
               <span className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2.5 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">Evaluated Trust Score</span>
               <div className={`px-7 py-4 rounded-2xl flex items-center ${getTrustScoreColor(client.trustScore)}`}>
                   <span className="text-4xl font-black tracking-tighter">{client.trustScore?.toFixed(1) || 0}</span>
                   <span className="text-xl font-bold opacity-80 mt-1.5 ml-1">/100</span>
               </div>
            </div>
        </div>
      </div>

      {/* Tabs Layout */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mt-8">
        <div className="flex border-b border-gray-200 overflow-x-auto justify-start">
           <button 
             onClick={() => setActiveTab('projects')}
             className={`flex items-center px-8 py-5 text-sm font-bold transition-all border-b-[3px] whitespace-nowrap ${activeTab === 'projects' ? 'border-primary text-primary bg-primary-light/30' : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}
           >
              <Briefcase className="w-5 h-5 mr-3 opacity-80" />
              Projects Ledger ({client.projects?.length || 0})
           </button>
           <button 
             onClick={() => setActiveTab('payments')}
             className={`flex items-center px-8 py-5 text-sm font-bold transition-all border-b-[3px] whitespace-nowrap ${activeTab === 'payments' ? 'border-primary text-primary bg-primary-light/30' : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}
           >
              <CreditCard className="w-5 h-5 mr-3 opacity-80" />
              Incoming Payments
           </button>
           <button 
             onClick={() => setActiveTab('risk')}
             className={`flex items-center px-8 py-5 text-sm font-bold transition-all border-b-[3px] whitespace-nowrap ${activeTab === 'risk' ? 'border-primary text-primary bg-primary-light/30' : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}
           >
              <ShieldAlert className="w-5 h-5 mr-3 opacity-80" />
              Risk History
           </button>
        </div>

        <div className="bg-white min-h-[400px]">
           {activeTab === 'projects' && (
              <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                     <thead>
                         <tr className="bg-gray-50/50">
                             <th className="py-4 px-8 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap">Ledger Title</th>
                             <th className="py-4 px-8 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap">Architecture</th>
                             <th className="py-4 px-8 font-black text-xs text-gray-400 uppercase tracking-widest text-right whitespace-nowrap">Agreement</th>
                             <th className="py-4 px-8 font-black text-xs text-gray-400 uppercase tracking-widest text-right whitespace-nowrap">Realized</th>
                             <th className="py-4 px-8 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap">Current Status</th>
                             <th className="py-4 px-8 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap">Exposure</th>
                             <th className="py-4 px-8 font-black text-xs text-gray-400 uppercase tracking-widest text-center whitespace-nowrap">Actions</th>
                         </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100">
                         {client.projects?.map(project => (
                             <tr key={project.projectId} className="hover:bg-primary-light/10 transition-colors group">
                                 <td className="py-5 px-8 font-extrabold text-gray-900 text-base">{project.title}</td>
                                 <td className="py-5 px-8 font-bold text-gray-500 text-sm">{project.projectType}</td>
                                 <td className="py-5 px-8 font-black text-gray-900 text-right text-base">₹{project.agreedAmount?.toLocaleString('en-IN') || 0}</td>
                                 <td className="py-5 px-8 font-black text-safe text-right text-base">₹{project.totalPaid?.toLocaleString('en-IN') || 0}</td>
                                 <td className="py-5 px-8">
                                    <span className={`px-3 py-1.5 text-xs font-black rounded-lg border ${getStatusColor(project.status)}`}>
                                        {project.status}
                                    </span>
                                 </td>
                                 <td className="py-5 px-8">{getRiskBadge(project.riskLevel)}</td>
                                 <td className="py-5 px-8 flex justify-center">
                                    <Link to={`/projects/${project.projectId}`} className="bg-white border border-gray-200 p-2.5 rounded-xl hover:bg-primary hover:text-white transition-all shadow-sm">
                                        <Eye className="w-4 h-4" />
                                    </Link>
                                 </td>
                             </tr>
                         ))}
                         {(!client.projects || client.projects.length === 0) && (
                             <tr>
                                 <td colSpan="7" className="py-16 text-center text-gray-400 font-bold border-2 border-dashed border-gray-100 m-8 rounded-2xl block w-[calc(100%-4rem)] mx-auto mt-8 mb-8">No projects currently tied to this entity.</td>
                             </tr>
                         )}
                     </tbody>
                 </table>
              </div>
           )}

           {activeTab === 'payments' && (
              <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                     <thead>
                         <tr className="bg-gray-50/50">
                             <th className="py-4 px-8 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap border-b border-gray-100">Logged UTC Timestamp</th>
                             <th className="py-4 px-8 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap border-b border-gray-100">Associated Project</th>
                             <th className="py-4 px-8 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap border-b border-gray-100">Transferred Volume</th>
                             <th className="py-4 px-8 font-black text-xs text-gray-400 uppercase tracking-widest whitespace-nowrap border-b border-gray-100">Bank Verification</th>
                         </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100">
                         {allPayments.map(pay => (
                             <tr key={pay.paymentId} className="hover:bg-primary-light/10 transition-colors">
                                 <td className="py-5 px-8 font-extrabold text-gray-900">{pay.paymentDate || 'N/A'}</td>
                                 <td className="py-5 px-8 font-bold text-gray-600 underline decoration-gray-300 decoration-2 underline-offset-4 cursor-pointer hover:text-primary transition-colors">{pay.projectName}</td>
                                 <td className="py-5 px-8 font-black text-gray-900 text-lg">₹{pay.amountReceived?.toLocaleString('en-IN') || 0}</td>
                                 <td className="py-5 px-8">{getPaymentStatusBadge(pay.paymentStatus)}</td>
                             </tr>
                         ))}
                         {allPayments.length === 0 && (
                             <tr>
                                 <td colSpan="4" className="py-16 text-center text-gray-400 font-bold">No registered endpoints found across this client's network.</td>
                             </tr>
                         )}
                     </tbody>
                 </table>
              </div>
           )}

           {activeTab === 'risk' && (
              <div className="p-8 md:p-10">
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {client.projects?.map(project => (
                        <div key={project.projectId} className="bg-[#F8FAF9] p-8 rounded-3xl border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-300">
                            <div className="flex justify-between items-start mb-6">
                               <h4 className="font-black text-xl text-gray-900 truncate pr-4">{project.title}</h4>
                               {getRiskBadge(project.riskLevel)}
                            </div>
                            <div className="space-y-4 pt-4 border-t border-gray-200/60">
                                <div className="flex justify-between items-end text-sm font-bold text-gray-500">
                                   <span className="uppercase tracking-widest text-xs">Accumulated Factor</span>
                                   <span className={`text-2xl font-black tabular-nums ${project.riskLevel === 'CRITICAL' ? 'text-danger' : project.riskLevel === 'HIGH' ? 'text-orange-600' : 'text-gray-900'}`}>
                                       {project.totalRiskScore?.toFixed(1) || 0} <span className="text-sm font-bold text-gray-400">/ 100</span>
                                   </span>
                                </div>
                                <div className="w-full bg-white rounded-full h-3 overflow-hidden shadow-inner border border-gray-100">
                                   <div 
                                     className={`h-3 rounded-full transition-all duration-[1500ms] ease-out origin-left ${project.riskLevel === 'CRITICAL' ? 'bg-danger' : project.riskLevel === 'HIGH' ? 'bg-orange-500' : 'bg-safe'}`} 
                                     style={{ width: `${Math.max(0, Math.min(100, project.totalRiskScore || 0))}%` }}
                                   ></div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {(!client.projects || client.projects.length === 0) && (
                        <div className="col-span-full py-12 text-center text-gray-400 font-bold border-2 border-dashed border-gray-200 rounded-2xl">No active risk footprints measurable on this domain context.</div>
                    )}
                 </div>
              </div>
           )}
        </div>
      </div>
    </div>
  );
}
